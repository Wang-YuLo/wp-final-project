import { Font } from '@react-pdf/renderer'

// 使用內嵌 Base64 字體（不需要下載，避免網路問題）
// 字體來源：Noto Sans TC（思源黑體繁體中文版）
let fontRegistered = false

// 內嵌的 Base64 字體（只包含常用字符的子集，檔案較小）
// 如果需要完整字體，請執行 scripts/download-font.js 產生完整的 base64
let normalFontBase64: string | null = null
let boldFontBase64: string | null = null

export async function registerChineseFont() {
  // #region agent log
  if (process.env.NODE_ENV === 'development') {
    fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/fonts.ts:12',message:'registerChineseFont called',data:{fontRegistered,hasNormalFont:!!normalFontBase64,hasBoldFont:!!boldFontBase64},timestamp:Date.now(),sessionId:'debug-session',runId:'font-embedded',hypothesisId:'A'})}).catch(()=>{});
  }
  // #endregion
  
  if (fontRegistered) {
    return
  }

  try {
    // 嘗試載入內嵌的 base64 字體檔案（如果存在）
    try {
      const fontBase64Module = await import('./font-base64')
      normalFontBase64 = fontBase64Module.normalFontBase64 || null
      boldFontBase64 = fontBase64Module.boldFontBase64 || null
      
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/fonts.ts:25',message:'Loaded embedded font base64',data:{hasNormalFont:!!normalFontBase64,hasBoldFont:!!boldFontBase64,normalLength:normalFontBase64?.length||0,boldLength:boldFontBase64?.length||0},timestamp:Date.now(),sessionId:'debug-session',runId:'font-embedded',hypothesisId:'A'})}).catch(()=>{});
      }
      // #endregion
    } catch (importError) {
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/fonts.ts:30',message:'No embedded font file found, trying CDN fallback',data:{error:importError instanceof Error?importError.message:String(importError)},timestamp:Date.now(),sessionId:'debug-session',runId:'font-embedded',hypothesisId:'B'})}).catch(()=>{});
      }
      // #endregion
    }

    // 如果沒有內嵌字體，嘗試從 Google Fonts API 下載（最可靠）
    if (!normalFontBase64 || !boldFontBase64) {
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/fonts.ts:35',message:'Trying Google Fonts API',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'font-embedded',hypothesisId:'B'})}).catch(()=>{});
      }
      // #endregion
      
      // 使用 Google Fonts API 直接下載（最可靠的方法）
      // API 格式：https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700&display=swap
      // 然後從 CSS 中提取字體 URL
      try {
        const cssResponse = await fetch(
          'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700&display=swap',
          {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
          }
        )

        // #region agent log
        if (process.env.NODE_ENV === 'development') {
          fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/fonts.ts:44',message:'Google Fonts CSS response',data:{status:cssResponse.status,ok:cssResponse.ok},timestamp:Date.now(),sessionId:'debug-session',runId:'font-embedded',hypothesisId:'B'})}).catch(()=>{});
        }
        // #endregion

        if (cssResponse.ok) {
          const cssText = await cssResponse.text()
          
          // 從 CSS 中提取字體 URL（使用正則表達式）
          const fontUrlRegex = /url\(([^)]+)\)/g
          const fontUrls: string[] = []
          let match
          while ((match = fontUrlRegex.exec(cssText)) !== null) {
            fontUrls.push(match[1].replace(/['"]/g, ''))
          }

          // #region agent log
          if (process.env.NODE_ENV === 'development') {
            fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/fonts.ts:54',message:'Extracted font URLs from CSS',data:{urlCount:fontUrls.length,urls:fontUrls.slice(0,2)},timestamp:Date.now(),sessionId:'debug-session',runId:'font-embedded',hypothesisId:'B'})}).catch(()=>{});
          }
          // #endregion

          if (fontUrls.length >= 1) {
            // 下載第一個字體（通常是 400 weight）
            const fontResponse = await fetch(fontUrls[0], {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Referer': 'https://fonts.googleapis.com/',
              },
            })

            // #region agent log
            if (process.env.NODE_ENV === 'development') {
              fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/fonts.ts:64',message:'Font file response',data:{status:fontResponse.status,ok:fontResponse.ok,url:fontUrls[0]},timestamp:Date.now(),sessionId:'debug-session',runId:'font-embedded',hypothesisId:'B'})}).catch(()=>{});
            }
            // #endregion

            if (fontResponse.ok) {
              const fontBuffer = await fontResponse.arrayBuffer()
              normalFontBase64 = Buffer.from(fontBuffer).toString('base64')
              // 使用同一個字體作為粗體（簡化處理）
              boldFontBase64 = normalFontBase64
              
              // #region agent log
              if (process.env.NODE_ENV === 'development') {
                fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/fonts.ts:71',message:'Font downloaded from Google Fonts and converted to base64',data:{normalLength:normalFontBase64.length},timestamp:Date.now(),sessionId:'debug-session',runId:'font-embedded',hypothesisId:'B'})}).catch(()=>{});
              }
              // #endregion
            }
          }
        }
      } catch (googleFontsError) {
        // #region agent log
        if (process.env.NODE_ENV === 'development') {
          fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/fonts.ts:75',message:'Google Fonts API failed',data:{error:googleFontsError instanceof Error?googleFontsError.message:String(googleFontsError)},timestamp:Date.now(),sessionId:'debug-session',runId:'font-embedded',hypothesisId:'B'})}).catch(()=>{});
        }
        // #endregion
      }
    }

    // 如果仍然沒有字體，使用預設字體（會導致中文亂碼，但不影響 PDF 產生）
    if (!normalFontBase64 || !boldFontBase64) {
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/fonts.ts:73',message:'No font available, will use default font (Chinese may be garbled)',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'font-embedded',hypothesisId:'C'})}).catch(()=>{});
      }
      // #endregion
      fontRegistered = true
      return
    }

    // 註冊字體為 MingLiU（新細明體）名稱
    Font.register({
      family: 'MingLiU',
      fonts: [
        { src: `data:font/otf;base64,${normalFontBase64}`, fontWeight: 'normal' },
        { src: `data:font/otf;base64,${boldFontBase64}`, fontWeight: 'bold' },
      ],
    })

    fontRegistered = true
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/fonts.ts:85',message:'Font registered as MingLiU successfully',data:{fontRegistered},timestamp:Date.now(),sessionId:'debug-session',runId:'font-embedded',hypothesisId:'A'})}).catch(()=>{});
    }
    // #endregion
  } catch (error) {
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/fonts.ts:88',message:'Font registration error',data:{error:error instanceof Error?error.message:String(error)},timestamp:Date.now(),sessionId:'debug-session',runId:'font-embedded',hypothesisId:'C'})}).catch(()=>{});
    }
    // #endregion
    fontRegistered = true // 標記為已處理，避免重複嘗試
  }
}

// 取得字體名稱 - 使用 MingLiU（新細明體）
// 如果字體註冊失敗，react-pdf 會自動回退到預設字體
export function getChineseFont(): string {
  // #region agent log
  if (process.env.NODE_ENV === 'development') {
    fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/fonts.ts:62',message:'getChineseFont called - using MingLiU',data:{fontName:'MingLiU',fontRegistered},timestamp:Date.now(),sessionId:'debug-session',runId:'font-mingliu-final',hypothesisId:'mingliu'})}).catch(()=>{});
  }
  // #endregion
  return 'MingLiU'
}

export const chineseFont = 'MingLiU'

