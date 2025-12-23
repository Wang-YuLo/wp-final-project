'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import {
  getGameProgress,
  updateGameProgress,
  getOrInitGameProgress,
} from '@/lib/demo-game-storage'

interface MRTSceneProps {
  onBack: () => void
  onComplete: () => void
}

type MRTPhase = 'station' | 'locker' | 'keypad'

export default function MRTScene({ onBack, onComplete }: MRTSceneProps) {
  const [phase, setPhase] = useState<MRTPhase>('station')
  const [password, setPassword] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const progress = getGameProgress()
  
  // 從 localStorage 取得密碼（如果沒有則使用預設值）
  const correctPassword = progress?.finalPassword || '1234'

  // 處理點擊捷運站背景（點擊右邊置物櫃區域或中間區域）
  const handleStationClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100 // 轉換為百分比
    const y = ((e.clientY - rect.top) / rect.height) * 100

    // 右邊置物櫃區域（水平 80-100%，垂直 20-60% 的區域）
    if (x >= 80 && x <= 100 && y >= 20 && y <= 60) {
      setPhase('locker')
      setShowHint(false)
    }
    // 中間區域（水平 50-80%，垂直 30-65% 的區域）
    else if (x >= 50 && x <= 80 && y >= 30 && y <= 65) {
      setShowHint(true)
      setTimeout(() => {
        setShowHint(false)
      }, 3000) // 3 秒後自動消失
    }
  }

  // 處理點擊置物櫃背景（點擊中間機台部分）
  const handleLockerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    // 中間機台部分（假設中間 40-60% 的區域，垂直方向 40-70%）
    if (x >= 40 && x <= 60 && y >= 40 && y <= 70) {
      setPhase('keypad')
    }
  }

  // 處理數字鍵盤輸入
  const handleNumberClick = (num: string) => {
    if (password.length < 4) {
      setPassword(password + num)
      setError(null)
    }
  }

  // 處理刪除
  const handleDelete = () => {
    setPassword(password.slice(0, -1))
    setError(null)
  }

  // 處理清除
  const handleClear = () => {
    setPassword('')
    setError(null)
  }

  // 處理確認
  const handlePasswordSubmit = () => {
    if (password.length !== 4) {
      setError('請輸入 4 位數字')
      return
    }

    setIsVerifying(true)
    setError(null)

    // 驗證密碼（直接使用數字）
    setTimeout(() => {
      if (password === correctPassword) {
        // 密碼正確
        const current = progress || getOrInitGameProgress()
        updateGameProgress({
          ...current,
          finalPasswordEntered: true,
        })
        onComplete()
      } else {
        setError('密碼錯誤，請再試一次')
        setIsVerifying(false)
      }
    }, 1000)
  }

  return (
    <div className="mrt-scene">
      <AnimatePresence mode="wait">
        {/* 階段1：捷運站背景 */}
        {phase === 'station' && (
          <motion.div
            key="station"
            className="mrt-scene__bg-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            onClick={handleStationClick}
            style={{ cursor: 'pointer' }}
          >
            <div className="mrt-scene__bg">
              <Image
                src="/images/背景_捷運站.png"
                alt="捷運站背景"
                fill
                className="mrt-scene__bg-image"
                style={{ objectFit: 'cover' }}
              />
            </div>
            <button className="mrt-scene__back-button" onClick={onBack}>
              ← 返回地圖
            </button>
            <AnimatePresence>
              {showHint && (
                <motion.div
                  className="mrt-scene__hint-overlay"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                >
                  <p>還是要搭捷運回去了嗎？先多觀察一下周遭好了……</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* 階段2：置物櫃背景 */}
        {phase === 'locker' && (
          <motion.div
            key="locker"
            className="mrt-scene__bg-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            onClick={handleLockerClick}
            style={{ cursor: 'pointer' }}
          >
            <div className="mrt-scene__bg">
              <Image
                src="/images/背景_置物櫃.png"
                alt="置物櫃背景"
                fill
                className="mrt-scene__bg-image"
                style={{ objectFit: 'cover' }}
              />
            </div>
            <button className="mrt-scene__back-button" onClick={() => setPhase('station')}>
              ← 返回捷運站
            </button>
          </motion.div>
        )}

        {/* 階段3：數字鍵盤 */}
        {phase === 'keypad' && (
          <motion.div
            key="keypad"
            className="mrt-scene__keypad-container"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mrt-scene__bg">
              <Image
                src="/images/背景_置物櫃.png"
                alt="置物櫃背景"
                fill
                className="mrt-scene__bg-image"
                style={{ objectFit: 'cover', opacity: 0.5 }}
              />
            </div>
            <button className="mrt-scene__back-button" onClick={() => setPhase('locker')}>
              ← 返回置物櫃
            </button>
            <div className="mrt-scene__keypad">
              <h2 className="mrt-scene__keypad-title">輸入密碼</h2>
              
              {/* 密碼顯示 */}
              <div className="mrt-scene__password-display">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className={`mrt-scene__password-digit ${password[index] ? 'filled' : ''}`}
                  >
                    {password[index] || ''}
                  </div>
                ))}
              </div>

              {/* 數字鍵盤 */}
              <div className="mrt-scene__keypad-grid-wrapper">
                <div className="mrt-scene__keypad-grid">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((num) => (
                    <button
                      key={num}
                      className="mrt-scene__keypad-button"
                      onClick={() => handleNumberClick(num.toString())}
                      disabled={isVerifying || password.length >= 4}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                {error && (
                  <motion.p
                    className="mrt-scene__error mrt-scene__error--keypad"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                  >
                    {error}
                  </motion.p>
                )}
              </div>

              {/* 功能按鈕 */}
              <div className="mrt-scene__keypad-actions">
                <button
                  className="mrt-scene__keypad-action-button"
                  onClick={handleDelete}
                  disabled={isVerifying || password.length === 0}
                >
                  刪除
                </button>
                <button
                  className="mrt-scene__keypad-action-button"
                  onClick={handleClear}
                  disabled={isVerifying || password.length === 0}
                >
                  清除
                </button>
                <button
                  className="mrt-scene__keypad-action-button mrt-scene__keypad-action-button--submit"
                  onClick={handlePasswordSubmit}
                  disabled={isVerifying || password.length !== 4}
                >
                  {isVerifying ? '驗證中...' : '確認'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
