'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import {
  getGameProgress,
  updateGameProgress,
} from '@/lib/demo-game-storage'

interface BreakfastSceneProps {
  onBack: () => void
}

type BreakfastPhase = 'shop' | 'buying' | 'complete'

export default function BreakfastScene({ onBack }: BreakfastSceneProps) {
  const [phase, setPhase] = useState<BreakfastPhase>('shop')
  const progress = getGameProgress()
  // 檢查是否已經購買過早餐（任務3完成表示已購買過）
  const hasBoughtBreakfast = progress?.tasksCompleted?.task3 || false

  const handleBuyBreakfast = () => {
    setPhase('buying')
    setTimeout(() => {
      setPhase('complete')
      // 完成任務三（買早餐），獲得早餐道具
      const current = progress || {
        phase: 'breakfast',
        tasksCompleted: { task1: false, task2: false, task3: false },
        collectedItems: { item1: false, item2: false, item3: false, breakfast: false, cistercianCode: false, cistercianSystem: false },
        puzzleSolved: false,
        finalPasswordEntered: false,
      }
      updateGameProgress({
        ...current,
        tasksCompleted: {
          ...current.tasksCompleted,
          task3: true,
        },
        collectedItems: {
          ...current.collectedItems,
          breakfast: true, // 獲得早餐道具
        },
      })
    }, 1500)
  }

  const handleGoToSchool = () => {
    // 返回地圖，讓玩家前往學校
    onBack()
  }

  return (
    <div className="breakfast-scene">
      <div className="breakfast-scene__bg">
        <Image
          src="/images/背景_早餐店.png"
          alt="早餐店背景"
          fill
          className="breakfast-scene__bg-image"
          style={{ objectFit: 'cover' }}
        />
      </div>

      {/* 返回按鈕 */}
      <button className="breakfast-scene__back-button" onClick={onBack}>
        ← 返回地圖
      </button>

      <AnimatePresence mode="wait">
        {phase === 'shop' && (
          <motion.div
            key="shop"
            className="breakfast-scene__main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <h2 className="breakfast-scene__title">早餐店</h2>
            {progress?.breakfastTaskTriggered && !hasBoughtBreakfast ? (
              <>
                <p className="breakfast-scene__description">
                  你來到了熟悉的早餐店，想要買一份早餐給同學。
                </p>
                <div className="breakfast-scene__menu">
                  <Image
                    src="/images/道具_三明治.png"
                    alt="三明治"
                    width={200}
                    height={150}
                    className="breakfast-scene__menu-item"
                  />
                  <button
                    className="breakfast-scene__buy-button"
                    onClick={handleBuyBreakfast}
                  >
                    購買早餐
                  </button>
                </div>
              </>
            ) : (
              <p className="breakfast-scene__description">
                你來到了熟悉的早餐店。
              </p>
            )}
          </motion.div>
        )}

        {phase === 'buying' && (
          <motion.div
            key="buying"
            className="breakfast-scene__buying"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              animate={{
                rotate: [0, 360],
                scale: [1, 1.2, 1],
              }}
              transition={{ duration: 1 }}
            >
              <Image
                src="/images/道具_三明治.png"
                alt="三明治"
                width={200}
                height={150}
              />
            </motion.div>
            <p>購買中...</p>
          </motion.div>
        )}

        {phase === 'complete' && (
          <motion.div
            key="complete"
            className="breakfast-scene__complete"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
              }}
              transition={{ duration: 0.6 }}
            >
              <h2>已購買早餐</h2>
              <p>現在可以前往學校，將早餐交給同學。</p>
            </motion.div>
            <button
              className="breakfast-scene__next-button"
              onClick={handleGoToSchool}
            >
              前往學校
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

