'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'

interface OpeningSceneProps {
  onComplete: () => void
}

type OpeningPhase = 'hint' | 'package-closed' | 'package-opened' | 'contents' | 'letter'

export default function OpeningScene({ onComplete }: OpeningSceneProps) {
  const [phase, setPhase] = useState<OpeningPhase>('hint')
  const [hoveredItem, setHoveredItem] = useState<'uniform' | 'envelope' | null>(null)

  const handlePackageClick = () => {
    if (phase === 'package-closed') {
      // 先淡出包裹未拆
      setPhase('package-opened')
      // 等待包裹拆繩發光後，再顯示內容
      setTimeout(() => {
        setPhase('contents')
      }, 2000) // 給發光效果足夠時間
    }
  }

  const handleEnvelopeClick = () => {
    if (phase === 'contents') {
      setPhase('letter')
    }
  }

  const handleLetterClick = () => {
    if (phase === 'letter') {
      onComplete()
    }
  }

  // 初始提示文字
  useEffect(() => {
    const timer = setTimeout(() => {
      setPhase('package-closed')
    }, 2000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="opening-scene">
      {/* 背景 - 黑色帶微棕，光影閃爍 */}
      <div className="opening-scene__bg">
        <div className="opening-scene__glow opening-scene__glow--1" />
        <div className="opening-scene__glow opening-scene__glow--2" />
      </div>

      <AnimatePresence mode="wait">
        {/* 提示文字 */}
        {phase === 'hint' && (
          <motion.div
            key="hint"
            className="opening-scene__hint"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.8 }}
          >
            你收到了一個包裹……
          </motion.div>
        )}

        {/* 包裹未拆 */}
        {phase === 'package-closed' && (
          <motion.div
            key="package-closed"
            className="opening-scene__package-container"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="opening-scene__package-wrapper"
              onClick={handlePackageClick}
              style={{ cursor: 'pointer' }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Image
                src="/images/包裹_未拆.png"
                alt="未拆包裹"
                width={300}
                height={300}
                className="opening-scene__package-image"
                priority
              />
            </motion.div>
          </motion.div>
        )}

        {/* 包裹拆繩（過渡）- 在同一位置淡入 */}
        {phase === 'package-opened' && (
          <motion.div
            key="package-opened"
            className="opening-scene__package-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="opening-scene__package-wrapper">
              <Image
                src="/images/包裹_拆繩.png"
                alt="拆繩包裹"
                width={300}
                height={300}
                className="opening-scene__package-image opening-scene__package-image--opened"
                priority
              />
              {/* 中心發光效果 - 直接疊在圖片上 */}
              <motion.div
                className="opening-scene__package-glow"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{
                  opacity: [0, 1, 0.8, 1, 0.7],
                  scale: [0.5, 1.3, 1.1, 1.25, 1.15],
                }}
                transition={{
                  duration: 2,
                  times: [0, 0.3, 0.5, 0.7, 1],
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            </div>
          </motion.div>
        )}

        {/* 內容展示：制服和信封 */}
        {phase === 'contents' && (
          <motion.div
            key="contents"
            className="opening-scene__contents"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="opening-scene__item opening-scene__item--uniform"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              onMouseEnter={() => setHoveredItem('uniform')}
              onMouseLeave={() => setHoveredItem(null)}
            >
              <Image
                src="/images/道具_制服.png"
                alt="制服"
                width={200}
                height={200}
                className="opening-scene__item-image"
              />
              {hoveredItem === 'uniform' && (
                <motion.div
                  className="opening-scene__item-hint"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  這是高中制服……
                </motion.div>
              )}
            </motion.div>

            <motion.div
              className="opening-scene__item opening-scene__item--envelope"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              onMouseEnter={() => setHoveredItem('envelope')}
              onMouseLeave={() => setHoveredItem(null)}
              onClick={handleEnvelopeClick}
              style={{ cursor: 'pointer' }}
            >
              <Image
                src="/images/道具_信封.png"
                alt="信封"
                width={200}
                height={200}
                className="opening-scene__item-image"
              />
              {hoveredItem === 'envelope' && (
                <motion.div
                  className="opening-scene__item-hint"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  這是什麼信封呢？
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}

        {/* 信紙 */}
        {phase === 'letter' && (
          <motion.div
            key="letter"
            className="opening-scene__letter-container"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            onClick={handleLetterClick}
            style={{ cursor: 'pointer' }}
          >
            <motion.div
              className="opening-scene__letter-paper"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              {/* 角落裝飾圖案 - 左上角改為密碼圖案 */}
              <div className="opening-scene__letter-decoration opening-scene__letter-decoration--top-left">
                <Image
                  src="/images/天主教密碼.png"
                  alt="密碼圖案"
                  width={60}
                  height={60}
                  className="opening-scene__letter-decoration-image"
                  style={{ opacity: 0.3 }}
                />
              </div>
              <div className="opening-scene__letter-decoration opening-scene__letter-decoration--top-right">
                <svg width="35" height="35" viewBox="0 0 35 35" fill="none">
                  <circle cx="17.5" cy="17.5" r="15" 
                    fill="rgba(150, 140, 120, 0.15)" stroke="rgba(150, 140, 120, 0.3)" strokeWidth="1"/>
                  <path d="M17.5 7 L17.5 17.5 L12 22.5" 
                    stroke="rgba(150, 140, 120, 0.4)" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="opening-scene__letter-decoration opening-scene__letter-decoration--bottom-left">
                <Image
                  src="/images/道具_三明治.png"
                  alt="早餐圖案"
                  width={50}
                  height={50}
                  className="opening-scene__letter-decoration-image"
                  style={{ opacity: 0.3 }}
                />
              </div>
              <div className="opening-scene__letter-decoration opening-scene__letter-decoration--bottom-right">
                <Image
                  src="/images/道具_NaOH.png"
                  alt="NaOH圖案"
                  width={50}
                  height={50}
                  className="opening-scene__letter-decoration-image"
                  style={{ opacity: 0.3 }}
                />
              </div>
              
              <div className="opening-scene__letter-content">
                <p>禮物藏在回憶的夾縫中</p>
                <p>那些走過的走廊、熟悉的聲音</p>
                <p>曾經的歡笑與淚水交織的地方</p>
                <p>回到那些充滿回憶的時光裡</p>
                <p>在那些熟悉的角落，藏著等待被發現的秘密</p>
                <p>用心去感受，答案就在你身邊</p>
                <p>每一段回憶，都是通往真相的線索</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

