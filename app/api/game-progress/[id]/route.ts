import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import type { Prisma } from '@prisma/client'

// 更新遊戲進度的驗證 Schema
const updateGameProgressSchema = z.object({
  currentTask: z.number().int().min(1).max(4).optional(), // 任務三完成後為 4
  collectedItems: z.array(z.string()).optional(),
  conversationState: z.record(z.string(), z.unknown()).optional(),
  puzzleSolved: z.boolean().optional(),
  finalPasswordEntered: z.boolean().optional(),
})

/**
 * PATCH /api/game-progress/[id]
 * 更新遊戲進度
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // 驗證 GameProgress 存在
    const existingProgress = await prisma.gameProgress.findUnique({
      where: { id },
    })

    if (!existingProgress) {
      return NextResponse.json(
        { error: '遊戲進度不存在' },
        { status: 404 }
      )
    }

    // 解析並驗證輸入
    const body = await request.json()
    const validatedData = updateGameProgressSchema.parse(body)

    // 準備更新資料
    const updateData: Prisma.GameProgressUpdateInput = {}

    if (validatedData.currentTask !== undefined) {
      updateData.currentTask = validatedData.currentTask
    }
    if (validatedData.collectedItems !== undefined) {
      updateData.collectedItems = validatedData.collectedItems as Prisma.InputJsonValue
    }
    if (validatedData.conversationState !== undefined) {
      updateData.conversationState = validatedData.conversationState as Prisma.InputJsonValue
    }
    if (validatedData.puzzleSolved !== undefined) {
      updateData.puzzleSolved = validatedData.puzzleSolved
    }
    if (validatedData.finalPasswordEntered !== undefined) {
      updateData.finalPasswordEntered = validatedData.finalPasswordEntered
    }

    // 更新 GameProgress
    const updatedProgress = await prisma.gameProgress.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json(updatedProgress)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    console.error('更新遊戲進度錯誤:', error)
    return NextResponse.json(
      { error: '更新遊戲進度失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

