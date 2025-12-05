import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const npcInitialSchema = z.object({
  npcId: z.string().uuid('npcId 格式不正確'),
})

/**
 * POST /api/npc/initial
 * 取得 NPC 的初始對話
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = npcInitialSchema.parse(body)
    const { npcId } = validatedData

    // 查詢 NPC 資料
    const npc = await prisma.nPC.findUnique({
      where: { id: npcId },
    })

    if (!npc) {
      return NextResponse.json({ error: 'NPC 不存在' }, { status: 404 })
    }

    const dialogueTree = npc.dialogueTree as any
    const startNode = dialogueTree.start

    if (!startNode) {
      return NextResponse.json(
        { error: 'NPC 對話樹沒有 start 節點' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      text: startNode.text,
      options: startNode.options || [],
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    console.error('取得初始對話錯誤:', error)
    return NextResponse.json(
      { error: '取得初始對話失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

