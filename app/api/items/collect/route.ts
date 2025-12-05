import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// 道具收集的驗證 Schema
const collectItemSchema = z.object({
  gameProgressId: z.string().uuid('gameProgressId 格式不正確'),
  itemId: z.string().uuid('itemId 格式不正確'),
})

/**
 * POST /api/items/collect
 * 收集道具
 */
export async function POST(request: NextRequest) {
  try {
    // 解析並驗證輸入
    const body = await request.json()
    const validatedData = collectItemSchema.parse(body)
    const { gameProgressId, itemId } = validatedData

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

    // 查詢 Item
    const item = await prisma.item.findUnique({
      where: { id: itemId },
    })

    if (!item) {
      return NextResponse.json({ error: '道具不存在' }, { status: 404 })
    }

    // 驗證道具屬於同一遊戲
    if (item.gameId !== gameProgress.gameId) {
      return NextResponse.json(
        { error: '道具不屬於此遊戲' },
        { status: 400 }
      )
    }

    // 驗證道具是否可收集
    // 道具編號 1：需完成任務一（currentTask >= 2）
    // 道具編號 2：需完成任務二（currentTask >= 3）
    // 道具編號 3：需完成任務三（currentTask >= 4）
    const requiredTask = item.itemNumber + 1
    if (gameProgress.currentTask < requiredTask) {
      return NextResponse.json(
        {
          error: `道具尚未解鎖，請先完成任務 ${item.itemNumber}`,
        },
        { status: 400 }
      )
    }

    // 取得已收集的道具列表
    const collectedItems = (gameProgress.collectedItems as string[]) || []

    // 檢查道具是否已收集
    if (collectedItems.includes(itemId)) {
      // 已收集，回傳現有列表
      const items = await prisma.item.findMany({
        where: {
          id: { in: collectedItems },
        },
        select: {
          id: true,
          itemName: true,
          itemNumber: true,
        },
        orderBy: {
          itemNumber: 'asc',
        },
      })

      return NextResponse.json({
        success: true,
        collectedItems: items,
      })
    }

    // 更新 collectedItems（加入 itemId）
    const updatedCollectedItems = [...collectedItems, itemId]

    await prisma.gameProgress.update({
      where: { id: gameProgressId },
      data: {
        collectedItems: updatedCollectedItems,
      },
    })

    // 查詢所有已收集的道具
    const items = await prisma.item.findMany({
      where: {
        id: { in: updatedCollectedItems },
      },
      select: {
        id: true,
        itemName: true,
        itemNumber: true,
      },
      orderBy: {
        itemNumber: 'asc',
      },
    })

    return NextResponse.json({
      success: true,
      collectedItems: items,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    console.error('道具收集處理錯誤:', error)
    return NextResponse.json(
      { error: '處理道具收集失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

