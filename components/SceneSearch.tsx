'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SceneSearchResponse } from '@/lib/game-api'

interface SceneSearchProps {
  gameProgressId: string
  location: string
  sceneImageUrl: string | null
  onSearchSuccess?: (itemUnlocked?: {
    id: string
    itemName: string
    itemNumber: number
  }) => void
  onClose?: () => void
}

export default function SceneSearch({
  gameProgressId,
  location,
  sceneImageUrl,
  onSearchSuccess,
  onClose,
}: SceneSearchProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchResult, setSearchResult] = useState<SceneSearchResponse | null>(null)
  const [showHotspot, setShowHotspot] = useState(true)
  const imageRef = useRef<HTMLImageElement>(null)

  const handleImageClick = async (e: React.MouseEvent<HTMLImageElement>) => {
    if (!imageRef.current || loading) return

    const rect = imageRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setLoading(true)
    setError(null)
    setShowHotspot(false)

    try {
      const response = await fetch('/api/scene/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameProgressId,
          location,
          searchArea: { x, y },
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || '場景搜尋失敗')
      }

      const data: SceneSearchResponse = await response.json()
      setSearchResult(data)

      if (data.success && data.itemUnlocked) {
        setTimeout(() => {
          if (onSearchSuccess) {
            onSearchSuccess(data.itemUnlocked)
          }
        }, 2000)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '場景搜尋失敗')
      setShowHotspot(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="scene-search">
      <div className="scene-search__header">
        <h2 className="scene-search__title">搜尋場景：{location}</h2>
        {onClose && (
          <button className="scene-search__close" onClick={onClose}>
            ✕
          </button>
        )}
      </div>

      <div className="scene-search__image-container">
        <img
          ref={imageRef}
          src={sceneImageUrl || '/placeholder-scene.jpg'}
          alt={location}
          className="scene-search__image"
          onClick={handleImageClick}
          style={{ cursor: loading ? 'wait' : 'crosshair' }}
        />

        {showHotspot && !loading && (
          <div className="scene-search__hint">
            <p>點擊場景中的可疑區域進行搜尋</p>
          </div>
        )}

        {loading && (
          <div className="scene-search__loading">
            <div className="scene-search__spinner" />
            <p>搜尋中...</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            className="scene-search__error"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <p>{error}</p>
            {searchResult?.hint && <p className="scene-search__hint-text">{searchResult.hint}</p>}
          </motion.div>
        )}

        {searchResult && (
          <motion.div
            className={`scene-search__result ${
              searchResult.success ? 'scene-search__result--success' : 'scene-search__result--failure'
            }`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <p className="scene-search__result-message">{searchResult.message}</p>
            {searchResult.itemUnlocked && (
              <motion.div
                className="scene-search__item-unlocked"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="scene-search__item-icon">✨</div>
                <p>獲得道具：{searchResult.itemUnlocked.itemName}</p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

