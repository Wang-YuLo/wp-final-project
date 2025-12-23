'use client'

import type { ReactNode } from 'react'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

type MysticLayoutProps = {
  children: ReactNode
}

type GiftPhase = 'idle' | 'opening' | 'opened'

export default function MysticLayout({ children }: MysticLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()

  const [giftPhase, setGiftPhase] = useState<GiftPhase>('idle')



  const handleLogout = async () => {
    await signOut({ 
      redirect: false 
    })
    // ?ãÂ?Ë∑≥Ë??∞È???
    router.push('/')
    router.refresh()
  }


  // ?™Âú®È¶ñÈ?È°ØÁ§∫Á¶ÆÁâ©?íÔ?demo-game ?ÅÈù¢?âËá™Â∑±Á??ãÂ†¥?ïÁï´Ôº?
  const showGiftBox = pathname === '/'
  // ?™Âú®È¶ñÈ?Ê∑ªÂ?ÈªûÊ?‰∫íÂ?
  const isHomePage = pathname === '/'
  const isDemoGamePage = pathname === '/demo-game'

  const handleGiftClick = () => {
    if (isHomePage && giftPhase === 'idle') {
      setGiftPhase('opening')
      // ?ïÁï´ÂÆåÊ?ÂæåÂ???dashboard
      setTimeout(() => {
        setGiftPhase('opened')
        // Á≠âÂ? opened ?ïÁï´ÂÆåÊ?ÂæåÂ?Ë∑≥Ë?Ôºå‰∏¶Ê∑ªÂ?Ê∑°Âá∫?àÊ?
        setTimeout(() => {
          // Ê∑ªÂ?Ê∑°Âá∫?àÊ?
          const stage = document.querySelector('.mystic-stage') as HTMLElement
          if (stage) {
            stage.style.transition = 'opacity 0.4s ease-out'
            stage.style.opacity = '0'
          }
          setTimeout(() => {
            router.push('/dashboard')
          }, 400)
        }, 400)
      }, 800)
    } else if (isDemoGamePage && giftPhase === 'idle') {
      // Demo ?äÊà≤?ÅÈù¢?ÑÁ¶Æ?©Á??ìÈ?
      setGiftPhase('opening')
      setTimeout(() => {
        setGiftPhase('opened')
        // Ëß∏Áôº demo-game ?ÅÈù¢?ÑÂ?Ë£πÊ??ã‰?‰ª?
        window.dispatchEvent(new CustomEvent('gift-opened'))
      }, 800)
    }
  }

  // ?∂Ë∑ØÂæëÊîπËÆäÊ??çÁΩÆÁ¶ÆÁâ©?íÁ???
  useEffect(() => {
    // ?™Ê??®Èõ¢?ãÈ??ÅÂ? demo-game ?ÅÈù¢?ÇÊ??çÁΩÆ
    if (pathname !== '/' && pathname !== '/demo-game') {
      setGiftPhase('idle')
    }
    // Â¶ÇÊ??≤ÂÖ• demo-game ?ÅÈù¢ÔºåÈ?ÁΩÆÁÇ∫ idleÔºàË??®Êà∂?Ø‰ª•ÈªûÊ?Ôº?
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
        <Link href="/" className="mystic-brand">
          ARG MYSTIQUE
        </Link>

        <nav className="mystic-nav">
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
            Âª∫Á? Game
          </Link>
          <Link
            href="/demo-game"
            className={pathname === '/demo-game' ? 'mystic-nav__link active' : 'mystic-nav__link'}
          >
            Ë©¶Áé© Demo
          </Link>
        </nav>
      </header>

      <main className="mystic-main">
        {showGiftBox && (
          <section
            className="mystic-stage"
            onClick={(isHomePage && giftPhase === 'idle') || (isDemoGamePage && giftPhase === 'idle') ? handleGiftClick : undefined}
            style={(isHomePage && giftPhase === 'idle') || (isDemoGamePage && giftPhase === 'idle') ? { cursor: 'pointer' } : undefined}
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
                  whileHover={(isHomePage && giftPhase === 'idle') || (isDemoGamePage && giftPhase === 'idle') ? { scale: 1.05 } : {}}
                  whileTap={(isHomePage && giftPhase === 'idle') || (isDemoGamePage && giftPhase === 'idle') ? { scale: 0.95 } : {}}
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

