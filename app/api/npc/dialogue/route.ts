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
    // 如果 conversationState 為 null 或未初始化，從 'start' 開始
    let conversationState: any = gameProgress.conversationState
    if (!conversationState || typeof conversationState !== 'object') {
      conversationState = { currentNode: 'start', path: [] }
    }
    
    // 確保 currentNode 存在，如果沒有則設為 'start'
    let currentNode = conversationState.currentNode
    if (!currentNode || !dialogueTree[currentNode]) {
      currentNode = 'start'
      conversationState.currentNode = 'start'
    }
    
    const currentPath = getDialoguePath(conversationState)

    // 除錯：記錄當前狀態
    console.log('對話處理 - currentNode:', currentNode)
    console.log('對話處理 - conversationState:', JSON.stringify(conversationState))
    console.log('對話處理 - dialogueTree keys:', Object.keys(dialogueTree))

    // 取得當前節點
    const currentDialogue = dialogueTree[currentNode]
    if (!currentDialogue) {
      console.error('當前對話節點不存在:', currentNode)
      return NextResponse.json(
        { error: `當前對話節點不存在: ${currentNode}` },
        { status: 400 }
      )
    }

    // 除錯：記錄當前對話節點內容
    console.log('對話處理 - currentDialogue:', JSON.stringify(currentDialogue))

    // 驗證選項是否有效
    // 如果當前節點沒有選項，表示對話已經結束
    // 檢查是否已經完成正確路徑，如果是則回傳完成狀態
    if (!currentDialogue.options || currentDialogue.options.length === 0) {
      console.log('對話已到達終點節點:', currentNode)
      
      // 檢查當前路徑是否正確
      const currentPath = getDialoguePath(conversationState)
      // 路徑應該包含當前節點，所以需要加上當前節點
      const fullPath = currentPath.length > 0 ? [...currentPath, currentNode] : [currentNode]
      const isPathCorrect = validateDialoguePath(fullPath, correctPath)
      
      // 除錯：記錄路徑資訊
      console.log('終點節點路徑檢查:', {
        currentPath,
        fullPath,
        correctPath,
        isPathCorrect,
        currentNode,
      })
      
      // 如果路徑正確且當前節點有 reward，嘗試解鎖道具
      // 重要：只有路徑完全正確時才能獲得道具
      if (isPathCorrect && currentDialogue.reward) {
        // 檢查任務是否已完成
        if (gameProgress.currentTask < 2) {
          // 更新任務進度
          await prisma.gameProgress.update({
            where: { id: gameProgressId },
            data: {
              currentTask: 2,
            },
          })
        }
        
        // 查詢對應的道具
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
            dialogueOptions: [],
            taskCompleted: true,
            itemUnlocked: {
              id: item.id,
              itemName: item.itemName,
              itemNumber: item.itemNumber,
            },
            dialogueEnded: true,
          })
        }
      }
      
      // 對話已結束，回傳當前對話內容
      return NextResponse.json({
        nextDialogue: {
          text: currentDialogue.text,
          options: undefined,
        },
        dialogueOptions: [],
        dialogueEnded: true,
      })
    }

    // 驗證選項是否有效
    const validOption = currentDialogue.options.find(
      (opt: any) => opt.next === selectedOption
    )

    if (!validOption) {
      console.error('無效的選項:', {
        currentNode,
        selectedOption,
        availableOptions: currentDialogue.options.map((opt: any) => opt.next),
      })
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
      console.error('下一個對話節點不存在:', {
        currentNode,
        selectedOption,
        dialogueTreeKeys: Object.keys(dialogueTree),
      })
      return NextResponse.json(
        { error: '下一個對話節點不存在' },
        { status: 400 }
      )
    }

    // 除錯：記錄下一個節點資訊
    console.log('下一個對話節點:', {
      currentNode,
      selectedOption,
      nextNodeText: nextNode.text,
      nextNodeHasOptions: !!nextNode.options,
      nextNodeOptionsCount: nextNode.options?.length || 0,
      nextNodeHasReward: !!nextNode.reward,
      nextNodeId: selectedOption,
    })

    // 更新對話路徑
    // 路徑應該記錄完整的對話節點序列（從 start 開始）
    // 重要：路徑應該記錄所有經過的節點，包括 start 節點
    let newPath: string[]
    if (currentPath.length === 0) {
      // 第一次對話，路徑應該包含當前節點（start）和下一個節點
      // 確保路徑從 'start' 開始
      newPath = currentNode === 'start' ? [currentNode, selectedOption] : ['start', currentNode, selectedOption]
    } else {
      // 後續對話，確保路徑從 'start' 開始，然後加入下一個節點
      // 如果 currentPath 沒有 'start'，先加入 'start'
      const pathWithStart = currentPath[0] === 'start' ? currentPath : ['start', ...currentPath]
      newPath = [...pathWithStart, selectedOption]
    }
    
    const newConversationState = {
      currentNode: selectedOption,
      path: newPath,
    }

    // 除錯：記錄路徑資訊
    console.log('對話路徑更新:', {
      newPath,
      correctPath,
      nextNodeHasReward: !!nextNode.reward,
      currentNode,
      selectedOption,
      nextNodeId: selectedOption,
    })
    
    let taskCompleted = false
    let itemUnlocked = null

    // 重要：只有在到達終點節點（沒有選項的節點）時才檢查路徑並解鎖道具
    // 如果下一個節點有 reward，先更新對話狀態，稍後在終點節點檢查時再驗證路徑
    if (nextNode.reward) {
      // 下一個節點是終點節點（success），先更新對話狀態
      // 路徑驗證會在終點節點處理時進行
      await prisma.gameProgress.update({
        where: { id: gameProgressId },
        data: {
          conversationState: newConversationState,
        },
      })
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

    // 如果下一個節點沒有選項（對話結束），標記對話已完成
    if (!nextNode.options || nextNode.options.length === 0) {
      response.dialogueEnded = true
      
      // 重要：只有在到達終點節點時才檢查路徑並解鎖道具
      // 路徑應該包含從 start 到終點節點的完整路徑（包括終點節點本身）
      // 確保路徑從 'start' 開始
      const pathWithStart = newPath[0] === 'start' ? newPath : ['start', ...newPath]
      // 加入終點節點（selectedOption 就是終點節點）
      const fullPath = [...pathWithStart]
      
      const isPathCorrect = validateDialoguePath(fullPath, correctPath)
      
      // 除錯：記錄終點節點路徑檢查
      console.log('終點節點路徑檢查:', {
        newPath,
        pathWithStart,
        fullPath,
        correctPath,
        isPathCorrect,
        nextNodeHasReward: !!nextNode.reward,
        pathLength: fullPath.length,
        correctPathLength: correctPath.length,
        pathMatches: fullPath.length === correctPath.length && fullPath.every((node, index) => node === correctPath[index]),
      })
      
      // 雙重驗證：確保路徑完全匹配正確路徑
      // 路徑長度必須完全一致，且每個節點都必須匹配
      const pathMatches = fullPath.length === correctPath.length &&
                          fullPath.every((node, index) => node === correctPath[index])
      
      // 只有路徑完全正確且終點節點有 reward 時才解鎖道具
      if (pathMatches && nextNode.reward) {
        console.log('路徑驗證通過，解鎖道具')
        // 查詢對應的道具
        const item = await prisma.item.findFirst({
          where: {
            gameId: gameProgress.gameId,
            itemNumber: 1,
          },
        })
        if (item) {
          response.itemUnlocked = {
            id: item.id,
            itemName: item.itemName,
            itemNumber: item.itemNumber,
          }
          response.taskCompleted = true
          // 更新任務進度
          await prisma.gameProgress.update({
            where: { id: gameProgressId },
            data: {
              currentTask: 2,
              conversationState: newConversationState,
            },
          })
        }
      } else {
        console.log('路徑驗證失敗，不解鎖道具', {
          pathMatches,
          hasReward: !!nextNode.reward,
          fullPath,
          correctPath,
        })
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

