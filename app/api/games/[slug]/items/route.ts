import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/games/[slug]/items
 * 取得遊戲的所有道具
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    // 查詢 Game
    const game = await prisma.game.findUnique({
      where: { slug },
    })

    if (!game) {
      return NextResponse.json(
        { error: '遊戲不存在' },
        { status: 404 }
      )
    }

    // 查詢所有道具
    const items = await prisma.item.findMany({
      where: { gameId: game.id },
      orderBy: { itemNumber: 'asc' },
      select: {
        id: true,
        itemName: true,
        itemType: true,
        content: true,
        usage: true,
        itemNumber: true,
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

