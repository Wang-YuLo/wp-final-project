'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Item } from '@/lib/game-api'
import { getCollectedItems } from '@/lib/game-api'

interface ItemBarProps {
  gameProgressId: string
  onItemClick?: (item: Item) => void
}

export default function ItemBar({ gameProgressId, onItemClick }: ItemBarProps) {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)

  useEffect(() => {
    async function fetchItems() {
      try {
        const collectedItems = await getCollectedItems(gameProgressId)
        setItems(collectedItems)
      } catch (error) {
        console.error('取得道具列表失敗:', error)
      } finally {
        setLoading(false)
      }
    }

    if (gameProgressId) {
      fetchItems()
      // 定期更新道具列表
      const interval = setInterval(fetchItems, 2000)
      
      // 監聽道具收集事件，立即更新道具列表
      const handleItemCollected = () => {
        console.log('收到道具收集事件，立即更新道具列表')
        fetchItems()
      }
      window.addEventListener('item-collected', handleItemCollected)
      
      return () => {
        clearInterval(interval)
        window.removeEventListener('item-collected', handleItemCollected)
      }
    }
  }, [gameProgressId])

  const handleItemClick = (item: Item) => {
    setSelectedItem(item)
    if (onItemClick) {
      onItemClick(item)
    }
  }

  const getItemIcon = (itemType: string) => {
    switch (itemType) {
      case 'questionCard':
        return '📝'
      case 'hintCard':
        return '💡'
      case 'specialItem':
        return '🧪'
      default:
        return '📦'
    }
  }

  if (loading) {
    return (
      <div className="item-bar">
        <div className="item-bar__loading">載入中...</div>
      </div>
    )
  }

  return (
    <>
      <div className="item-bar">
        <h3 className="item-bar__title">道具欄</h3>
        <div className="item-bar__items">
          <AnimatePresence>
            {items.length === 0 ? (
              <p className="item-bar__empty">尚未收集任何道具</p>
            ) : (
              items.map((item) => (
                <motion.div
                  key={item.id}
                  className="item-bar__item"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleItemClick(item)}
                >
                  <div className="item-bar__item-icon">{getItemIcon(item.itemType)}</div>
                  <p className="item-bar__item-name">{item.itemName}</p>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {selectedItem && (
          <motion.div
            className="item-detail-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              className="item-detail-modal__content"
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="item-detail-modal__close"
                onClick={() => setSelectedItem(null)}
              >
                ✕
              </button>
              <h3 className="item-detail-modal__title">{selectedItem.itemName}</h3>
              <div className="item-detail-modal__icon">
                {getItemIcon(selectedItem.itemType)}
              </div>
              {selectedItem.content && (
                <div className="item-detail-modal__content-text">
                  <p>{selectedItem.content}</p>
                </div>
              )}
              {selectedItem.usage && (
                <div className="item-detail-modal__usage">
                  <p className="item-detail-modal__usage-label">使用方式：</p>
                  <p>{selectedItem.usage}</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

