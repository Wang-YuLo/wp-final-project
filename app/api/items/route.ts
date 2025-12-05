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

    // 從 collectedItems 取得 itemId 陣列
    // 處理 JSON 欄位，確保是陣列格式
    let collectedItems: string[] = []
    
    if (gameProgress.collectedItems) {
      if (Array.isArray(gameProgress.collectedItems)) {
        collectedItems = gameProgress.collectedItems as string[]
      } else if (typeof gameProgress.collectedItems === 'string') {
        // 如果是字串，嘗試解析 JSON
        try {
          collectedItems = JSON.parse(gameProgress.collectedItems as string)
        } catch (e) {
          console.error('解析 collectedItems JSON 失敗:', e)
          collectedItems = []
        }
      }
    }
    
    // 確保 collectedItems 是字串陣列
    collectedItems = collectedItems.filter((id) => typeof id === 'string' && id.length > 0)
    
    if (collectedItems.length === 0) {
      return NextResponse.json([])
    }

    // 查詢所有對應的 Item 資料
    const items = await prisma.item.findMany({
      where: {
        id: {
          in: collectedItems,
        },
        gameId: gameProgress.gameId,
      },
      orderBy: {
        itemNumber: 'asc',
      },
    })

    // 回傳道具列表
    return NextResponse.json(items)
  } catch (error) {
    console.error('取得道具列表錯誤:', error)
    return NextResponse.json(
      { error: '取得道具列表失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

