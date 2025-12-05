'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'

interface EndingAnimationProps {
  endingMessage: string
  onRestart?: () => void
}

export default function EndingAnimation({
  endingMessage,
  onRestart,
}: EndingAnimationProps) {
  const [displayedText, setDisplayedText] = useState('')
  const [showButtons, setShowButtons] = useState(false)
  const [giftClicked, setGiftClicked] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // 逐字顯示結語文字
    let index = 0
    const timer = setInterval(() => {
      if (index < endingMessage.length) {
        setDisplayedText(endingMessage.substring(0, index + 1))
        index++
      } else {
        clearInterval(timer)
        setTimeout(() => setShowButtons(true), 1000)
      }
    }, 50)

    return () => clearInterval(timer)
  }, [endingMessage])

  const handleRestart = () => {
    if (onRestart) {
      onRestart()
    } else {
      router.push('/demo-game')
      router.refresh()
    }
  }

  return (
    <div className="ending-animation">
      <motion.div
        className="ending-animation__locker"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <motion.div
          className="ending-animation__locker-door"
          initial={{ rotateY: 0 }}
          animate={{ rotateY: -90 }}
          transition={{ delay: 0.5, duration: 1 }}
        >
          <div className="ending-animation__locker-icon">🔓</div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {!giftClicked && (
          <motion.div
            className="ending-animation__gift"
            initial={{ scale: 0, y: 100, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0, y: -50, opacity: 0 }}
            transition={{ delay: 1.5, type: 'spring', stiffness: 200 }}
            onClick={() => setGiftClicked(true)}
            style={{ cursor: 'pointer' }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <div className="ending-animation__gift-icon">🎁</div>
            <motion.div
              className="ending-animation__gift-glow"
              animate={{
                boxShadow: [
                  '0 0 20px rgba(255, 215, 0, 0.5)',
                  '0 0 40px rgba(255, 215, 0, 0.8)',
                  '0 0 20px rgba(255, 215, 0, 0.5)',
                ],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="ending-animation__message"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.5 }}
      >
        <p className="ending-animation__text">{displayedText}</p>
        {displayedText.length < endingMessage.length && (
          <span className="ending-animation__cursor">|</span>
        )}
      </motion.div>

      <AnimatePresence>
        {showButtons && (
          <motion.div
            className="ending-animation__buttons"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <motion.button
              className="ending-animation__button"
              onClick={handleRestart}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              重新開始
            </motion.button>
            <motion.button
              className="ending-animation__button ending-animation__button--secondary"
              onClick={() => router.push('/')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              回到首頁
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

