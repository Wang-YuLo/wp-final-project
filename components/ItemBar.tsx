'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getCollectedItems, type Item } from '@/lib/game-api'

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
      // 監聽自定義事件，以便在道具收集後立即更新
      const handleItemCollected = () => {
        fetchItems()
      }
      window.addEventListener('item-collected', handleItemCollected)
      
      // 定期更新道具列表 (作為備用機制)
      const interval = setInterval(fetchItems, 2000)
      return () => {
        clearInterval(interval)
        window.removeEventListener('item-collected', handleItemCollected)
      }
    }
  }, [gameProgressId])

  const handleItemClick = (item: Item) => {
    setSelectedItem(item)
    onItemClick?.(item)
  }

  const closeModal = () => {
    setSelectedItem(null)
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

  if (loading && items.length === 0) {
    return null
  }

  if (items.length === 0) {
    return null
  }

  return (
    <>
      <div className="item-bar">
        <div className="item-bar__title">道具欄</div>
        <div className="item-bar__items">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              className="item-card"
              initial={{ opacity: 0, scale: 0.5, x: -100 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.1, y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleItemClick(item)}
            >
              <div className="item-card__icon">{getItemIcon(item.itemType)}</div>
              <div className="item-card__name">{item.itemName}</div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedItem && (
          <motion.div
            className="item-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            <motion.div
              className="item-modal__content"
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="item-modal__header">
                <h2>{selectedItem.itemName}</h2>
                <button
                  className="item-modal__close"
                  onClick={closeModal}
                  aria-label="關閉"
                >
                  ×
                </button>
              </div>
              <div className="item-modal__body">
                <div className="item-modal__icon">{getItemIcon(selectedItem.itemType)}</div>
                <div className="item-modal__content-text">
                  <h3>內容</h3>
                  <p>{selectedItem.content}</p>
                </div>
                {selectedItem.usage && (
                  <div className="item-modal__usage">
                    <h3>使用方式</h3>
                    <p>{selectedItem.usage}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

