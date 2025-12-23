import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/npc/initial
 * 取得 NPC 初始對話
 * Query 參數：npcId
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const npcId = searchParams.get('npcId')

    if (!npcId) {
      return NextResponse.json(
        { error: '缺少必要參數：npcId' },
        { status: 400 }
      )
    }

    // 查詢 NPC
    const npc = await prisma.nPC.findUnique({
      where: { id: npcId },
      select: {
        dialogueTree: true,
      },
    })

    if (!npc) {
      return NextResponse.json(
        { error: 'NPC 不存在' },
        { status: 404 }
      )
    }

    const dialogueTree = npc.dialogueTree as any

    // 取得 'start' 節點的對話
    const startDialogue = dialogueTree?.start

    if (!startDialogue) {
      return NextResponse.json(
        { error: '找不到初始對話' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      text: startDialogue.text,
      options: startDialogue.options || [],
    })
  } catch (error) {
    console.error('取得初始對話錯誤:', error)
    return NextResponse.json(
      { error: '取得初始對話失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

