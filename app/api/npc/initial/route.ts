import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// NPC 初始對話的驗證 Schema
const npcInitialSchema = z.object({
  npcId: z.string().uuid('npcId 格式不正確'),
  gameProgressId: z.string().uuid('gameProgressId 格式不正確'),
})

/**
 * POST /api/npc/initial
 * 取得 NPC 初始對話節點
 */
export async function POST(request: NextRequest) {
  try {
    // 解析並驗證輸入
    const body = await request.json()
    const validatedData = npcInitialSchema.parse(body)
    const { npcId, gameProgressId } = validatedData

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

    // 取得對話樹
    const dialogueTree = npc.dialogueTree as any

    // 取得初始對話節點（start 節點）
    const startNode = dialogueTree.start

    if (!startNode) {
      return NextResponse.json(
        { error: '對話樹中找不到初始節點' },
        { status: 500 }
      )
    }

    // 檢查是否有已存在的對話狀態
    const conversationState = (gameProgress.conversationState as any) || null
    let currentNode = 'start'

    // 如果有對話狀態，使用當前節點
    if (conversationState && conversationState.currentNode) {
      currentNode = conversationState.currentNode
      const currentDialogue = dialogueTree[currentNode]
      if (currentDialogue) {
        return NextResponse.json({
          dialogue: {
            text: currentDialogue.text,
            options: currentDialogue.options || undefined,
          },
        })
      }
    }

    // 回傳初始對話
    return NextResponse.json({
      dialogue: {
        text: startNode.text,
        options: startNode.options || undefined,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    console.error('取得 NPC 初始對話錯誤:', error)
    return NextResponse.json(
      { error: '取得 NPC 初始對話失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

