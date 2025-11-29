'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return

    // 如果已登入，直接導向 dashboard
    if (session?.user) {
      router.push('/dashboard')
    }
  }, [session, status, router])

  // 如果正在載入或已登入，顯示載入畫面
  if (status === 'loading' || session?.user) {
    return (
      <div className="route-loader">
        <div className="route-loader__orb" />
        <p>整理你的謎題桌面...</p>
      </div>
    )
  }

  // 未登入時，顯示空白內容（禮物盒由 MysticLayout 處理）
  return null
}
