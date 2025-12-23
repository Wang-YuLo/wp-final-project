'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { resetGameProgress } from '@/lib/demo-game-storage'

export default function EndingScene() {
  const [showText, setShowText] = useState(false)

  useEffect(() => {
    setTimeout(() => {
      setShowText(true)
    }, 1000)
  }, [])

  const handleRestart = () => {
    resetGameProgress()
    window.location.reload()
  }

  return (
    <div className="ending-scene">
      <div className="ending-scene__bg">
        <div className="ending-scene__particles">
          {Array.from({ length: 50 }).map((_, i) => (
            <motion.div
              key={i}
              className="ending-scene__particle"
              initial={{
                x: typeof window !== 'undefined' ? Math.random() * window.innerWidth : 0,
                y: typeof window !== 'undefined' ? Math.random() * window.innerHeight : 0,
                opacity: 0,
              }}
              animate={{
                y: [null, -100],
                opacity: [0, 1, 0],
                scale: [0, 1, 0],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>
      </div>

      <motion.div
        className="ending-scene__content"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
      >
        {showText && (
          <>
            <motion.h1
              className="ending-scene__title"
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
            >
              恭喜完成！
            </motion.h1>

            <motion.div
              className="ending-scene__message"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8 }}
            >
              <p>你成功地解開了所有的謎題</p>
              <p>找到了藏在回憶夾縫中的禮物</p>
              <p>那些曾經的時光，都成為了珍貴的寶藏</p>
            </motion.div>

            <motion.div
              className="ending-scene__actions"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
            >
              <button
                className="ending-scene__restart-button"
                onClick={handleRestart}
              >
                重新開始
              </button>
            </motion.div>
          </>
        )}
      </motion.div>
    </div>
  )
}

