import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/items
 * 查詢已收集的道具列表
 * Query 參數：gameProgressId
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const gameProgressId = searchParams.get('gameProgressId')

    if (!gameProgressId) {
      return NextResponse.json(
        { error: '缺少必要參數：gameProgressId' },
        { status: 400 }
      )
    }

    // 查詢 GameProgress
    const gameProgress = await prisma.gameProgress.findUnique({
      where: { id: gameProgressId },
    })

    if (!gameProgress) {
      return NextResponse.json(
        { error: '遊戲進度不存在' },
        { status: 404 }
      )
    }

    // 取得已收集的道具 ID 陣列
    const collectedItemIds = (gameProgress.collectedItems as string[]) || []

    if (collectedItemIds.length === 0) {
      return NextResponse.json([])
    }

    // 查詢所有對應的 Item 資料
    const items = await prisma.item.findMany({
      where: {
        id: { in: collectedItemIds },
      },
      select: {
        id: true,
        itemName: true,
        itemType: true,
        content: true,
        usage: true,
        itemNumber: true,
      },
      orderBy: {
        itemNumber: 'asc',
      },
    })

    return NextResponse.json(items)
  } catch (error) {
    console.error('取得道具列表錯誤:', error)
    return NextResponse.json(
      { error: '取得道具列表失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

