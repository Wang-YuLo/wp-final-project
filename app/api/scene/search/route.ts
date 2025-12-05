import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { isCoordinateInArea } from '@/lib/game-utils'

const sceneSearchSchema = z.object({
  gameProgressId: z.string().uuid('gameProgressId 格式不正確'),
  location: z.string().min(1, 'location 為必填'),
  searchArea: z.object({
    x: z.number(),
    y: z.number(),
  }),
})

/**
 * POST /api/scene/search
 * 處理場景搜尋互動
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = sceneSearchSchema.parse(body)
    const { gameProgressId, location, searchArea } = validatedData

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

    // 查詢當前任務（任務二，taskNumber = 2）
    const task = await prisma.task.findFirst({
      where: {
        gameId: gameProgress.gameId,
        taskNumber: 2,
        location,
        taskType: 'search',
      },
    })

    if (!task) {
      return NextResponse.json(
        { error: '找不到對應的搜尋任務' },
        { status: 404 }
      )
    }

    // 驗證任務是否已解鎖（currentTask >= 2）
    if (gameProgress.currentTask < 2) {
      return NextResponse.json(
        { error: '任務尚未解鎖，請先完成任務一' },
        { status: 400 }
      )
    }

    // 從 hints 取得正確搜尋區域座標範圍
    const hints = task.hints as any
    const searchAreaData = hints?.searchArea

    if (!searchAreaData) {
      return NextResponse.json(
        { error: '任務未設定搜尋區域' },
        { status: 400 }
      )
    }

    // 判斷點擊座標是否在正確區域內
    const isInArea = isCoordinateInArea(
      searchArea.x,
      searchArea.y,
      searchAreaData
    )

    if (!isInArea) {
      // 搜尋錯誤，回傳提示
      return NextResponse.json({
        success: false,
        message: '這裡沒有找到任何線索，再試試其他地方吧。',
        hint: hints?.medium || '試試其他位置',
      })
    }

    // 搜尋正確，標記任務二完成並解鎖道具
    // 更新 GameProgress：任務二完成（currentTask = 3）
    await prisma.gameProgress.update({
      where: { id: gameProgressId },
      data: {
        currentTask: 3,
      },
    })

    // 查詢對應的道具（itemNumber = 2）
    const item = await prisma.item.findFirst({
      where: {
        gameId: gameProgress.gameId,
        itemNumber: 2,
      },
    })

    if (!item) {
      return NextResponse.json({
        success: true,
        message: '找到了！但沒有找到對應的道具。',
      })
    }

    return NextResponse.json({
      success: true,
      message: '找到了！你發現了一個重要線索。',
      itemUnlocked: {
        id: item.id,
        itemName: item.itemName,
        itemNumber: item.itemNumber,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    console.error('場景搜尋錯誤:', error)
    return NextResponse.json(
      { error: '場景搜尋失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

