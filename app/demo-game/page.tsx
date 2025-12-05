'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  getGameInfo,
  getOrCreateGameProgress,
  getCollectedItems,
  collectItem,
  type GameInfo,
  type GameProgress,
  type Item,
  type ItemUnlocked,
} from '@/lib/game-api'
import DialogueSystem from '@/components/DialogueSystem'
import SceneSearch from '@/components/SceneSearch'
import ItemBar from '@/components/ItemBar'
import PuzzleInterface from '@/components/PuzzleInterface'
import LockerVerification from '@/components/LockerVerification'
import EndingAnimation from '@/components/EndingAnimation'
import BreakfastTask from '@/components/BreakfastTask'

type GamePhase =
  | 'idle'
  | 'content'
  | 'letter'
  | 'map'
  | 'dialogue'
  | 'scene'
  | 'breakfastTask'
  | 'puzzle'
  | 'locker'
  | 'ending'

interface SelectedTask {
  taskNumber: number
  taskType: string
  npcId?: string | null
  npcName?: string | null
  location: string
}

const DEMO_GAME_SLUG = 'demo-game-2024'

export default function DemoGamePage() {
  const [phase, setPhase] = useState<GamePhase>('idle')
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null)
  const [gameInfo, setGameInfo] = useState<GameInfo | null>(null)
  const [gameProgress, setGameProgress] = useState<GameProgress | null>(null)
  const [currentTask, setCurrentTask] = useState(1)
  const [collectedItems, setCollectedItems] = useState<Item[]>([])
  const [selectedTask, setSelectedTask] = useState<SelectedTask | null>(null)
  const [currentLocation, setCurrentLocation] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [task3State, setTask3State] = useState<'not_started' | 'breakfast_purchased' | 'completed'>('not_started')

  // 初始化遊戲
  useEffect(() => {
    async function initGame() {
      try {
        setLoading(true)
        setError(null)

        // 取得遊戲資訊
        const info = await getGameInfo(DEMO_GAME_SLUG)
        setGameInfo(info)

        // 建立或取得遊戲進度
        const playerSessionId = localStorage.getItem('playerSessionId') || crypto.randomUUID()
        if (!localStorage.getItem('playerSessionId')) {
          localStorage.setItem('playerSessionId', playerSessionId)
        }

        const progress = await getOrCreateGameProgress(info.id, playerSessionId)
        setGameProgress(progress)
        setCurrentTask(progress.currentTask)

        // 取得已收集道具
        const items = await getCollectedItems(progress.id)
        setCollectedItems(items)
      } catch (err) {
        setError(err instanceof Error ? err.message : '初始化遊戲失敗')
      } finally {
        setLoading(false)
      }
    }

    initGame()
  }, [])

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

  // 發送遊戲開始事件
  useEffect(() => {
    if (phase === 'letter') {
      window.dispatchEvent(new CustomEvent('game-started'))
    }
  }, [phase])

  const handleStartGame = () => {
    setPhase('map')
  }

  // 處理地點選擇
  const handleLocationSelect = (location: string) => {
    if (!gameInfo || !gameProgress) return

    setCurrentLocation(location)

    // 找到對應地點的所有任務，選擇已解鎖且未完成的任務
    const availableTasks = gameInfo.tasks.filter(
      (t) => t.location === location && t.taskNumber <= currentTask
    )

    // 選擇第一個可用的任務（通常是當前應該進行的任務）
    const task = availableTasks.find((t) => t.taskNumber === currentTask) || availableTasks[0]

    if (task) {
      setSelectedTask({
        taskNumber: task.taskNumber,
        taskType: task.taskType,
        npcId: task.npcId || null,
        location: task.location,
        npcName: task.npcName || null,
      } as SelectedTask & { npcName?: string | null })

      if (task.taskType === 'dialogue' && task.npcId) {
        setPhase('dialogue')
      } else if (task.taskType === 'search') {
        setPhase('scene')
      } else if (task.taskType === 'item' && task.taskNumber === 3) {
        setPhase('breakfastTask')
      }
    } else {
      // 如果沒有找到可用的任務，可能表示該地點沒有當前任務或所有任務已完成
      // 檢查是否可以進入解謎階段
      if (currentTask >= 4 && collectedItems.length >= 3) {
        setPhase('puzzle')
      } else if (gameProgress.puzzleSolved) {
        setPhase('locker')
      }
    }
  }

  // 處理對話完成
  const handleDialogueComplete = useCallback(
    async (itemUnlocked?: ItemUnlocked) => {
      // 如果獲得道具，先收集道具
      if (itemUnlocked && gameProgress) {
        try {
          await collectItem(gameProgress.id, itemUnlocked.id)
          // 成功收集道具後，發送自定義事件通知 ItemBar 更新
          window.dispatchEvent(new CustomEvent('item-collected'))
          // 更新已收集道具列表
          const items = await getCollectedItems(gameProgress.id)
          setCollectedItems(items)
        } catch (err) {
          console.error('道具收集失敗:', err)
          setError(err instanceof Error ? err.message : '道具收集失敗')
          return
        }
      }

      // 更新遊戲進度
      if (gameProgress && gameInfo) {
        try {
          const updated = await getOrCreateGameProgress(gameInfo.id, gameProgress.playerSessionId)
          if (updated) {
            setGameProgress(updated)
            setCurrentTask(updated.currentTask)
          }
        } catch (err) {
          console.error('更新遊戲進度失敗:', err)
          setError(err instanceof Error ? err.message : '更新遊戲進度失敗')
          return
        }
      }

      // 返回地圖
      setTimeout(() => {
        setPhase('map')
        setSelectedTask(null)
      }, itemUnlocked ? 1500 : 500)
    },
    [gameInfo, gameProgress]
  )

  // 處理場景搜尋成功
  const handleSearchSuccess = useCallback(
    async (itemUnlocked?: ItemUnlocked) => {
      if (itemUnlocked && gameProgress) {
        try {
          await collectItem(gameProgress.id, itemUnlocked.id)
          window.dispatchEvent(new CustomEvent('item-collected'))
          const items = await getCollectedItems(gameProgress.id)
          setCollectedItems(items)
        } catch (err) {
          console.error('道具收集失敗:', err)
          setError(err instanceof Error ? err.message : '道具收集失敗')
          return
        }
      }

      // 更新遊戲進度
      if (gameProgress && gameInfo) {
        try {
          const updated = await getOrCreateGameProgress(gameInfo.id, gameProgress.playerSessionId)
          if (updated) {
            setGameProgress(updated)
            setCurrentTask(updated.currentTask)
          }
        } catch (err) {
          console.error('更新遊戲進度失敗:', err)
          setError(err instanceof Error ? err.message : '更新遊戲進度失敗')
          return
        }
      }

      // 返回地圖
      setTimeout(() => {
        setPhase('map')
        setSelectedTask(null)
      }, itemUnlocked ? 1500 : 500)
    },
    [gameInfo, gameProgress]
  )

  // 處理任務三完成
  const handleBreakfastTaskComplete = useCallback(
    async (itemUnlocked: ItemUnlocked) => {
      if (gameProgress) {
        try {
          await collectItem(gameProgress.id, itemUnlocked.id)
          window.dispatchEvent(new CustomEvent('item-collected'))
          const items = await getCollectedItems(gameProgress.id)
          setCollectedItems(items)
        } catch (err) {
          console.error('道具收集失敗:', err)
          setError(err instanceof Error ? err.message : '道具收集失敗')
          return
        }
      }

      // 更新遊戲進度
      if (gameProgress && gameInfo) {
        try {
          const updated = await getOrCreateGameProgress(gameInfo.id, gameProgress.playerSessionId)
          if (updated) {
            setGameProgress(updated)
            setCurrentTask(updated.currentTask)
          }
        } catch (err) {
          console.error('更新遊戲進度失敗:', err)
          setError(err instanceof Error ? err.message : '更新遊戲進度失敗')
          return
        }
      }

      // 返回地圖
      setTimeout(() => {
        setPhase('map')
        setSelectedTask(null)
      }, 1500)
    },
    [gameInfo, gameProgress]
  )

  // 檢查是否可以進入解謎階段
  const checkPuzzleAccess = useCallback(async () => {
    if (!gameProgress) return false

    try {
      const items = await getCollectedItems(gameProgress.id)
      return items.length >= 3 && currentTask >= 4
    } catch (err) {
      console.error('檢查解謎條件失敗:', err)
      setError(err instanceof Error ? err.message : '檢查解謎條件失敗')
      return false
    }
  }, [gameProgress, currentTask])

  // 處理解謎完成
  const handlePuzzleSolved = useCallback(() => {
    setPhase('locker')
  }, [])

  // 處理密碼驗證成功
  const handlePasswordVerified = useCallback(
    (endingMessage: string) => {
      setPhase('ending')
    },
    []
  )

  // 處理重新開始
  const handleRestart = () => {
    window.location.reload()
  }

  // 如果還在等待禮物盒打開，不顯示內容
  if (phase === 'idle') {
    return null
  }

  if (loading) {
    return (
      <div className="demo-game">
        <div className="demo-game__loading">載入中...</div>
      </div>
    )
  }

  if (error && !gameInfo) {
    return (
      <div className="demo-game">
        <div className="demo-game__error">
          <p>{error}</p>
          <button className="form__submit" onClick={() => window.location.reload()}>
            重新載入
          </button>
        </div>
      </div>
    )
  }

  if (!gameInfo || !gameProgress) {
    return null
  }

  // 取得任務二的搜尋區域（從 hints 中）
  const task2 = gameInfo.tasks.find((t) => t.taskNumber === 2)
  const task2Hints = task2 ? (task2 as any).hints : null
  const searchArea = task2Hints?.searchArea
    ? {
        x: task2Hints.searchArea.x,
        y: task2Hints.searchArea.y,
        width: task2Hints.searchArea.width,
        height: task2Hints.searchArea.height,
      }
    : { x: 0, y: 0, width: 100, height: 100 }

  return (
    <div className="demo-game">
      {/* 道具欄（在地圖、場景、解謎階段顯示） */}
      {phase !== 'ending' && phase !== 'content' && phase !== 'letter' && (
        <ItemBar gameProgressId={gameProgress.id} />
      )}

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
              <p>{gameInfo.openingStory}</p>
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
              {gameInfo.locations.map((location, index) => {
                const isUnlocked = gameInfo.tasks.some(
                  (t) => t.location === location && t.taskNumber <= currentTask
                )
                return (
                  <motion.button
                    key={location}
                    className={`demo-game__location-card ${
                      !isUnlocked ? 'demo-game__location-card--locked' : ''
                    } ${selectedLocation === location ? 'demo-game__location-card--selected' : ''}`}
                    onClick={() => handleLocationSelect(location)}
                    disabled={!isUnlocked}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={isUnlocked ? { scale: 1.05 } : {}}
                    whileTap={isUnlocked ? { scale: 0.95 } : {}}
                  >
                    <div className="demo-game__location-icon">
                      {location === '學校' && '🏫'}
                      {location === '早餐店' && '🥐'}
                      {location === '捷運站' && '🚇'}
                    </div>
                    <h3>{location}</h3>
                    {!isUnlocked && <p className="demo-game__location-lock">尚未解鎖</p>}
                  </motion.button>
                )
              })}
            </div>
            {/* 如果已收集 3 個道具且 currentTask >= 4，顯示進入解謎按鈕 */}
            {collectedItems.length >= 3 && currentTask >= 4 && (
              <motion.button
                className="form__submit"
                onClick={() => setPhase('puzzle')}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                進入解謎階段
              </motion.button>
            )}
          </motion.div>
        )}

        {phase === 'dialogue' && selectedTask?.npcId && (
          <DialogueSystem
            npcId={selectedTask.npcId}
            npcName={selectedTask.npcName || 'NPC'}
            gameProgressId={gameProgress.id}
            onDialogueComplete={handleDialogueComplete}
            onClose={() => {
              setPhase('map')
              setSelectedTask(null)
            }}
          />
        )}

        {phase === 'scene' && currentLocation && (
          <SceneSearch
            gameProgressId={gameProgress.id}
            location={currentLocation}
            sceneImageUrl={gameInfo.sceneImageUrl || ''}
            searchArea={searchArea}
            onSearchSuccess={handleSearchSuccess}
            onClose={() => {
              setPhase('map')
              setSelectedTask(null)
            }}
          />
        )}

        {phase === 'breakfastTask' && currentLocation && gameInfo && (
          <BreakfastTask
            gameProgressId={gameProgress.id}
            gameId={gameInfo.id}
            location={currentLocation}
            onTaskComplete={handleBreakfastTaskComplete}
            onClose={() => {
              setPhase('map')
              setSelectedTask(null)
            }}
          />
        )}

        {phase === 'puzzle' && (
          <PuzzleInterface
            gameProgressId={gameProgress.id}
            items={collectedItems}
            onPuzzleSolved={handlePuzzleSolved}
            onPasswordVerified={handlePasswordVerified}
          />
        )}

        {phase === 'locker' && (
          <LockerVerification
            gameProgressId={gameProgress.id}
            onSuccess={handlePasswordVerified}
            onFailure={() => {
              setError('密碼錯誤，請再試一次')
            }}
          />
        )}

        {phase === 'ending' && gameInfo && (
          <EndingAnimation
            endingMessage={gameInfo.endingMessage}
            onRestart={handleRestart}
            onShare={() => {
              // TODO: 實作分享功能
              console.log('分享功能')
            }}
          />
        )}
      </AnimatePresence>

      {error && (
        <motion.div
          className="demo-game__error-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="demo-game__error-content">
            <p>{error}</p>
            <div className="demo-game__error-buttons">
              <button
                className="form__submit"
                onClick={() => setError(null)}
              >
                關閉
              </button>
              <button
                className="form__submit"
                onClick={() => window.location.reload()}
              >
                重新載入
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
