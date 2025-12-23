import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// 解謎的驗證 Schema
const puzzleSolveSchema = z.object({
  gameProgressId: z.string().uuid('gameProgressId 格式不正確'),
  item1Id: z.string().uuid('item1Id 格式不正確'),
  item2Id: z.string().uuid('item2Id 格式不正確'),
  item3Id: z.string().uuid('item3Id 格式不正確'),
})

/**
 * POST /api/puzzle/solve
 * 解謎驗證
 */
export async function POST(request: NextRequest) {
  try {
    // 解析並驗證輸入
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
    const allItemIds = [item1Id, item2Id, item3Id]
    const missingItems = allItemIds.filter(
      (id) => !collectedItems.includes(id)
    )

    if (missingItems.length > 0) {
      return NextResponse.json(
        {
          success: false,
          puzzleSolved: false,
          error: '部分道具尚未收集',
        },
        { status: 400 }
      )
    }

    // 查詢三個道具的詳細資料
    const items = await prisma.item.findMany({
      where: {
        id: { in: allItemIds },
      },
    })

    if (items.length !== 3) {
      return NextResponse.json(
        {
          success: false,
          puzzleSolved: false,
          error: '道具資料不完整',
        },
        { status: 400 }
      )
    }

    // 驗證道具使用順序
    // item1Id 應為題目卡（itemType = 'questionCard'）
    // item2Id 應為 NaOH（itemType = 'specialItem'）
    // item3Id 應為提示卡（itemType = 'hintCard'）
    const item1 = items.find((item) => item.id === item1Id)
    const item2 = items.find((item) => item.id === item2Id)
    const item3 = items.find((item) => item.id === item3Id)

    if (
      !item1 ||
      !item2 ||
      !item3 ||
      item1.itemType !== 'questionCard' ||
      item2.itemType !== 'specialItem' ||
      item3.itemType !== 'hintCard'
    ) {
      return NextResponse.json(
        {
          success: false,
          puzzleSolved: false,
          error: '道具使用順序不正確。正確順序：題目卡 → NaOH → 提示卡',
        },
        { status: 400 }
      )
    }

    // 順序正確，更新 GameProgress.puzzleSolved = true
    await prisma.gameProgress.update({
      where: { id: gameProgressId },
      data: {
        puzzleSolved: true,
      },
    })

    // 回傳解謎結果和顯示的題目內容
    // 題目卡的 content 就是顯示的題目
    const revealedQuestion = item1.content || ''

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

    console.error('解謎驗證處理錯誤:', error)
    return NextResponse.json(
      { error: '處理解謎驗證失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

