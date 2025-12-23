import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/games/[slug]/password
 * 取得遊戲的最終密碼（用於密碼驗證）
 * 不需要認證，因為這是玩家遊玩時需要的資訊
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    if (!slug) {
      return NextResponse.json(
        { error: '缺少 slug 參數' },
        { status: 400 }
      )
    }

    // 查詢遊戲
    const game = await prisma.game.findUnique({
      where: { slug },
      select: {
        id: true,
        finalPassword: true,
      },
    })

    if (!game) {
      return NextResponse.json(
        { error: '遊戲不存在' },
        { status: 404 }
      )
    }

    // 回傳密碼（僅回傳密碼，不包含其他敏感資訊）
    return NextResponse.json({
      finalPassword: game.finalPassword,
    })
  } catch (error) {
    console.error('取得遊戲密碼錯誤:', error)
    return NextResponse.json(
      { error: '取得遊戲密碼失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

