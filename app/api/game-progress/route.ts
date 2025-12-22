import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// 建立遊戲進度的驗證 Schema
const createGameProgressSchema = z.object({
  gameId: z.string().uuid('gameId 格式不正確'),
  playerSessionId: z.string().min(1, 'playerSessionId 為必填'),
})

// 更新遊戲進度的驗證 Schema（未使用，保留供參考）
const updateGameProgressSchema = z.object({
  currentTask: z.number().int().min(1).max(4).optional(), // 任務三完成後為 4
  collectedItems: z.array(z.string()).optional(),
  conversationState: z.record(z.string(), z.unknown()).optional(),
  puzzleSolved: z.boolean().optional(),
})

/**
 * POST /api/game-progress
 * 建立新的遊戲進度記錄
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createGameProgressSchema.parse(body)
    const { gameId, playerSessionId } = validatedData

    // 驗證 Game 存在
    const game = await prisma.game.findUnique({
      where: { id: gameId },
    })

    if (!game) {
      return NextResponse.json(
        { error: '遊戲不存在' },
        { status: 404 }
      )
    }

    // 檢查是否已有該 session 的進度記錄
    const existingProgress = await prisma.gameProgress.findUnique({
      where: {
        gameId_playerSessionId: {
          gameId,
          playerSessionId,
        },
      },
    })

    if (existingProgress) {
      // 如果已存在，回傳現有的進度
      return NextResponse.json(existingProgress)
    }

    // 建立新的 GameProgress 記錄
    const gameProgress = await prisma.gameProgress.create({
      data: {
        gameId,
        playerSessionId,
        currentTask: 1,
        collectedItems: [] as string[], // JSON 欄位，儲存為陣列
        conversationState: { currentNode: 'start', path: ['start'] }, // 初始化對話狀態，路徑從 start 開始
        puzzleSolved: false,
        finalPasswordEntered: false,
      },
    })

    return NextResponse.json(gameProgress, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    console.error('建立遊戲進度錯誤:', error)
    return NextResponse.json(
      { error: '建立遊戲進度失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

/**
 * GET /api/game-progress
 * 查詢特定遊戲的進度
 * Query 參數：gameId, sessionId
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const gameId = searchParams.get('gameId')
    const sessionId = searchParams.get('sessionId')

    if (!gameId || !sessionId) {
      return NextResponse.json(
        { error: '缺少必要參數：gameId 和 sessionId' },
        { status: 400 }
      )
    }

    // 驗證 gameId 存在
    const game = await prisma.game.findUnique({
      where: { id: gameId },
    })

    if (!game) {
      return NextResponse.json(
        { error: '遊戲不存在' },
        { status: 404 }
      )
    }

    // 查詢遊戲進度
    const gameProgress = await prisma.gameProgress.findUnique({
      where: {
        gameId_playerSessionId: {
          gameId,
          playerSessionId: sessionId,
        },
      },
    })

    if (!gameProgress) {
      return NextResponse.json(
        { error: '遊戲進度不存在' },
        { status: 404 }
      )
    }

    return NextResponse.json(gameProgress)
  } catch (error) {
    console.error('取得遊戲進度錯誤:', error)
    return NextResponse.json(
      { error: '取得遊戲進度失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

