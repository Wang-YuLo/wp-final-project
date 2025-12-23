import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { isCoordinateInArea } from '@/lib/game-utils'

// 場景搜尋的驗證 Schema
const sceneSearchSchema = z.object({
  gameProgressId: z.string().uuid('gameProgressId 格式不正確'),
  location: z.string().min(1, 'location 為必填'),
  searchArea: z.object({
    x: z.number().min(0, 'x 座標必須大於等於 0'),
    y: z.number().min(0, 'y 座標必須大於等於 0'),
  }),
})

/**
 * POST /api/scene/search
 * 處理場景搜尋
 */
export async function POST(request: NextRequest) {
  try {
    // 解析並驗證輸入
    const body = await request.json()
    const validatedData = sceneSearchSchema.parse(body)
    const { gameProgressId, location, searchArea } = validatedData

    // 查詢 GameProgress
    const gameProgress = await prisma.gameProgress.findUnique({
      where: { id: gameProgressId },
      include: {
        game: {
          include: {
            tasks: true,
          },
        },
      },
    })

    if (!gameProgress) {
      return NextResponse.json(
        { error: '遊戲進度不存在' },
        { status: 404 }
      )
    }

    // 查詢當前任務（任務二，taskNumber = 2，taskType = 'search'）
    const currentTask = gameProgress.game.tasks.find(
      (task) => task.taskNumber === 2 && task.taskType === 'search'
    )

    if (!currentTask) {
      return NextResponse.json(
        { error: '找不到對應的搜尋任務' },
        { status: 404 }
      )
    }

    // 驗證任務是否已解鎖（currentTask >= 2，表示任務一已完成）
    if (gameProgress.currentTask < 2) {
      return NextResponse.json(
        { error: '任務尚未解鎖，請先完成任務一' },
        { status: 400 }
      )
    }

    // 驗證 location 是否匹配任務的 location
    if (currentTask.location !== location) {
      return NextResponse.json(
        { error: '地點不匹配' },
        { status: 400 }
      )
    }

    // 從 Task.hints 取得正確搜尋區域座標範圍
    const hints = currentTask.hints as any
    const correctSearchArea = hints?.searchArea

    if (!correctSearchArea) {
      return NextResponse.json(
        { error: '任務未設定正確搜尋區域' },
        { status: 500 }
      )
    }

    // 判斷點擊座標是否在正確區域內
    const isCorrect = isCoordinateInArea(
      searchArea.x,
      searchArea.y,
      correctSearchArea
    )

    if (isCorrect) {
      // 查詢對應的道具（itemNumber = 2）
      const item = await prisma.item.findFirst({
        where: {
          gameId: gameProgress.gameId,
          itemNumber: 2,
        },
      })

      // 取得已收集的道具列表
      const collectedItems = (gameProgress.collectedItems as string[]) || []
      
      // 如果道具尚未收集，自動加入
      const updatedCollectedItems = item && !collectedItems.includes(item.id)
        ? [...collectedItems, item.id]
        : collectedItems

      // 搜尋正確，標記任務二完成並自動收集道具
      await prisma.gameProgress.update({
        where: { id: gameProgressId },
        data: {
          currentTask: 3, // 任務二完成
          collectedItems: updatedCollectedItems,
        },
      })

      const response: any = {
        success: true,
        message: '找到了！你發現了隱藏的線索。',
        itemUnlocked: item
          ? {
              id: item.id,
              itemName: item.itemName,
              itemNumber: item.itemNumber,
            }
          : undefined,
      }

      return NextResponse.json(response)
    } else {
      // 搜尋錯誤，回傳提示訊息
      const hint = hints?.easy || '再仔細找找看'
      return NextResponse.json({
        success: false,
        message: '這裡沒有找到線索，再試試其他地方。',
        hint,
      })
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    console.error('場景搜尋處理錯誤:', error)
    return NextResponse.json(
      { error: '處理場景搜尋失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

