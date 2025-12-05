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

type GiftPhase = 'idle' | 'opening' | 'opened' | 'hidden'

export default function MysticLayout({ children }: MysticLayoutProps) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const router = useRouter()
  const user = session?.user

  const [giftPhase, setGiftPhase] = useState<GiftPhase>('idle')

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' })
  }

  // 只在首頁和 demo-game 頁面顯示禮物盒
  const showGiftBox = pathname === '/' || pathname === '/demo-game'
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

  // 監聽遊戲開始事件，隱藏禮物盒
  useEffect(() => {
    const handleGameStarted = () => {
      // 遊戲開始後，隱藏禮物盒（使用函數式更新，確保狀態正確）
      setGiftPhase((prev) => {
        // 只有在 opened 或 opening 狀態時才隱藏，避免在 idle 狀態時隱藏
        if (prev === 'opened' || prev === 'opening') {
          return 'hidden'
        }
        // 如果已經是 hidden，保持 hidden
        if (prev === 'hidden') {
          return prev
        }
        // 其他情況保持不變
        return prev
      })
    }

    window.addEventListener('game-started', handleGameStarted)
    return () => {
      window.removeEventListener('game-started', handleGameStarted)
    }
  }, []) // 不需要依賴項，只需要監聽一次

  // 當路徑改變時重置禮物盒狀態
  useEffect(() => {
    // 只有在離開首頁和 demo-game 頁面時才重置
    if (pathname !== '/' && pathname !== '/demo-game') {
      setGiftPhase('idle')
      return
    }
    // 如果進入 demo-game 頁面，只有在禮物盒不是 idle 狀態時才重置為 idle
    // 但如果已經隱藏（hidden），保持隱藏狀態，避免閃爍
    if (pathname === '/demo-game') {
      // 使用函數式更新，避免依賴 giftPhase
      setGiftPhase((prev) => {
        // 如果已經隱藏，保持隱藏狀態（避免閃爍）
        if (prev === 'hidden') {
          return prev
        }
        // 如果正在打開或已打開，也保持狀態（讓動畫完成）
        if (prev === 'opening' || prev === 'opened') {
          return prev
        }
        // 其他情況（idle）保持不變，或重置為 idle
        return 'idle'
      })
    }
  }, [pathname]) // 只依賴 pathname，避免循環重置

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
              <Link
                href="/dashboard"
                className={pathname === '/dashboard' ? 'mystic-nav__link active' : 'mystic-nav__link'}
              >
                Dashboard
              </Link>
              <Link
                href="/create"
                className={pathname === '/create' ? 'mystic-nav__link active' : 'mystic-nav__link'}
              >
                建立 Game
              </Link>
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
                登入
              </Link>
              <Link
                href="/register"
                className={pathname === '/register' ? 'mystic-nav__link active' : 'mystic-nav__link'}
              >
                註冊
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="mystic-main">
        {showGiftBox && giftPhase !== 'opened' && giftPhase !== 'hidden' && (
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

