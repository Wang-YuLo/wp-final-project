import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { nanoid } from 'nanoid'

// 建立遊戲的驗證 Schema
const createGameSchema = z.object({
  recipientName: z.string().min(1, '受贈者名字為必填'),
  openingStory: z.string().optional(),
  endingMessage: z.string().min(1, '結語訊息為必填'),
  finalPassword: z.string().min(4, '最終密碼至少需要 4 個字元'),
  sceneImageUrl: z.string().url('場景圖片 URL 格式不正確').optional().or(z.literal('')),
})

/**
 * POST /api/games
 * 建立新遊戲
 */
export async function POST(request: NextRequest) {
  try {
    // 檢查認證
    const authResult = await requireAuth()
    if (authResult instanceof NextResponse) {
      return authResult
    }
    const session = authResult
    const userId = session.user.id

    // 解析並驗證輸入
    const body = await request.json()
    const validatedData = createGameSchema.parse(body)
    const { recipientName, openingStory, endingMessage, finalPassword, sceneImageUrl } = validatedData

    // 產生唯一 slug
    let slug: string | null = null
    let isUnique = false
    let attempts = 0
    const maxAttempts = 10

    while (!isUnique && attempts < maxAttempts) {
      slug = nanoid(10) // 產生 10 字元的隨機字串
      const existingGame = await prisma.game.findUnique({
        where: { slug },
      })

      if (!existingGame) {
        isUnique = true
      } else {
        attempts++
        slug = null
      }
    }

    if (!isUnique || !slug) {
      return NextResponse.json(
        { error: '無法產生唯一的 slug，請稍後再試' },
        { status: 500 }
      )
    }

    // 建立 Game 記錄
    const game = await prisma.game.create({
      data: {
        slug,
        ownerId: userId,
        recipientName,
        openingStory: openingStory || null,
        endingMessage,
        finalPassword,
        sceneImageUrl: sceneImageUrl || null,
      },
      select: {
        id: true,
        slug: true,
        recipientName: true,
        createdAt: true,
      },
    })

    return NextResponse.json(game, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    console.error('建立遊戲錯誤:', error)
    return NextResponse.json(
      { error: '建立遊戲失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

/**
 * GET /api/games
 * 取得當前使用者的所有遊戲
 */
export async function GET(request: NextRequest) {
  try {
    // 檢查認證
    const authResult = await requireAuth()
    if (authResult instanceof NextResponse) {
      return authResult
    }
    const session = authResult
    const userId = session.user.id

    // 查詢當前使用者的所有遊戲
    const games = await prisma.game.findMany({
      where: {
        ownerId: userId,
      },
      select: {
        id: true,
        slug: true,
        recipientName: true,
        openingStory: true,
        endingMessage: true,
        sceneImageUrl: true,
        createdAt: true,
        // 不包含敏感資料：finalPassword, ownerId
      },
      orderBy: {
        createdAt: 'desc', // 最新的在前
      },
    })

    return NextResponse.json(games)
  } catch (error) {
    console.error('取得遊戲列表錯誤:', error)
    return NextResponse.json(
      { error: '取得遊戲列表失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

