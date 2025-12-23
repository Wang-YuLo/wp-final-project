'use client'

import type { ReactNode } from 'react'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'

type MysticLayoutProps = {
  children: ReactNode
}

type GiftPhase = 'idle' | 'opening' | 'opened'

export default function MysticLayout({ children }: MysticLayoutProps) {
  const { data: session, status } = useSession()
  const pathname = usePathname()
  const router = useRouter()
  // 確保只有在 session 存在且狀態為 authenticated 時才認為已登入
  const user = status === 'authenticated' && session?.user ? session.user : null

  const [giftPhase, setGiftPhase] = useState<GiftPhase>('idle')

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' })
  }

  // 只在首頁顯示禮物盒（demo-game 頁面有自己的開場動畫）
  const showGiftBox = pathname === '/'
  // 只在首頁添加點擊互動
  const isHomePage = pathname === '/'
  const isDemoGamePage = pathname === '/demo-game'

  const handleGiftClick = () => {
    if (isHomePage && giftPhase === 'idle' && !user) {
      setGiftPhase('opening')
      // 動畫完成後導向登入頁面
      setTimeout(() => {
        setGiftPhase('opened')
        // 等待 opened 動畫完成後再跳轉，並添加淡出效果
        setTimeout(() => {
          // 添加淡出效果
          const stage = document.querySelector('.mystic-stage') as HTMLElement
          if (stage) {
            stage.style.transition = 'opacity 0.4s ease-out'
            stage.style.opacity = '0'
          }
          setTimeout(() => {
            router.push('/login')
          }, 400)
        }, 400)
      }, 800)
    } else if (isDemoGamePage && giftPhase === 'idle') {
      // Demo 遊戲頁面的禮物盒打開
      setGiftPhase('opening')
      setTimeout(() => {
        setGiftPhase('opened')
        // 觸發 demo-game 頁面的包裹打開事件
        window.dispatchEvent(new CustomEvent('gift-opened'))
      }, 800)
    }
  }

  // 當路徑改變時重置禮物盒狀態
  useEffect(() => {
    // 只有在離開首頁和 demo-game 頁面時才重置
    if (pathname !== '/' && pathname !== '/demo-game') {
      setGiftPhase('idle')
    }
    // 如果進入 demo-game 頁面，重置為 idle（讓用戶可以點擊）
    if (pathname === '/demo-game' && giftPhase !== 'idle') {
      setGiftPhase('idle')
    }
  }, [pathname, giftPhase])

  return (
    <div className="mystic-shell">
      <div className="mystic-bg" />
      <div className="mystic-glow mystic-glow--one" />
      <div className="mystic-glow mystic-glow--two" />

      <header className="mystic-header">
        <Link href={user ? '/dashboard' : '/'} className="mystic-brand">
          ARG MYSTIQUE
        </Link>

        <nav className="mystic-nav">
          {user ? (
            <>
              <a
                href="/dashboard"
                onClick={(e) => {
                  e.preventDefault()
                  router.push('/dashboard')
                }}
                className={pathname === '/dashboard' ? 'mystic-nav__link active' : 'mystic-nav__link'}
              >
                Dashboard
              </a>
              <a
                href="/create"
                onClick={(e) => {
                  e.preventDefault()
                  router.push('/create')
                }}
                className={pathname === '/create' ? 'mystic-nav__link active' : 'mystic-nav__link'}
              >
                建立 Game
              </a>
              <Link
                href="/demo-game"
                className={pathname === '/demo-game' ? 'mystic-nav__link active' : 'mystic-nav__link'}
              >
                試玩 Demo
              </Link>
              <button className="mystic-nav__button" onClick={handleLogout} type="button">
                登出
              </button>
            </>
          ) : (
            <>
              <Link
                href="/demo-game"
                className={pathname === '/demo-game' ? 'mystic-nav__link active' : 'mystic-nav__link'}
              >
                試玩 Demo
              </Link>
              <Link
                href="/login"
                className={pathname === '/login' ? 'mystic-nav__link active' : 'mystic-nav__link'}
              >
                登入 / 註冊
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="mystic-main">
        {showGiftBox && (
          <section
            className="mystic-stage"
            onClick={(isHomePage && !user) || (isDemoGamePage && giftPhase === 'idle') ? handleGiftClick : undefined}
            style={(isHomePage && !user) || (isDemoGamePage && giftPhase === 'idle') ? { cursor: 'pointer' } : undefined}
          >
            <AnimatePresence mode="wait">
              {giftPhase === 'idle' && (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="mystic-gift"
                  whileHover={(isHomePage && !user) || (isDemoGamePage && giftPhase === 'idle') ? { scale: 1.05 } : {}}
                  whileTap={(isHomePage && !user) || (isDemoGamePage && giftPhase === 'idle') ? { scale: 0.95 } : {}}
                >
                  <div className="mystic-gift__lid">
                    <div className="mystic-gift__ribbon mystic-gift__ribbon--lid" />
                  </div>
                  <div className="mystic-gift__box">
                    <div className="mystic-gift__ribbon mystic-gift__ribbon--vertical" />
                    <div className="mystic-gift__ribbon mystic-gift__ribbon--horizontal" />
                  </div>
                  <div className="mystic-gift__spark mystic-gift__spark--top" />
                  <div className="mystic-gift__spark mystic-gift__spark--left" />
                  <div className="mystic-gift__spark mystic-gift__spark--right" />
                </motion.div>
              )}

              {giftPhase === 'opening' && (
                <motion.div
                  key="opening"
                  initial={{ opacity: 0, scale: 1 }}
                  animate={{ opacity: 1, scale: 1.08 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="mystic-gift mystic-gift--opening"
                >
                  <motion.div
                    className="mystic-gift__lid"
                    initial={{ rotateX: 0, y: 0 }}
                    animate={{ rotateX: -150, y: -70, opacity: 0.8 }}
                    transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
                  >
                    <div className="mystic-gift__ribbon mystic-gift__ribbon--lid" />
                  </motion.div>
                  <motion.div
                    className="mystic-gift__box"
                    initial={{ scale: 1 }}
                    animate={{ scale: 1.05 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  >
                    <div className="mystic-gift__ribbon mystic-gift__ribbon--vertical" />
                    <div className="mystic-gift__ribbon mystic-gift__ribbon--horizontal" />
                    <motion.div
                      className="mystic-gift__content-glow"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.4, duration: 0.4 }}
                    />
                  </motion.div>
                  <div className="mystic-gift__spark mystic-gift__spark--top" />
                  <div className="mystic-gift__spark mystic-gift__spark--left" />
                  <div className="mystic-gift__spark mystic-gift__spark--right" />
                </motion.div>
              )}

              {giftPhase === 'opened' && (
                <motion.div
                  key="opened"
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="mystic-gift"
                >
                  <motion.div
                    className="mystic-gift__lid"
                    initial={{ rotateX: -150, y: -70, opacity: 0.8 }}
                    animate={{ rotateX: -150, y: -70, opacity: 0.6 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="mystic-gift__ribbon mystic-gift__ribbon--lid" />
                  </motion.div>
                  <motion.div
                    className="mystic-gift__box"
                    initial={{ scale: 1.05, opacity: 0.9 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                  >
                    <div className="mystic-gift__ribbon mystic-gift__ribbon--vertical" />
                    <div className="mystic-gift__ribbon mystic-gift__ribbon--horizontal" />
                    <motion.div
                      className="mystic-gift__content-glow"
                      initial={{ opacity: 1 }}
                      animate={{ opacity: 0.8 }}
                      transition={{ duration: 0.3 }}
                    />
                  </motion.div>
                  <div className="mystic-gift__spark mystic-gift__spark--top" />
                  <div className="mystic-gift__spark mystic-gift__spark--left" />
                  <div className="mystic-gift__spark mystic-gift__spark--right" />
                </motion.div>
              )}
            </AnimatePresence>
            <div className="mystic-stage__glow" />
          </section>
        )}

        <div className="mystic-content">{children}</div>
      </main>
    </div>
  )
}

