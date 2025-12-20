'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import {
  getGameProgress,
  updateGameProgress,
} from '@/lib/demo-game-storage'

interface PuzzleSceneProps {
  onBack: () => void
  onComplete: () => void
}

type PuzzlePhase = 'items' | 'solved'

export default function PuzzleScene({ onBack, onComplete }: PuzzleSceneProps) {
  const [phase, setPhase] = useState<PuzzlePhase>('items')
  const [draggedItem, setDraggedItem] = useState<'item3' | null>(null)
  const [showWetMessage, setShowWetMessage] = useState(false)
  const [showRevealedCard, setShowRevealedCard] = useState(false)
  const progress = getGameProgress()

  // 處理拖動開始
  const handleDragStart = (itemId: 'item3') => {
    if (itemId === 'item3') {
      setDraggedItem(itemId)
    }
  }

  // 處理拖動結束
  const handleDragEnd = () => {
    setDraggedItem(null)
  }

  // 處理放置
  const handleDrop = (targetItemId: 'item1' | 'item2' | 'cistercianCode' | 'cistercianSystem') => {
    if (draggedItem === 'item3') {
      if (targetItemId === 'item1') {
        // 放到題目卡上，直接顯示天主教密碼_1234 圖片
        setShowRevealedCard(true)
      } else {
        // 放到其他道具上，顯示「啊，溼掉了……」
        setShowWetMessage(true)
        setTimeout(() => {
          setShowWetMessage(false)
        }, 2000)
      }
    }
    setDraggedItem(null)
  }

  // 處理拖動經過（允許放置）
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }


  return (
    <div className="puzzle-scene">
      <div className="puzzle-scene__bg">
        <div className="puzzle-scene__bg-overlay" />
      </div>

      {/* 返回按鈕 */}
      <button className="puzzle-scene__back-button" onClick={onBack}>
        ← 返回地圖
      </button>

      <div className="puzzle-scene__main">
        <h2 className="puzzle-scene__title">解謎時間</h2>

        <AnimatePresence mode="wait">
          {/* 道具展示 */}
          {phase === 'items' && (
            <motion.div
              key="items"
              className="puzzle-scene__items"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="puzzle-scene__instruction-container">
                <p className="puzzle-scene__instruction">
                  收集的道具：
                </p>
                <AnimatePresence>
                  {showWetMessage && (
                    <motion.p
                      className="puzzle-scene__wet-message"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                    >
                      啊，溼掉了……
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
              <div className="puzzle-scene__items-grid">
                {/* 題目卡 */}
                {progress?.collectedItems.item1 && (
                  <motion.div
                    className="puzzle-scene__item-card puzzle-scene__item-card--drop-target"
                    onDragOver={handleDragOver}
                    onDrop={() => handleDrop('item1')}
                    style={{ cursor: 'default' }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="puzzle-scene__item-card-content-wrapper">
                      {/* 白色方形始終顯示 */}
                      <div className="puzzle-scene__item-card-paper" />
                      {/* 天主教密碼_1234 圖片淡入覆蓋 */}
                      {showRevealedCard && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 1 }}
                          style={{ position: 'absolute', inset: 0 }}
                        >
                          <Image
                            src="/images/天主教密碼_1234.png"
                            alt="天主教密碼_1234"
                            width={200}
                            height={200}
                            className="puzzle-scene__item-image"
                            style={{ objectFit: 'contain' }}
                          />
                        </motion.div>
                      )}
                    </div>
                    <p>題目卡</p>
                  </motion.div>
                )}

                {/* 提示卡 */}
                {progress?.collectedItems.item2 && (
                  <motion.div
                    className="puzzle-scene__item-card puzzle-scene__item-card--drop-target"
                    onDragOver={handleDragOver}
                    onDrop={() => handleDrop('item2')}
                    style={{ cursor: 'default' }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <Image
                      src="/images/道具_提示卡.png"
                      alt="提示卡"
                      width={200}
                      height={200}
                      className="puzzle-scene__item-image"
                    />
                    <p>提示卡</p>
                  </motion.div>
                )}

                {/* NaOH - 可拖動 */}
                {progress?.collectedItems.item3 && (
                  <motion.div
                    className="puzzle-scene__item-card puzzle-scene__item-card--draggable"
                    draggable
                    onDragStart={() => handleDragStart('item3')}
                    onDragEnd={handleDragEnd}
                    style={{ cursor: 'grab' }}
                    whileHover={{ scale: 1.05 }}
                    whileDrag={{ scale: 1.1, opacity: 0.8, cursor: 'grabbing' }}
                  >
                    <Image
                      src="/images/道具_NaOH.png"
                      alt="NaOH"
                      width={200}
                      height={200}
                      className="puzzle-scene__item-image"
                    />
                    <p>NaOH 液體</p>
                  </motion.div>
                )}

                {/* 天主教密碼圖片 */}
                {progress?.collectedItems.cistercianCode && (
                  <motion.div
                    className="puzzle-scene__item-card puzzle-scene__item-card--drop-target"
                    onDragOver={handleDragOver}
                    onDrop={() => handleDrop('cistercianCode')}
                    style={{ cursor: 'default' }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <Image
                      src="/images/天主教密碼.png"
                      alt="天主教密碼"
                      width={200}
                      height={200}
                      className="puzzle-scene__item-image"
                    />
                    <p>天主教密碼</p>
                  </motion.div>
                )}

                {/* 天主教密碼系統 */}
                {progress?.collectedItems.cistercianSystem && (
                  <motion.div
                    className="puzzle-scene__item-card puzzle-scene__item-card--drop-target"
                    onDragOver={handleDragOver}
                    onDrop={() => handleDrop('cistercianSystem')}
                    style={{ cursor: 'default' }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <Image
                      src="/images/天主教密碼_system.jpg"
                      alt="天主教密碼系統"
                      width={200}
                      height={200}
                      className="puzzle-scene__item-image"
                    />
                    <p>天主教密碼系統</p>
                  </motion.div>
                )}
              </div>
              <p className="puzzle-scene__hint">
                提示：想想看手邊的液體可以拿來做什麼呢？看到的又是什麼呢？
              </p>
            </motion.div>
          )}


          {/* 解謎完成 */}
          {phase === 'solved' && (
            <motion.div
              key="solved"
              className="puzzle-scene__solved"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <motion.h2
                animate={{
                  scale: [1, 1.2, 1],
                }}
                transition={{ duration: 0.6 }}
              >
                解謎成功！
              </motion.h2>
              <p>現在可以前往捷運站開啟置物櫃了！</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
