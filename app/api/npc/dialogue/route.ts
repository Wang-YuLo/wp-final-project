import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import {
  getNextDialogueNode,
  getDialoguePath,
  validateDialoguePath,
} from '@/lib/game-utils'

// NPC 對話的驗證 Schema
const npcDialogueSchema = z.object({
  gameProgressId: z.string().uuid('gameProgressId 格式不正確'),
  npcId: z.string().uuid('npcId 格式不正確'),
  selectedOption: z.string().min(1, 'selectedOption 為必填'),
})

/**
 * POST /api/npc/dialogue
 * 處理 NPC 對話
 */
export async function POST(request: NextRequest) {
  try {
    // 解析並驗證輸入
    const body = await request.json()
    const validatedData = npcDialogueSchema.parse(body)
    const { gameProgressId, npcId, selectedOption } = validatedData

    // 查詢 GameProgress
    const gameProgress = await prisma.gameProgress.findUnique({
      where: { id: gameProgressId },
      include: {
        game: true,
      },
    })

    if (!gameProgress) {
      return NextResponse.json(
        { error: '遊戲進度不存在' },
        { status: 404 }
      )
    }

    // 查詢 NPC 資料
    const npc = await prisma.nPC.findUnique({
      where: { id: npcId },
      include: {
        task: true,
      },
    })

    if (!npc) {
      return NextResponse.json({ error: 'NPC 不存在' }, { status: 404 })
    }

    // 驗證 NPC 屬於同一遊戲
    if (npc.gameId !== gameProgress.gameId) {
      return NextResponse.json(
        { error: 'NPC 不屬於此遊戲' },
        { status: 400 }
      )
    }

    // 取得對話樹和正確路徑
    const dialogueTree = npc.dialogueTree as any
    const correctPath = npc.correctPath as string[]

    // 取得當前對話狀態
    const conversationState =
      (gameProgress.conversationState as any) || { currentNode: 'start', path: [] }
    const currentNode = conversationState.currentNode || 'start'
    const currentPath = getDialoguePath(conversationState)

    // 取得當前節點
    const currentDialogue = dialogueTree[currentNode]
    if (!currentDialogue) {
      return NextResponse.json(
        { error: '當前對話節點不存在' },
        { status: 400 }
      )
    }

    // 驗證選項是否有效
    if (!currentDialogue.options) {
      return NextResponse.json(
        { error: '當前對話節點沒有選項' },
        { status: 400 }
      )
    }

    const validOption = currentDialogue.options.find(
      (opt: any) => opt.next === selectedOption
    )

    if (!validOption) {
      return NextResponse.json(
        { error: '選擇的對話選項無效' },
        { status: 400 }
      )
    }

    // 取得下一個對話節點
    const nextNode = getNextDialogueNode(
      dialogueTree,
      currentNode,
      selectedOption
    )

    if (!nextNode) {
      return NextResponse.json(
        { error: '下一個對話節點不存在' },
        { status: 400 }
      )
    }

    // 更新對話路徑
    // 如果 currentPath 是空的，表示是第一次對話，應該包含當前節點
    let newPath: string[]
    if (currentPath.length === 0) {
      // 第一次對話，路徑應該包含當前節點和下一個節點
      newPath = [currentNode, selectedOption]
    } else {
      // 後續對話，只加入下一個節點
      newPath = [...currentPath, selectedOption]
    }
    
    const newConversationState = {
      currentNode: selectedOption,
      path: newPath,
    }

    // 檢查是否完成正確對話路徑
    const isPathCorrect = validateDialoguePath(newPath, correctPath)
    let taskCompleted = false
    let itemUnlocked = null

    // 如果完成正確路徑，標記任務完成並解鎖道具
    if (isPathCorrect && nextNode.reward) {
      taskCompleted = true

      // 查詢對應的道具（itemNumber = 1）
      const item = await prisma.item.findFirst({
        where: {
          gameId: gameProgress.gameId,
          itemNumber: 1,
        },
      })

      if (item) {
        // 取得已收集的道具列表
        const collectedItems = (gameProgress.collectedItems as string[]) || []
        
        // 如果道具尚未收集，自動加入
        const updatedCollectedItems = collectedItems.includes(item.id)
          ? collectedItems
          : [...collectedItems, item.id]

        // 更新 GameProgress：任務一完成（currentTask = 2）並自動收集道具
        await prisma.gameProgress.update({
          where: { id: gameProgressId },
          data: {
            currentTask: 2,
            conversationState: newConversationState,
            collectedItems: updatedCollectedItems,
          },
        })

        itemUnlocked = {
          id: item.id,
          itemName: item.itemName,
          itemNumber: item.itemNumber,
        }
      } else {
        // 即使沒有道具，也要更新任務進度
        await prisma.gameProgress.update({
          where: { id: gameProgressId },
          data: {
            currentTask: 2,
            conversationState: newConversationState,
          },
        })
      }
    } else {
      // 只更新對話狀態
      await prisma.gameProgress.update({
        where: { id: gameProgressId },
        data: {
          conversationState: newConversationState,
        },
      })
    }

    // 準備回傳資料
    const response: any = {
      nextDialogue: {
        text: nextNode.text,
        options: nextNode.options || undefined,
      },
      dialogueOptions: nextNode.options || [],
    }

    if (taskCompleted) {
      response.taskCompleted = true
    }

    if (itemUnlocked) {
      response.itemUnlocked = itemUnlocked
    }

    return NextResponse.json(response)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    console.error('NPC 對話處理錯誤:', error)
    return NextResponse.json(
      { error: '處理 NPC 對話失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

