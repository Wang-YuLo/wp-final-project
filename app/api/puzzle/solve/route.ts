import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const puzzleSolveSchema = z.object({
  gameProgressId: z.string().uuid('gameProgressId 格式不正確'),
  item1Id: z.string().uuid('item1Id 格式不正確'),
  item2Id: z.string().uuid('item2Id 格式不正確'),
  item3Id: z.string().uuid('item3Id 格式不正確'),
})

/**
 * POST /api/puzzle/solve
 * 處理解謎驗證
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = puzzleSolveSchema.parse(body)
    const { gameProgressId, item1Id, item2Id, item3Id } = validatedData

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

    // 取得已收集的道具列表
    const collectedItems = (gameProgress.collectedItems as string[]) || []

    // 驗證三個道具是否都已收集
    if (
      !collectedItems.includes(item1Id) ||
      !collectedItems.includes(item2Id) ||
      !collectedItems.includes(item3Id)
    ) {
      return NextResponse.json(
        { error: '請先收集所有必要的道具' },
        { status: 400 }
      )
    }

    // 查詢三個道具的詳細資訊
    const [item1, item2, item3] = await Promise.all([
      prisma.item.findUnique({ where: { id: item1Id } }),
      prisma.item.findUnique({ where: { id: item2Id } }),
      prisma.item.findUnique({ where: { id: item3Id } }),
    ])

    if (!item1 || !item2 || !item3) {
      return NextResponse.json(
        { error: '道具不存在' },
        { status: 404 }
      )
    }

    // 驗證道具使用順序
    // item1Id 應為題目卡（itemType = 'questionCard'）
    // item2Id 應為 NaOH（itemType = 'specialItem'）
    // item3Id 應為提示卡（itemType = 'hintCard'）
    const isOrderCorrect =
      item1.itemType === 'questionCard' &&
      item2.itemType === 'specialItem' &&
      item3.itemType === 'hintCard'

    if (!isOrderCorrect) {
      return NextResponse.json(
        {
          success: false,
          puzzleSolved: false,
          error: '道具使用順序不正確，請按照：題目卡 → NaOH → 提示卡的順序使用',
        },
        { status: 400 }
      )
    }

    // 順序正確，標記解謎完成
    await prisma.gameProgress.update({
      where: { id: gameProgressId },
      data: {
        puzzleSolved: true,
      },
    })

    // 取得題目卡內容作為顯示的題目
    const revealedQuestion = item1.content || '題目已顯示'

    return NextResponse.json({
      success: true,
      puzzleSolved: true,
      revealedQuestion,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    console.error('解謎驗證錯誤:', error)
    return NextResponse.json(
      { error: '解謎驗證失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

