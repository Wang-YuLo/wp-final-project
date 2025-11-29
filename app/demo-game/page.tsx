'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

type GamePhase = 'idle' | 'content' | 'letter' | 'map'

export default function DemoGamePage() {
  const [phase, setPhase] = useState<GamePhase>('idle')
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null)

  const locations = [
    { id: 'school', name: '學校', unlocked: true },
    { id: 'breakfast', name: '早餐店', unlocked: true },
    { id: 'mrt', name: '捷運站', unlocked: false },
  ]

  // 監聽禮物盒打開事件
  useEffect(() => {
    const handleGiftOpened = () => {
      setPhase('content')
      setTimeout(() => setPhase('letter'), 1500)
    }

    window.addEventListener('gift-opened', handleGiftOpened)
    return () => {
      window.removeEventListener('gift-opened', handleGiftOpened)
    }
  }, [])

  const handleStartGame = () => {
    setPhase('map')
  }

  const handleLocationSelect = (locationId: string) => {
    const location = locations.find((loc) => loc.id === locationId)
    if (location && location.unlocked) {
      setSelectedLocation(locationId)
      // TODO: 導航到對應場景
      console.log('選擇地點:', locationId)
    }
  }

  // 如果還在等待禮物盒打開，不顯示內容
  if (phase === 'idle') {
    return null
  }

  return (
    <div className="demo-game">
      <AnimatePresence mode="wait">
        {phase === 'content' && (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="demo-game__content"
          >
            <motion.div
              className="demo-game__uniform"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
            >
              <div className="demo-game__uniform-icon">👔</div>
              <p>制服</p>
            </motion.div>
            <motion.div
              className="demo-game__letter"
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.6, type: 'spring', stiffness: 200 }}
            >
              <div className="demo-game__letter-icon">✉️</div>
              <p>一封信</p>
            </motion.div>
          </motion.div>
        )}

        {phase === 'letter' && (
          <motion.div
            key="letter"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="demo-game__letter-expanded"
          >
            <motion.div
              className="demo-game__letter-content"
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              <h2>神秘信件</h2>
              <p>禮物藏在回憶的夾縫中...</p>
              <p>回到那些曾經的時光，尋找屬於你的答案。</p>
            </motion.div>
            <motion.button
              className="form__submit"
              onClick={handleStartGame}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              開始遊戲
            </motion.button>
          </motion.div>
        )}

        {phase === 'map' && (
          <motion.div
            key="map"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="demo-game__map"
          >
            <h2 className="demo-game__map-title">選擇地點</h2>
            <div className="demo-game__map-locations">
              {locations.map((location) => (
                <motion.button
                  key={location.id}
                  className={`demo-game__location-card ${
                    !location.unlocked ? 'demo-game__location-card--locked' : ''
                  } ${selectedLocation === location.id ? 'demo-game__location-card--selected' : ''}`}
                  onClick={() => handleLocationSelect(location.id)}
                  disabled={!location.unlocked}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: location.id === 'school' ? 0.1 : location.id === 'breakfast' ? 0.2 : 0.3 }}
                  whileHover={location.unlocked ? { scale: 1.05 } : {}}
                  whileTap={location.unlocked ? { scale: 0.95 } : {}}
                >
                  <div className="demo-game__location-icon">
                    {location.id === 'school' && '🏫'}
                    {location.id === 'breakfast' && '🥐'}
                    {location.id === 'mrt' && '🚇'}
                  </div>
                  <h3>{location.name}</h3>
                  {!location.unlocked && <p className="demo-game__location-lock">尚未解鎖</p>}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
