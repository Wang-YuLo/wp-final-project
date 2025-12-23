import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/npc
 * 取得 NPC 資料
 * Query 參數：gameId, taskId
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const gameId = searchParams.get('gameId')
    const taskId = searchParams.get('taskId')

    if (!gameId || !taskId) {
      return NextResponse.json(
        { error: '缺少必要參數：gameId 和 taskId' },
        { status: 400 }
      )
    }

    // 查詢 NPC
    const npc = await prisma.nPC.findFirst({
      where: {
        gameId,
        taskId,
      },
      select: {
        id: true,
        npcName: true,
        dialogueTree: true,
        correctPath: true,
      },
    })

    if (!npc) {
      return NextResponse.json(
        { error: 'NPC 不存在' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      id: npc.id,
      npcName: npc.npcName,
      dialogueTree: npc.dialogueTree,
      correctPath: npc.correctPath,
    })
  } catch (error) {
    console.error('取得 NPC 資料錯誤:', error)
    return NextResponse.json(
      { error: '取得 NPC 資料失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

