import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const taskCompleteSchema = z.object({
  gameProgressId: z.string().uuid('gameProgressId 格式不正確'),
  taskNumber: z.number().int().min(1).max(3),
  action: z.enum(['purchase_breakfast', 'give_to_classmate', 'complete']),
})

/**
 * POST /api/tasks/complete
 * 處理任務完成動作（主要用於任務三的兩步驟流程）
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = taskCompleteSchema.parse(body)
    const { gameProgressId, taskNumber, action } = validatedData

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

    // 目前只處理任務三
    if (taskNumber !== 3) {
      return NextResponse.json(
        { error: '此 API 目前只支援任務三' },
        { status: 400 }
      )
    }

    // 驗證任務是否已解鎖（currentTask >= 3）
    if (gameProgress.currentTask < 3) {
      return NextResponse.json(
        { error: '任務尚未解鎖，請先完成前置任務' },
        { status: 400 }
      )
    }

    // 取得任務三的狀態（從 conversationState 中）
    let conversationState: any = gameProgress.conversationState || {}
    const task3State = conversationState.task3State || 'not_started'

    // 處理不同的動作
    if (action === 'purchase_breakfast') {
      // 購買早餐
      if (task3State !== 'not_started') {
        return NextResponse.json(
          { error: '你已經購買過早餐了' },
          { status: 400 }
        )
      }

      // 更新狀態為已購買早餐
      conversationState.task3State = 'breakfast_purchased'
      
      await prisma.gameProgress.update({
        where: { id: gameProgressId },
        data: {
          conversationState,
        },
      })

      return NextResponse.json({
        success: true,
        message: '你成功購買了早餐！現在回到學校交給同學吧。',
        task3State: 'breakfast_purchased',
      })
    } else if (action === 'give_to_classmate') {
      // 交給同學
      if (task3State !== 'breakfast_purchased') {
        return NextResponse.json(
          { error: '請先前往早餐店購買早餐' },
          { status: 400 }
        )
      }

      // 更新狀態為已完成，並標記任務三完成（currentTask = 4）
      conversationState.task3State = 'completed'
      
      await prisma.gameProgress.update({
        where: { id: gameProgressId },
        data: {
          currentTask: 4,
          conversationState,
        },
      })

      // 查詢對應的道具（itemNumber = 3）
      const item = await prisma.item.findFirst({
        where: {
          gameId: gameProgress.gameId,
          itemNumber: 3,
        },
      })

      if (!item) {
        return NextResponse.json({
          success: true,
          message: '你成功將早餐交給了同學！但沒有找到對應的道具。',
          task3State: 'completed',
        })
      }

      return NextResponse.json({
        success: true,
        message: '你成功將早餐交給了同學！同學很感謝你。',
        task3State: 'completed',
        itemUnlocked: {
          id: item.id,
          itemName: item.itemName,
          itemNumber: item.itemNumber,
        },
      })
    } else if (action === 'complete') {
      // 直接完成任務（用於測試或特殊情況）
      conversationState.task3State = 'completed'
      
      await prisma.gameProgress.update({
        where: { id: gameProgressId },
        data: {
          currentTask: 4,
          conversationState,
        },
      })

      const item = await prisma.item.findFirst({
        where: {
          gameId: gameProgress.gameId,
          itemNumber: 3,
        },
      })

      return NextResponse.json({
        success: true,
        message: '任務已完成',
        task3State: 'completed',
        itemUnlocked: item ? {
          id: item.id,
          itemName: item.itemName,
          itemNumber: item.itemNumber,
        } : undefined,
      })
    }

    return NextResponse.json(
      { error: '未知的動作' },
      { status: 400 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    console.error('任務完成錯誤:', error)
    return NextResponse.json(
      { error: '任務完成失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

