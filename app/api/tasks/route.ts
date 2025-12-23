import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/tasks
 * 取得任務詳細資料
 * Query 參數：gameId, taskNumber
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const gameId = searchParams.get('gameId')
    const taskNumber = searchParams.get('taskNumber')

    if (!gameId || !taskNumber) {
      return NextResponse.json(
        { error: '缺少必要參數：gameId 和 taskNumber' },
        { status: 400 }
      )
    }

    const taskNum = parseInt(taskNumber, 10)
    if (isNaN(taskNum)) {
      return NextResponse.json(
        { error: 'taskNumber 必須是數字' },
        { status: 400 }
      )
    }

    // 查詢任務
    const task = await prisma.task.findFirst({
      where: {
        gameId,
        taskNumber: taskNum,
      },
      select: {
        id: true,
        taskNumber: true,
        taskName: true,
        location: true,
        description: true,
        hints: true,
        answer: true,
        taskType: true,
      },
    })

    if (!task) {
      return NextResponse.json(
        { error: '任務不存在' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      id: task.id,
      taskNumber: task.taskNumber,
      taskName: task.taskName,
      location: task.location,
      description: task.description,
      hints: task.hints,
      answer: task.answer,
      taskType: task.taskType,
    })
  } catch (error) {
    console.error('取得任務資料錯誤:', error)
    return NextResponse.json(
      { error: '取得任務資料失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

