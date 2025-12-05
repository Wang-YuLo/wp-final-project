import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { normalizePassword } from '@/lib/game-utils'

const finalVerifySchema = z.object({
  gameProgressId: z.string().uuid('gameProgressId 格式不正確'),
  password: z.string().min(1, 'password 為必填'),
})

/**
 * POST /api/final/verify
 * 處理最終密碼驗證
 */
export async function POST(request: NextRequest) {
  try {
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

    // 驗證解謎是否完成
    if (!gameProgress.puzzleSolved) {
      return NextResponse.json(
        { error: '請先完成解謎步驟' },
        { status: 400 }
      )
    }

    // 取得最終密碼
    const finalPassword = gameProgress.game.finalPassword

    // 比對密碼（normalize：lowercase + trim）
    const normalizedPassword = normalizePassword(password)
    const normalizedFinalPassword = normalizePassword(finalPassword)
    const isCorrect = normalizedPassword === normalizedFinalPassword

    // 取得 IP 地址
    const ip =
      request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      'unknown'

    // 建立 Submission 記錄
    await prisma.submission.create({
      data: {
        gameId: gameProgress.gameId,
        gameProgressId: gameProgress.id,
        step: 4, // 最終密碼驗證
        answer: password,
        correct: isCorrect,
        ip,
      },
    })

    if (isCorrect) {
      // 密碼正確，標記遊戲完成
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

    console.error('最終密碼驗證錯誤:', error)
    return NextResponse.json(
      { error: '最終密碼驗證失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

