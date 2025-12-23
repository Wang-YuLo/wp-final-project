'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import {
  canEnterPuzzlePhase,
  canEnterFinalPhase,
  getGameProgress,
  resetGameProgress,
} from '@/lib/demo-game-storage'

interface MapSceneProps {
  onLocationSelect: (location: 'school' | 'breakfast' | 'mrt') => void
  onEnterPuzzle?: () => void
}

export default function MapScene({ onLocationSelect, onEnterPuzzle }: MapSceneProps) {
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null)
  const [showItems, setShowItems] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const progress = getGameProgress()

  const handleResetGame = () => {
    resetGameProgress()
    setShowResetConfirm(false)
    // 重新載入頁面以重置所有狀態
    window.location.reload()
  }

  const [selectedItem, setSelectedItem] = useState<string | null>(null)

  // 初始道具：制服和信紙
  const initialItems = {
    uniform: {
      name: '制服',
      image: '/images/道具_制服.png',
      type: 'initial',
    },
    letter: {
      name: '信紙',
      image: '/images/道具_信封.png',
      type: 'initial',
      content: '禮物藏在回憶的夾縫中\n那些走過的走廊、熟悉的聲音\n曾經的歡笑與淚水交織的地方\n回到那些充滿回憶的時光裡\n在那些熟悉的角落，藏著等待被發現的秘密\n用心去感受，答案就在你身邊\n每一段回憶，都是通往真相的線索',
    },
  }

  // 收集到的道具
  const collectedItems = progress?.collectedItems || {
    item1: false,
    item2: false,
    item3: false,
    breakfast: false,
  }

  const gameItems = {
    item1: {
      name: '題目卡',
      image: null, // 不使用圖片，使用自定義白紙樣式
      type: 'game',
      isCustomCard: true, // 標記為自定義卡片
    },
    item2: {
      name: '提示卡',
      image: '/images/道具_提示卡.png',
      type: 'game',
    },
    item3: {
      name: 'NaOH 液體',
      image: '/images/道具_NaOH.png',
      type: 'game',
    },
    breakfast: {
      name: '早餐',
      image: '/images/道具_三明治.png',
      type: 'game',
    },
    cistercianCode: {
      name: '天主教密碼',
      image: '/images/天主教密碼.png',
      type: 'game',
    },
    cistercianSystem: {
      name: '天主教密碼系統',
      image: '/images/天主教密碼_system.jpg',
      type: 'game',
    },
  }

  // 合併所有道具
  const allItems: Record<string, {
    name: string
    image: string | null
    type: string
    content?: string
    isCustomCard?: boolean
  }> = {
    ...initialItems,
    ...Object.entries(gameItems)
      .filter(([key]) => collectedItems[key as keyof typeof collectedItems])
      .reduce((acc, [key, value]) => {
        acc[key] = value
        return acc
      }, {} as Record<string, typeof gameItems[keyof typeof gameItems]>),
  }

  const locations = [
    {
      id: 'mrt',
      name: '捷運站',
      image: '/images/場景_捷運站.png',
      unlocked: true, // 可以直接進入
      position: 'left', // 左邊位置
    },
    {
      id: 'school',
      name: '學校',
      image: '/images/場景_學校.png',
      unlocked: true,
      position: 'top', // 中間上面位置
    },
    {
      id: 'breakfast',
      name: '早餐店',
      image: '/images/場景_早餐店.png',
      unlocked: true,
      position: 'right', // 右邊位置
    },
  ]

  const handleLocationClick = (locationId: string) => {
    const location = locations.find((loc) => loc.id === locationId)
    if (location && location.unlocked) {
      onLocationSelect(locationId as 'school' | 'breakfast' | 'mrt')
    }
  }

  return (
    <div className="map-scene">
      {/* 重置遊戲進度按鈕 - 左上角 */}
      <button
        className="map-scene__reset-button"
        onClick={() => setShowResetConfirm(true)}
      >
        重置遊戲
      </button>

      {/* 解謎按鈕 - 道具按鈕左邊（當有題目卡和NaOH時顯示） */}
      {canEnterPuzzlePhase() && onEnterPuzzle && (
        <button
          className="map-scene__items-button"
          onClick={onEnterPuzzle}
          style={{ right: '8rem' }}
        >
          前往解謎
        </button>
      )}

      {/* 道具按鈕 - 右上角 */}
      <button
        className="map-scene__items-button"
        onClick={() => setShowItems(!showItems)}
      >
        道具
      </button>

      {/* 重置確認對話框 */}
      <AnimatePresence>
        {showResetConfirm && (
          <motion.div
            className="map-scene__reset-confirm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="map-scene__reset-confirm-box">
              <h3>確認重置遊戲</h3>
              <p>這將清除所有遊戲進度，確定要重置嗎？</p>
              <div className="map-scene__reset-confirm-buttons">
                <button
                  className="map-scene__reset-confirm-button map-scene__reset-confirm-button--confirm"
                  onClick={handleResetGame}
                >
                  確定
                </button>
                <button
                  className="map-scene__reset-confirm-button map-scene__reset-confirm-button--cancel"
                  onClick={() => setShowResetConfirm(false)}
                >
                  取消
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 道具查看面板 */}
      <AnimatePresence>
        {showItems && (
          <motion.div
            className="map-scene__items-panel"
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            transition={{ duration: 0.3 }}
          >
            <div className="map-scene__items-panel-header">
              <h3>我的道具</h3>
              <button
                className="map-scene__items-panel-close"
                onClick={() => setShowItems(false)}
              >
                ×
              </button>
            </div>
            <div className="map-scene__items-panel-content">
              {Object.entries(allItems).map(([key, item]) => (
                <div
                  key={key}
                  className="map-scene__item-display map-scene__item-display--collected"
                  onClick={() => setSelectedItem(key)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="map-scene__item-display-icon">
                    {key === 'item1' ? (
                      // 題目卡 - 方形白紙樣式
                      <div className="map-scene__item-display-card">
                        <div className="map-scene__item-display-card-paper" />
                      </div>
                    ) : item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={40}
                        height={40}
                        style={{ objectFit: 'contain' }}
                      />
                    ) : null}
                  </div>
                  <div className="map-scene__item-display-name">
                    {item.name}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 道具查看彈窗 */}
      <AnimatePresence>
        {selectedItem && allItems[selectedItem as keyof typeof allItems] && (
          <motion.div
            className="map-scene__item-viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              className="map-scene__item-viewer-content"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="map-scene__item-viewer-close"
                onClick={() => setSelectedItem(null)}
              >
                ×
              </button>
              {allItems[selectedItem as keyof typeof allItems].type === 'initial' && selectedItem === 'letter' ? (
                // 信紙內容
                <div className="map-scene__item-viewer-letter">
                  <div className="map-scene__item-viewer-letter-paper">
                    {/* 角落裝飾圖案 - 左上角密碼圖案 */}
                    <div className="map-scene__item-viewer-letter-decoration map-scene__item-viewer-letter-decoration--top-left">
                      <Image
                        src="/images/天主教密碼.png"
                        alt="密碼圖案"
                        width={60}
                        height={60}
                        style={{ opacity: 0.3 }}
                      />
                    </div>
                    {/* 其他角落裝飾圖案 */}
                    <div className="map-scene__item-viewer-letter-decoration map-scene__item-viewer-letter-decoration--top-right">
                      <svg width="35" height="35" viewBox="0 0 35 35" fill="none">
                        <circle cx="17.5" cy="17.5" r="15" 
                          fill="rgba(150, 140, 120, 0.15)" stroke="rgba(150, 140, 120, 0.3)" strokeWidth="1"/>
                        <path d="M17.5 7 L17.5 17.5 L12 22.5" 
                          stroke="rgba(150, 140, 120, 0.4)" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                    </div>
                    <div className="map-scene__item-viewer-letter-decoration map-scene__item-viewer-letter-decoration--bottom-left">
                      <Image
                        src="/images/道具_三明治.png"
                        alt="早餐圖案"
                        width={50}
                        height={50}
                        style={{ opacity: 0.3 }}
                      />
                    </div>
                    <div className="map-scene__item-viewer-letter-decoration map-scene__item-viewer-letter-decoration--bottom-right">
                      <Image
                        src="/images/道具_NaOH.png"
                        alt="NaOH圖案"
                        width={50}
                        height={50}
                        style={{ opacity: 0.3 }}
                      />
                    </div>
                    <div className="map-scene__item-viewer-letter-content">
                      {(() => {
                        const item = allItems[selectedItem as keyof typeof allItems]
                        return 'content' in item && typeof item.content === 'string' ? item.content.split('\n').map((line, index) => (
                          <p key={index}>{line}</p>
                        )) : null
                      })()}
                    </div>
                  </div>
                </div>
              ) : selectedItem === 'item1' ? (
                // 題目卡 - 顯示白色方形
                <div className="map-scene__item-viewer-card">
                  <div className="map-scene__item-viewer-card-paper-white" />
                </div>
              ) : (() => {
                const item = allItems[selectedItem as keyof typeof allItems]
                return item.image ? (
                  // 其他道具圖示
                  <div className="map-scene__item-viewer-image">
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={400}
                      height={400}
                      style={{ objectFit: 'contain' }}
                    />
                  </div>
                ) : null
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="map-scene__container">
        {/* 場景選擇 - 使用絕對定位放置到指定位置 */}
        <div className="map-scene__locations">
          {locations.map((location, index) => (
            <motion.div
              key={location.id}
              className={`map-scene__location map-scene__location--${location.position} ${!location.unlocked ? 'map-scene__location--locked' : ''}`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              onMouseEnter={() => {
                if (location.unlocked) {
                  setHoveredLocation(location.id)
                }
              }}
              onMouseLeave={() => setHoveredLocation(null)}
              onClick={() => handleLocationClick(location.id)}
              style={{ cursor: location.unlocked ? 'pointer' : 'not-allowed' }}
              whileHover={location.unlocked ? { scale: 1.05 } : {}}
              whileTap={location.unlocked ? { scale: 0.95 } : {}}
            >
              <div className="map-scene__location-image-wrapper">
                <Image
                  src={location.image}
                  alt={location.name}
                  width={300}
                  height={200}
                  className={`map-scene__location-image ${!location.unlocked ? 'map-scene__location-image--locked' : ''}`}
                />
                {!location.unlocked && (
                  <div className="map-scene__location-lock-overlay">
                    <span>尚未解鎖</span>
                  </div>
                )}
              </div>
              <h3 className="map-scene__location-name">{location.name}</h3>
            </motion.div>
          ))}
        </div>

      </div>
    </div>
  )
}

