'use client'

import { SessionProvider } from 'next-auth/react'
import type { ReactNode } from 'react'

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider
      // 確保 SessionProvider 使用正確的 basePath
      // 如果 NextAuth 的 basePath 不是預設的 /api/auth，需要在這裡設定
      // 但通常不需要設定，NextAuth 會自動處理
      refetchInterval={0} // 禁用自動重新獲取，避免不必要的請求
      refetchOnWindowFocus={false} // 禁用視窗焦點時重新獲取
    >
      {children}
    </SessionProvider>
  )
}

