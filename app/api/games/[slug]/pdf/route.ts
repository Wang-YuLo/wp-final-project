import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { renderToBuffer } from '@react-pdf/renderer'
import React from 'react'
import { SetupGuidePDF } from '@/lib/pdf/SetupGuidePDF'
import { GameManualPDF } from '@/lib/pdf/GameManualPDF'
import { generateQRCodeBase64, loadImageAsBase64, getGamePlayUrl } from '@/lib/pdf/utils'
import { registerChineseFont } from '@/lib/pdf/fonts'

/**
 * GET /api/games/[slug]/pdf
 * 產生遊戲的 PDF（佈置指南或遊戲任務書）
 * 
 * Query parameters:
 * - type: 'setup' | 'game' (預設為 'game')
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    // 檢查認證
    const authResult = await requireAuth()
    if (authResult instanceof NextResponse) {
      return authResult
    }
    const session = authResult
    const userId = session.user.id

    const { slug } = await params
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'game'

    if (type !== 'setup' && type !== 'game') {
      return NextResponse.json(
        { error: '無效的 PDF 類型，請使用 setup 或 game' },
        { status: 400 }
      )
    }

    // 查詢遊戲資料
    const game = await prisma.game.findUnique({
      where: { slug },
      include: {
        tasks: {
          orderBy: {
            taskNumber: 'asc',
          },
        },
        items: {
          orderBy: {
            itemNumber: 'asc',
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

    // 驗證使用者是否有權限存取此遊戲（必須是遊戲的擁有者）
    if (game.ownerId !== userId) {
      return NextResponse.json(
        { error: '無權限存取此遊戲' },
        { status: 403 }
      )
    }

    // 註冊新細明體（MingLiU）字體
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/games/[slug]/pdf/route.ts:58',message:'Registering MingLiU font',data:{slug,type},timestamp:Date.now(),sessionId:'debug-session',runId:'font-mingliu',hypothesisId:'mingliu'})}).catch(()=>{});
    }
    // #endregion
    await registerChineseFont()
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/games/[slug]/pdf/route.ts:61',message:'Font registration completed',data:{slug,type},timestamp:Date.now(),sessionId:'debug-session',runId:'font-mingliu',hypothesisId:'mingliu'})}).catch(()=>{});
    }
    // #endregion

    // 產生 QR Code
    const playUrl = getGamePlayUrl(slug)
    const qrCodeBase64 = await generateQRCodeBase64(playUrl)

    // 載入場景圖片（如果有）
    let sceneImageBase64: string | null = null
    if (game.sceneImageUrl) {
      try {
        sceneImageBase64 = await loadImageAsBase64(game.sceneImageUrl)
      } catch (error) {
        console.warn('無法載入場景圖片:', error)
        // 繼續執行，不使用圖片
      }
    }

    // 準備遊戲資料
    const gameData = {
      slug: game.slug,
      recipientName: game.recipientName,
      openingStory: game.openingStory,
      endingMessage: game.endingMessage,
      sceneImageUrl: game.sceneImageUrl,
      createdAt: game.createdAt.toISOString(),
    }

    const tasksData = game.tasks.map((task) => ({
      taskNumber: task.taskNumber,
      taskName: task.taskName,
      location: task.location,
      description: task.description,
      taskType: task.taskType,
      hints: task.hints as { easy?: string; medium?: string; hard?: string } | null,
    }))

    const itemsData = game.items.map((item) => ({
      itemNumber: item.itemNumber,
      itemName: item.itemName,
      itemType: item.itemType,
      content: item.content,
      usage: item.usage,
    }))

    // 根據類型產生對應的 PDF
    let pdfComponent
    if (type === 'setup') {
      pdfComponent = React.createElement(SetupGuidePDF, {
        game: gameData,
        tasks: tasksData.map(({ hints, ...rest }) => rest),
        items: itemsData,
        qrCodeBase64,
      })
    } else {
      pdfComponent = React.createElement(GameManualPDF, {
        game: gameData,
        tasks: tasksData,
        items: itemsData,
        qrCodeBase64,
        sceneImageBase64,
      })
    }

    // 將 React 元件渲染為 PDF buffer
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/games/[slug]/pdf/route.ts:123',message:'About to render PDF',data:{type,componentType:type === 'setup' ? 'SetupGuidePDF' : 'GameManualPDF'},timestamp:Date.now(),sessionId:'debug-session',runId:'font-debug',hypothesisId:'D'})}).catch(()=>{});
    }
    // #endregion
    // @ts-expect-error - renderToBuffer 的類型定義較嚴格，但我們的元件確實返回 Document
    const pdfBuffer = await renderToBuffer(pdfComponent)
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/games/[slug]/pdf/route.ts:125',message:'PDF rendered successfully',data:{bufferSize:pdfBuffer.length},timestamp:Date.now(),sessionId:'debug-session',runId:'font-debug',hypothesisId:'D'})}).catch(()=>{});
    }
    // #endregion

    // 設定檔案名稱
    const filename =
      type === 'setup'
        ? `佈置指南-${game.recipientName}-${slug}.pdf`
        : `遊戲任務書-${game.recipientName}-${slug}.pdf`

    // 回傳 PDF
    return new NextResponse(pdfBuffer as unknown as BodyInit, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(filename)}"`,
      },
    })
  } catch (error) {
    console.error('產生 PDF 錯誤:', error)
    const errorMessage = error instanceof Error ? error.message : '未知錯誤'
    console.error('錯誤詳情:', errorMessage)
    return NextResponse.json(
      { 
        error: '產生 PDF 失敗，請稍後再試',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}

