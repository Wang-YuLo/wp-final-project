'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type Game = {
  id: string
  slug: string
  recipientName: string
  openingStory: string | null
  endingMessage: string
  createdAt: string
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [downloadingPDF, setDownloadingPDF] = useState<{ slug: string; type: string } | null>(null)

  const downloadPDF = async (slug: string, type: 'setup' | 'game') => {
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'dashboard/page.tsx:22',message:'downloadPDF called',data:{slug,type,downloadingPDFState:downloadingPDF},timestamp:Date.now(),sessionId:'debug-session',runId:'dashboard-button-test',hypothesisId:'A'})}).catch(()=>{});
    }
    // #endregion
    try {
      setDownloadingPDF({ slug, type })
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'dashboard/page.tsx:25',message:'Fetching PDF',data:{url:`/api/games/${slug}/pdf?type=${type}`},timestamp:Date.now(),sessionId:'debug-session',runId:'dashboard-button-test',hypothesisId:'A'})}).catch(()=>{});
      }
      // #endregion
      const response = await fetch(`/api/games/${slug}/pdf?type=${type}`)
      
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'dashboard/page.tsx:29',message:'PDF response received',data:{ok:response.ok,status:response.status,contentType:response.headers.get('content-type')},timestamp:Date.now(),sessionId:'debug-session',runId:'dashboard-button-test',hypothesisId:'A'})}).catch(()=>{});
      }
      // #endregion
      
      if (!response.ok) {
        // 嘗試取得錯誤訊息
        let errorMessage = '下載 PDF 失敗'
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorMessage
          if (errorData.details) {
            console.error('PDF 產生錯誤詳情:', errorData.details)
          }
        } catch {
          // 如果無法解析 JSON，使用預設錯誤訊息
        }
        throw new Error(errorMessage)
      }

      const blob = await response.blob()
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'dashboard/page.tsx:37',message:'Blob created, creating download',data:{blobSize:blob.size,blobType:blob.type},timestamp:Date.now(),sessionId:'debug-session',runId:'dashboard-button-test',hypothesisId:'A'})}).catch(()=>{});
      }
      // #endregion
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const game = games.find((g) => g.slug === slug)
      a.download = type === 'setup' 
        ? `佈置指南-${game?.recipientName || slug}.pdf`
        : `遊戲任務書-${game?.recipientName || slug}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'dashboard/page.tsx:46',message:'PDF download triggered',data:{filename:a.download},timestamp:Date.now(),sessionId:'debug-session',runId:'dashboard-button-test',hypothesisId:'A'})}).catch(()=>{});
      }
      // #endregion
    } catch (error) {
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'dashboard/page.tsx:48',message:'PDF download error',data:{error:error instanceof Error?error.message:String(error)},timestamp:Date.now(),sessionId:'debug-session',runId:'dashboard-button-test',hypothesisId:'A'})}).catch(()=>{});
      }
      // #endregion
      console.error('下載 PDF 失敗:', error)
      alert('下載 PDF 失敗，請稍後再試')
    } finally {
      setDownloadingPDF(null)
    }
  }

  useEffect(() => {
    // 如果正在載入 session，不執行任何操作
    if (status === 'loading') {
      return
    }

    // 如果未登入，導向登入頁面
    if (status === 'unauthenticated') {
      // 使用 window.location 確保完整重新載入，避免循環
      window.location.href = '/login'
      return
    }

    // 只有當 session 存在時才 fetch games
    async function fetchGames() {
      try {
        const response = await fetch('/api/games', {
          credentials: 'include', // 確保包含 cookies
        })
        
        // 如果未授權，導向登入頁面
        if (response.status === 401) {
          // 使用 window.location 確保完整重新載入，避免循環
          window.location.href = '/login'
          setLoading(false)
          return
        }
        
        if (response.ok) {
          const data = await response.json()
          setGames(data)
        } else {
          console.error('取得遊戲列表失敗:', response.status, response.statusText)
          // 如果是 500 錯誤，可能是伺服器問題，不導向登入頁面
          if (response.status === 500) {
            console.error('伺服器錯誤，請稍後再試')
          }
        }
      } catch (error) {
        console.error('取得遊戲列表失敗:', error)
      } finally {
        setLoading(false)
      }
    }

    // 只有當 session 存在且 status 為 authenticated 時才 fetch games
    if (status === 'authenticated' && session) {
      fetchGames()
    } else if (status === 'unauthenticated') {
      // 如果確定未登入，停止載入
      setLoading(false)
    }
  }, [session, status])

  // 如果正在載入 session，顯示載入畫面
  if (status === 'loading') {
    return (
      <div className="route-loader">
        <div className="route-loader__orb" />
        <p>檢查登入狀態...</p>
      </div>
    )
  }

  // 如果未登入，顯示載入畫面（正在導向）
  if (status === 'unauthenticated') {
    return (
      <div className="route-loader">
        <div className="route-loader__orb" />
        <p>導向登入頁面...</p>
      </div>
    )
  }

  // 如果正在載入遊戲資料，顯示載入畫面
  if (loading) {
    return (
      <div className="route-loader">
        <div className="route-loader__orb" />
        <p>整理你的謎題桌面...</p>
      </div>
    )
  }

  return (
    <div className="board">
      <div className="board__header">
        <h1>歡迎回來，{session?.user?.name || '謎團成員'}！</h1>
        <p>這裡是你的謎團控制室，所有待啟動的 Game 都在這裡靜靜等待。</p>
        <Link 
          className="board__cta" 
          href="/create"
          onClick={(e) => {
            // #region agent log
            if (process.env.NODE_ENV === 'development') {
              fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'dashboard/page.tsx:115',message:'Create game link clicked',data:{hasSession:!!session,userId:session?.user?.id},timestamp:Date.now(),sessionId:'debug-session',runId:'dashboard-button-test',hypothesisId:'D'})}).catch(()=>{});
            }
            // #endregion
          }}
        >
          建立新的 Game
        </Link>
      </div>

      {games.length === 0 ? (
        <div className="board__empty">
          <h2>目前還沒有 Game</h2>
          <p>點擊「建立新的 Game」開始設計你的第一個實境解謎旅程。</p>
        </div>
      ) : (
        <ul className="board__list">
          {games.map((game) => (
            <li key={game.id} className="board-card">
              <div className="board-card__meta">
                <span className="board-card__tagline">{game.recipientName}</span>
                <span className="board-card__timestamp">
                  建立於 {new Date(game.createdAt).toLocaleString('zh-TW')}
                </span>
              </div>
              <h3>{game.recipientName} 的遊戲</h3>
              <p>{game.openingStory || '尚未設定開場故事'}</p>
              
              <div style={{ 
                display: 'flex', 
                gap: '0.75rem', 
                marginTop: '1rem',
                flexWrap: 'wrap',
                position: 'relative',
                zIndex: 10
              }}>
                <button
                  className="form__ghost-button"
                  type="button"
                  onClick={(e) => {
                    // #region agent log
                    if (process.env.NODE_ENV === 'development') {
                      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'dashboard/page.tsx:114',message:'Setup guide button clicked',data:{slug:game.slug,disabled:!!downloadingPDF && downloadingPDF.slug === game.slug,downloadingPDFState:downloadingPDF},timestamp:Date.now(),sessionId:'debug-session',runId:'dashboard-button-test',hypothesisId:'B'})}).catch(()=>{});
                    }
                    // #endregion
                    e.preventDefault()
                    e.stopPropagation()
                    if (!downloadingPDF || downloadingPDF.slug !== game.slug) {
                      downloadPDF(game.slug, 'setup')
                    }
                  }}
                  disabled={!!downloadingPDF && downloadingPDF.slug === game.slug}
                  style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', cursor: (!!downloadingPDF && downloadingPDF.slug === game.slug) ? 'not-allowed' : 'pointer' }}
                >
                  {downloadingPDF?.slug === game.slug && downloadingPDF?.type === 'setup' 
                    ? '下載中...' 
                    : '📋 佈置指南'}
                </button>
                
                <button
                  className="form__ghost-button"
                  type="button"
                  onClick={(e) => {
                    // #region agent log
                    if (process.env.NODE_ENV === 'development') {
                      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'dashboard/page.tsx:126',message:'Game manual button clicked',data:{slug:game.slug,disabled:!!downloadingPDF && downloadingPDF.slug === game.slug,downloadingPDFState:downloadingPDF},timestamp:Date.now(),sessionId:'debug-session',runId:'dashboard-button-test',hypothesisId:'B'})}).catch(()=>{});
                    }
                    // #endregion
                    e.preventDefault()
                    e.stopPropagation()
                    if (!downloadingPDF || downloadingPDF.slug !== game.slug) {
                      downloadPDF(game.slug, 'game')
                    }
                  }}
                  disabled={!!downloadingPDF && downloadingPDF.slug === game.slug}
                  style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', cursor: (!!downloadingPDF && downloadingPDF.slug === game.slug) ? 'not-allowed' : 'pointer' }}
                >
                  {downloadingPDF?.slug === game.slug && downloadingPDF?.type === 'game' 
                    ? '下載中...' 
                    : '📖 遊戲任務書'}
                </button>
                
                <Link
                  href={`/play/${game.slug}`}
                  className="form__ghost-button"
                  style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', textDecoration: 'none' }}
                >
                  🎮 查看遊戲
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

