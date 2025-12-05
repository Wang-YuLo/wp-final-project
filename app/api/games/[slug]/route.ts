import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/games/[slug]
 * 取得遊戲資訊（包含地點列表）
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
      include: {
        tasks: {
          include: {
            npc: {
              select: {
                id: true,
                npcName: true,
              },
            },
          },
          orderBy: {
            taskNumber: 'asc',
          },
        },
      },
    })

    if (!game) {
      return NextResponse.json(
        { error: '遊戲不存在' },
        { status: 404 }
      )
    }

    // 從 Task 提取唯一的 location 列表
    const locations = Array.from(
      new Set(game.tasks.map((task) => task.location))
    )

    // 整理任務資料（包含 NPC 資訊和 hints）
    const tasks = game.tasks.map((task) => ({
      taskNumber: task.taskNumber,
      taskName: task.taskName,
      location: task.location,
      taskType: task.taskType,
      npcId: task.npc?.id || null,
      npcName: task.npc?.npcName || null,
      hints: task.hints,
    }))

    // 回傳遊戲資訊和地點列表
    return NextResponse.json({
      id: game.id,
      slug: game.slug,
      recipientName: game.recipientName,
      openingStory: game.openingStory,
      endingMessage: game.endingMessage,
      sceneImageUrl: game.sceneImageUrl,
      locations,
      tasks,
    })
  } catch (error) {
    console.error('取得遊戲資訊錯誤:', error)
    return NextResponse.json(
      { error: '取得遊戲資訊失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

