import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// 驗證 Schema
const npcInitialSchema = z.object({
  npcId: z.string().uuid('npcId 格式不正確'),
})

/**
 * POST /api/npc/initial
 * 取得 NPC 的初始對話
 * 
 * 根據專案說明：
 * - 對話為分支式敘舊對話系統
 * - 從 start 節點開始對話
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { npcId } = npcInitialSchema.parse(body)

    // 查詢 NPC
    const npc = await prisma.nPC.findUnique({
      where: { id: npcId },
    })

    if (!npc) {
      return NextResponse.json({ error: 'NPC 不存在' }, { status: 404 })
    }

    // 取得對話樹
    const dialogueTree = npc.dialogueTree as Record<string, any>
    const startNode = dialogueTree.start

    if (!startNode) {
      return NextResponse.json(
        { error: 'NPC 對話樹沒有 start 節點' },
        { status: 400 }
      )
    }

    // 回傳初始對話（start 節點）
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
