'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface EndingAnimationProps {
  endingMessage: string
  onRestart?: () => void
  onShare?: () => void
}

export default function EndingAnimation({
  endingMessage,
  onRestart,
  onShare,
}: EndingAnimationProps) {
  const [showMessage, setShowMessage] = useState(false)
  const [showButtons, setShowButtons] = useState(false)

  // 動畫序列
  useEffect(() => {
    // 置物櫃開啟動畫
    setTimeout(() => {
      // 禮物出現
      setTimeout(() => {
        setShowMessage(true)
        // 顯示按鈕
        setTimeout(() => {
          setShowButtons(true)
        }, 2000)
      }, 1000)
    }, 500)
  }, [])

  return (
    <div className="ending-animation">
      <div className="ending-animation__container">
        {/* 置物櫃開啟動畫 */}
        <motion.div
          className="ending-animation__locker"
          initial={{ scale: 1, rotateY: 0 }}
          animate={{ scale: 1, rotateY: 90 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <div className="ending-animation__locker-icon">🔓</div>
        </motion.div>

        {/* 禮物出現動畫 */}
        <AnimatePresence>
          {showMessage && (
            <motion.div
              className="ending-animation__gift"
              initial={{ opacity: 0, scale: 0, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ type: 'spring', stiffness: 200, delay: 1 }}
            >
              <div className="ending-animation__gift-icon">🎁</div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 結語文字顯示 */}
        <AnimatePresence>
          {showMessage && (
            <motion.div
              className="ending-animation__message"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: 1.5 }}
            >
              <h2>恭喜完成！</h2>
              <motion.p
                className="ending-animation__text"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2, duration: 1 }}
              >
                {endingMessage}
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 按鈕 */}
        <AnimatePresence>
          {showButtons && (
            <motion.div
              className="ending-animation__buttons"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: 3 }}
            >
              {onRestart && (
                <motion.button
                  className="form__submit"
                  onClick={onRestart}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  重新開始
                </motion.button>
              )}
              {onShare && (
                <motion.button
                  className="form__submit"
                  onClick={onShare}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  分享
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

