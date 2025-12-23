import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { normalizePassword } from '@/lib/game-utils'

// 最終驗證的驗證 Schema
const finalVerifySchema = z.object({
  gameProgressId: z.string().uuid('gameProgressId 格式不正確'),
  password: z.string().min(1, 'password 為必填'),
})

/**
 * 取得客戶端 IP 地址
 */
function getClientIp(request: NextRequest): string | null {
  // 嘗試從各種 header 取得 IP
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }

  const realIp = request.headers.get('x-real-ip')
  if (realIp) {
    return realIp
  }

  // 如果都沒有，回傳 null
  return null
}

/**
 * POST /api/final/verify
 * 最終密碼驗證
 */
export async function POST(request: NextRequest) {
  try {
    // 解析並驗證輸入
    const body = await request.json()
    const validatedData = finalVerifySchema.parse(body)
    const { gameProgressId, password } = validatedData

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

    // 驗證 puzzleSolved 是否為 true
    if (!gameProgress.puzzleSolved) {
      return NextResponse.json(
        {
          success: false,
          correct: false,
          error: '請先完成解謎步驟',
        },
        { status: 400 }
      )
    }

    // 取得最終密碼
    const correctPassword = gameProgress.game.finalPassword

    // 比對密碼（normalize：lowercase + trim）
    const normalizedPassword = normalizePassword(password)
    const normalizedCorrectPassword = normalizePassword(correctPassword)

    const isCorrect = normalizedPassword === normalizedCorrectPassword

    // 取得客戶端 IP
    const clientIp = getClientIp(request)

    // 建立 Submission 記錄
    await prisma.submission.create({
      data: {
        gameId: gameProgress.gameId,
        gameProgressId: gameProgressId,
        step: 4, // 最終密碼驗證
        answer: password,
        correct: isCorrect,
        ip: clientIp,
      },
    })

    if (isCorrect) {
      // 密碼正確，更新 GameProgress
      await prisma.gameProgress.update({
        where: { id: gameProgressId },
        data: {
          finalPasswordEntered: true,
        },
      })

      return NextResponse.json({
        success: true,
        correct: true,
        endingMessage: gameProgress.game.endingMessage,
      })
    } else {
      // 密碼錯誤
      return NextResponse.json({
        success: false,
        correct: false,
        error: '密碼錯誤，請再試一次',
      })
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    console.error('最終驗證處理錯誤:', error)
    return NextResponse.json(
      { error: '處理最終驗證失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

