'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  getOrInitGameProgress,
  updateGameProgress,
  type DemoGameProgress,
} from '@/lib/demo-game-storage'
import OpeningScene from '@/components/demo-game/OpeningScene'
import MapScene from '@/components/demo-game/MapScene'
import SchoolScene from '@/components/demo-game/SchoolScene'
import BreakfastScene from '@/components/demo-game/BreakfastScene'
import MRTScene from '@/components/demo-game/MRTScene'
import PuzzleScene from '@/components/demo-game/PuzzleScene'
import EndingScene from '@/components/demo-game/EndingScene'

type GamePhase = DemoGameProgress['phase']

export default function DemoGamePage() {
  const [phase, setPhase] = useState<GamePhase>('opening')
  const [isTransitioning, setIsTransitioning] = useState(false)

  // 載入遊戲進度
  useEffect(() => {
    const progress = getOrInitGameProgress()
    setPhase(progress.phase)
  }, [])

  // 切換階段（帶轉場動畫）
  const handlePhaseChange = (newPhase: GamePhase) => {
    setIsTransitioning(true)
    setTimeout(() => {
      setPhase(newPhase)
      updateGameProgress({ phase: newPhase })
      setTimeout(() => {
        setIsTransitioning(false)
      }, 100)
    }, 500) // 淡出時間
  }

  // 從開場階段進入場景選擇
  const handleOpeningComplete = () => {
    handlePhaseChange('map')
  }

  // 場景選擇處理
  const handleLocationSelect = (location: 'school' | 'breakfast' | 'mrt') => {
    handlePhaseChange(location)
  }

  // 返回地圖
  const handleBackToMap = () => {
    handlePhaseChange('map')
  }

  // 進入解謎階段
  const handleEnterPuzzle = () => {
    handlePhaseChange('puzzle')
  }

  // 進入結語
  const handlePuzzleComplete = () => {
    handlePhaseChange('ending')
  }

  return (
    <div className="demo-game-container">
      {/* 轉場遮罩 */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            className="demo-game-transition-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        )}
      </AnimatePresence>

      {/* 遊戲內容 */}
      <AnimatePresence mode="wait">
        {phase === 'opening' && (
          <motion.div
            key="opening"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <OpeningScene onComplete={handleOpeningComplete} />
          </motion.div>
        )}

        {phase === 'map' && (
          <motion.div
            key="map"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <MapScene onLocationSelect={handleLocationSelect} onEnterPuzzle={handleEnterPuzzle} />
          </motion.div>
        )}

        {phase === 'school' && (
          <motion.div
            key="school"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <SchoolScene onBack={handleBackToMap} onEnterPuzzle={handleEnterPuzzle} />
          </motion.div>
        )}

        {phase === 'breakfast' && (
          <motion.div
            key="breakfast"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <BreakfastScene onBack={handleBackToMap} />
          </motion.div>
        )}

        {phase === 'mrt' && (
          <motion.div
            key="mrt"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <MRTScene onBack={handleBackToMap} onComplete={handlePuzzleComplete} />
          </motion.div>
        )}

        {phase === 'puzzle' && (
          <motion.div
            key="puzzle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <PuzzleScene onBack={handleBackToMap} onComplete={handlePhaseChange.bind(null, 'mrt')} />
          </motion.div>
        )}

        {phase === 'ending' && (
          <motion.div
            key="ending"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <EndingScene />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
