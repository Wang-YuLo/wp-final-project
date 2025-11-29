'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'

type Game = {
  id: string
  slug: string
  recipientName: string
  openingStory: string | null
  endingMessage: string
  createdAt: string
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchGames() {
      try {
        const response = await fetch('/api/games')
        if (response.ok) {
          const data = await response.json()
          setGames(data)
        }
      } catch (error) {
        console.error('取得遊戲列表失敗:', error)
      } finally {
        setLoading(false)
      }
    }

    if (session) {
      fetchGames()
    }
  }, [session])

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
        <Link className="board__cta" href="/create">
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
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

