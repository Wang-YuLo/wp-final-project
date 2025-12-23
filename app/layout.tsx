import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import MysticLayout from '@/components/MysticLayout'
import Providers from '@/components/Providers'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap', // 優化字體載入
  preload: true, // 明確啟用預載入
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap', // 優化字體載入
  preload: true, // 明確啟用預載入
})

export const metadata: Metadata = {
  title: 'ARG MYSTIQUE - 實境解謎產生器',
  description: '打造專屬的實境解謎遊戲',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-TW">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Providers>
          <MysticLayout>{children}</MysticLayout>
        </Providers>
      </body>
    </html>
  )
}
