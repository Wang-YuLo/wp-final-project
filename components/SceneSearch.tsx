'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { searchScene, type ItemUnlocked } from '@/lib/game-api'

interface SceneSearchProps {
  gameProgressId: string
  location: string
  sceneImageUrl: string
  searchArea: { x: number; y: number; width: number; height: number }
  onSearchSuccess?: (itemUnlocked?: ItemUnlocked) => void
  onClose?: () => void
}

export default function SceneSearch({
  gameProgressId,
  location,
  sceneImageUrl,
  searchArea,
  onSearchSuccess,
  onClose,
}: SceneSearchProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showItemUnlocked, setShowItemUnlocked] = useState(false)
  const [unlockedItem, setUnlockedItem] = useState<ItemUnlocked | null>(null)
  const [searchMessage, setSearchMessage] = useState<string | null>(null)

  // 處理場景點擊
  const handleSceneClick = async (e: React.MouseEvent<HTMLDivElement>) => {
    if (loading) return

    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    // 計算相對於圖片的座標（假設圖片填滿容器）
    const img = e.currentTarget.querySelector('img')
    if (!img) return

    const imgRect = img.getBoundingClientRect()
    const relativeX = ((x - (rect.width - imgRect.width) / 2) / imgRect.width) * 100
    const relativeY = ((y - (rect.height - imgRect.height) / 2) / imgRect.height) * 100

    try {
      setLoading(true)
      setError(null)
      setSearchMessage(null)

      const response = await searchScene(gameProgressId, location, relativeX, relativeY)

      if (response.success && response.itemUnlocked) {
        setUnlockedItem(response.itemUnlocked)
        setShowItemUnlocked(true)
        setSearchMessage(response.message || '找到了！')
        setTimeout(() => {
          setShowItemUnlocked(false)
          onSearchSuccess?.(response.itemUnlocked)
        }, 2000)
      } else {
        setSearchMessage(response.message || '這裡沒有找到線索，再試試其他地方。')
        if (response.hint) {
          setSearchMessage(response.hint)
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '搜尋失敗')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="scene-search">
      <div className="scene-search__header">
        <h2 className="scene-search__title">搜尋場景</h2>
        {onClose && (
          <button
            className="scene-search__close"
            onClick={onClose}
            aria-label="關閉搜尋"
          >
            ×
          </button>
        )}
      </div>

      <div className="scene-search__container">
        <div
          className="scene-search__scene"
          onClick={handleSceneClick}
          style={{ cursor: loading ? 'wait' : 'crosshair' }}
        >
          <img
            src={sceneImageUrl}
            alt={location}
            className="scene-search__image"
          />
          {/* 可選：顯示搜尋區域提示（開發時使用） */}
          {process.env.NODE_ENV === 'development' && (
            <div
              className="scene-search__hint-area"
              style={{
                position: 'absolute',
                left: `${searchArea.x}%`,
                top: `${searchArea.y}%`,
                width: `${searchArea.width}%`,
                height: `${searchArea.height}%`,
                border: '2px dashed rgba(130, 84, 255, 0.5)',
                pointerEvents: 'none',
              }}
            />
          )}
        </div>

        {loading && (
          <div className="scene-search__loading">
            <div className="scene-search__spinner">搜尋中...</div>
          </div>
        )}

        <AnimatePresence>
          {showItemUnlocked && unlockedItem && (
            <motion.div
              className="scene-search__item-unlocked"
              initial={{ opacity: 0, scale: 0.5, y: -50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5, y: -50 }}
              transition={{ duration: 0.5 }}
            >
              <div className="scene-search__item-icon">✨</div>
              <h3>獲得道具！</h3>
              <p>{unlockedItem.itemName}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {searchMessage && !showItemUnlocked && (
          <motion.div
            className="scene-search__message"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <p>{searchMessage}</p>
          </motion.div>
        )}

        {error && (
          <div className="scene-search__error">
            <p>{error}</p>
          </div>
        )}
      </div>
    </div>
  )
}

