import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// 驗證 Schema
const dialogueRequestSchema = z.object({
  gameProgressId: z.string().uuid('gameProgressId 格式不正確'),
  npcId: z.string().uuid('npcId 格式不正確'),
  selectedOption: z.string().min(1, 'selectedOption 為必填'),
})

/**
 * POST /api/npc/dialogue
 * 處理 NPC 對話選項選擇
 * 
 * 根據專案說明：
 * - 對話為分支式敘舊對話系統
 * - 對話需往特定方向進行才會觸發獎勵
 * - 只有完成正確對話路徑才能獲得道具一（題目卡）
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { gameProgressId, npcId, selectedOption } = dialogueRequestSchema.parse(body)

    // 查詢遊戲進度
    const gameProgress = await prisma.gameProgress.findUnique({
      where: { id: gameProgressId },
      include: { game: true },
    })

    if (!gameProgress) {
      return NextResponse.json({ error: '遊戲進度不存在' }, { status: 404 })
    }

    // 查詢 NPC
    const npc = await prisma.nPC.findUnique({
      where: { id: npcId },
    })

    if (!npc) {
      return NextResponse.json({ error: 'NPC 不存在' }, { status: 404 })
    }

    // 驗證 NPC 屬於同一遊戲
    if (npc.gameId !== gameProgress.gameId) {
      return NextResponse.json({ error: 'NPC 不屬於此遊戲' }, { status: 400 })
    }

    // 取得對話樹和正確路徑
    const dialogueTree = npc.dialogueTree as Record<string, any>
    const correctPath = npc.correctPath as string[]

    // 初始化或取得對話狀態
    let conversationState = gameProgress.conversationState as {
      currentNode: string
      path: string[]
    } | null

    // 如果對話狀態不存在，從 start 開始
    if (!conversationState || typeof conversationState !== 'object') {
      conversationState = { currentNode: 'start', path: ['start'] }
    }

    // 確保路徑是陣列且從 start 開始
    if (!Array.isArray(conversationState.path)) {
      conversationState.path = ['start']
    }
    if (conversationState.path.length === 0 || conversationState.path[0] !== 'start') {
      conversationState.path = ['start']
    }

    // 取得當前節點
    const currentNode = conversationState.currentNode || 'start'
    const currentDialogue = dialogueTree[currentNode]

    if (!currentDialogue) {
      return NextResponse.json(
        { error: `對話節點不存在: ${currentNode}` },
        { status: 400 }
      )
    }

    // 如果當前節點沒有選項，表示對話已結束
    if (!currentDialogue.options || currentDialogue.options.length === 0) {
      // 檢查路徑是否完全匹配正確路徑
      const isPathCorrect = 
        conversationState.path.length === correctPath.length &&
        conversationState.path.every((node, index) => node === correctPath[index])
      
      // 只有路徑完全正確且當前節點有 reward 時才解鎖道具
      if (isPathCorrect && currentDialogue.reward) {
        // 更新任務進度
        if (gameProgress.currentTask < 2) {
          await prisma.gameProgress.update({
            where: { id: gameProgressId },
            data: { currentTask: 2 },
          })
        }

        // 查詢道具一（題目卡）
        const item = await prisma.item.findFirst({
          where: {
            gameId: gameProgress.gameId,
            itemNumber: 1,
          },
        })

        if (item) {
          return NextResponse.json({
            nextDialogue: {
              text: currentDialogue.text,
              options: undefined,
            },
            dialogueEnded: true,
            taskCompleted: true,
            itemUnlocked: {
              id: item.id,
              itemName: item.itemName,
              itemNumber: item.itemNumber,
            },
          })
        }
      }

      // 對話結束但路徑不正確，不給予道具
      return NextResponse.json({
        nextDialogue: {
          text: currentDialogue.text,
          options: undefined,
        },
        dialogueEnded: true,
      })
    }

    // 驗證選項是否有效
    const validOption = currentDialogue.options.find(
      (opt: any) => opt.next === selectedOption
    )

    if (!validOption) {
      return NextResponse.json({ error: '無效的對話選項' }, { status: 400 })
    }

    // 取得下一個對話節點
    const nextNode = dialogueTree[selectedOption]
    if (!nextNode) {
      return NextResponse.json({ error: '下一個對話節點不存在' }, { status: 400 })
    }

    // 更新對話路徑：將選擇的選項加入路徑
    // 路徑記錄所有經過的節點（從 start 開始）
    const newPath = [...conversationState.path, selectedOption]
    const newConversationState = {
      currentNode: selectedOption,
      path: newPath,
    }

    // 儲存對話狀態
    await prisma.gameProgress.update({
      where: { id: gameProgressId },
      data: { conversationState: newConversationState },
    })

    // 準備回應
    const response: any = {
      nextDialogue: {
        text: nextNode.text,
        options: nextNode.options || undefined,
      },
    }

    // 如果下一個節點沒有選項（對話結束），檢查路徑是否正確
    if (!nextNode.options || nextNode.options.length === 0) {
      response.dialogueEnded = true

      // 檢查路徑是否完全匹配正確路徑
      const isPathCorrect = 
        newPath.length === correctPath.length &&
        newPath.every((node, index) => node === correctPath[index])

      // 只有路徑完全正確且終點節點有 reward 時才解鎖道具
      if (isPathCorrect && nextNode.reward) {
        // 更新任務進度
        if (gameProgress.currentTask < 2) {
          await prisma.gameProgress.update({
            where: { id: gameProgressId },
            data: { currentTask: 2 },
          })
        }

        // 查詢道具一（題目卡）
        const item = await prisma.item.findFirst({
          where: {
            gameId: gameProgress.gameId,
            itemNumber: 1,
          },
        })

        if (item) {
          response.taskCompleted = true
          response.itemUnlocked = {
            id: item.id,
            itemName: item.itemName,
            itemNumber: item.itemNumber,
          }
        }
      }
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
