'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import DialogueSystem from '@/components/DialogueSystem'
import SceneSearch from '@/components/SceneSearch'
import BreakfastTask from '@/components/BreakfastTask'
import ItemBar from '@/components/ItemBar'
import PuzzleInterface from '@/components/PuzzleInterface'
import LockerVerification from '@/components/LockerVerification'
import EndingAnimation from '@/components/EndingAnimation'
import {
  getGameInfo,
  initGameProgress,
  getGameProgress,
  generatePlayerSessionId,
  type GameInfo,
  type GameProgress,
} from '@/lib/game-api'

const DEMO_GAME_SLUG = 'demo-game-2024'

type GamePhase =
  | 'opening'        // 開場：包裹開啟動畫
  | 'package'        // 展示包裹內容（制服+信件）
  | 'map'            // 地圖選擇介面
  | 'dialogue'       // NPC 對話（任務一）
  | 'scene'          // 場景搜尋（任務二）
  | 'breakfastTask'  // 買早餐任務（任務三）
  | 'puzzle'         // 解謎階段
  | 'locker'         // 置物櫃密碼驗證（最終階段）
  | 'ending'         // 結語動畫

export default function DemoGamePage() {
  const [phase, setPhase] = useState<GamePhase>('opening')
  const [gameInfo, setGameInfo] = useState<GameInfo | null>(null)
  const [gameProgress, setGameProgress] = useState<GameProgress | null>(null)
  const [currentTask, setCurrentTask] = useState<number>(1)
  const [selectedTask, setSelectedTask] = useState<{
    taskNumber: number
    taskType: string
    npcId: string | null
    location: string
  } | null>(null)
  const [currentLocation, setCurrentLocation] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 初始化遊戲
  useEffect(() => {
    async function initGame() {
      try {
        setLoading(true)
        // 取得遊戲資訊
        const info = await getGameInfo(DEMO_GAME_SLUG)
        setGameInfo(info)

        // 產生或取得玩家 Session ID
        let sessionId = localStorage.getItem('playerSessionId')
        if (!sessionId) {
          sessionId = generatePlayerSessionId()
          localStorage.setItem('playerSessionId', sessionId)
        }

        // 取得或初始化遊戲進度
        let progress = await getGameProgress(info.id, sessionId)
        if (!progress) {
          progress = await initGameProgress(info.id, sessionId)
        }
        setGameProgress(progress)
        setCurrentTask(progress.currentTask)
      } catch (err) {
        setError(err instanceof Error ? err.message : '初始化遊戲失敗')
        console.error('初始化遊戲錯誤:', err)
      } finally {
        setLoading(false)
      }
    }

    initGame()
  }, [])

  // 監聽禮物盒打開事件（從 MysticLayout 觸發）
  useEffect(() => {
    const handleGiftOpened = () => {
      // 禮物盒打開後，開始包裹開啟動畫
      setPhase('opening')
      // 動畫完成後進入包裹內容展示階段
      setTimeout(() => {
        setPhase('package')
        // 觸發遊戲開始事件，通知禮物盒消失
        window.dispatchEvent(new CustomEvent('game-started'))
      }, 2000)
    }

    window.addEventListener('gift-opened', handleGiftOpened)
    return () => {
      window.removeEventListener('gift-opened', handleGiftOpened)
    }
  }, [])

  // 處理開始遊戲按鈕
  const handleStartGame = () => {
    setPhase('map')
  }

  // 處理地點選擇
  const handleLocationSelect = (location: string) => {
    if (!gameInfo || !gameProgress) return

    // 找到對應地點的所有任務
    const locationTasks = gameInfo.tasks.filter((t) => t.location === location)

    // 如果是最終階段任務（捷運站），檢查解謎是否完成
    const finalTask = locationTasks.find((t) => t.taskType === 'final')
    if (finalTask) {
      if (gameProgress.puzzleSolved) {
        setSelectedTask({
          taskNumber: finalTask.taskNumber,
          taskType: finalTask.taskType,
          npcId: finalTask.npcId,
          location: finalTask.location,
        })
        setCurrentLocation(location)
        setPhase('locker')
        return
      } else {
        setError('請先完成解謎步驟')
        return
      }
    }

    // 其他任務：找到已解鎖且未完成的任務
    const availableTasks = locationTasks.filter(
      (t) => t.taskNumber <= currentTask
    )

    // 選擇第一個可用的任務（通常是當前應該進行的任務）
    const task = availableTasks.find((t) => t.taskNumber === currentTask) || availableTasks[0]

    if (task) {
      setSelectedTask({
        taskNumber: task.taskNumber,
        taskType: task.taskType,
        npcId: task.npcId,
        location: task.location,
      })
      setCurrentLocation(location)

      // 根據任務類型進入對應階段
      if (task.taskType === 'dialogue' && task.npcId) {
        setPhase('dialogue')
      } else if (task.taskType === 'search') {
        setPhase('scene')
      } else if (task.taskType === 'item' && task.taskNumber === 3) {
        setPhase('breakfastTask')
      } else if (task.taskType === 'item') {
        setPhase('scene')
      }
    }
  }

  // 處理對話完成
  const handleDialogueComplete = useCallback(
    async (itemUnlocked?: { id: string; itemName: string; itemNumber: number }) => {
      // 如果獲得道具，先收集道具
      if (itemUnlocked && gameProgress) {
        try {
          const collectResponse = await fetch('/api/items/collect', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              gameProgressId: gameProgress.id,
              itemId: itemUnlocked.id,
            }),
          })
          
          if (!collectResponse.ok) {
            const errorData = await collectResponse.json()
            console.error('道具收集失敗:', errorData)
            setError(errorData.error || '道具收集失敗')
            return
          }

          // 道具收集成功，觸發 ItemBar 更新
          window.dispatchEvent(new CustomEvent('item-collected', { 
            detail: { itemId: itemUnlocked.id } 
          }))
          console.log('道具收集成功:', itemUnlocked.itemName)
        } catch (err) {
          console.error('道具收集失敗:', err)
          setError(err instanceof Error ? err.message : '道具收集失敗')
          return
        }
      }

      // 更新遊戲進度
      if (gameProgress && gameInfo) {
        try {
          const updated = await getGameProgress(gameInfo.id, gameProgress.playerSessionId)
          if (updated) {
            setGameProgress(updated)
            setCurrentTask(updated.currentTask)
          }
        } catch (err) {
          console.error('更新遊戲進度失敗:', err)
          setError(err instanceof Error ? err.message : '更新遊戲進度失敗')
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
    async (itemUnlocked?: { id: string; itemName: string; itemNumber: number }) => {
      // 如果獲得道具，先收集道具
      if (itemUnlocked && gameProgress) {
        try {
          const collectResponse = await fetch('/api/items/collect', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              gameProgressId: gameProgress.id,
              itemId: itemUnlocked.id,
            }),
          })
          
          if (!collectResponse.ok) {
            const errorData = await collectResponse.json()
            console.error('道具收集失敗:', errorData)
            setError(errorData.error || '道具收集失敗')
          } else {
            // 觸發 ItemBar 更新
            window.dispatchEvent(new CustomEvent('item-collected', { 
              detail: { itemId: itemUnlocked.id } 
            }))
          }
        } catch (err) {
          console.error('道具收集失敗:', err)
          setError(err instanceof Error ? err.message : '道具收集失敗')
        }
      }

      // 更新遊戲進度
      if (gameProgress && gameInfo) {
        try {
          const updated = await getGameProgress(gameInfo.id, gameProgress.playerSessionId)
          if (updated) {
            setGameProgress(updated)
            setCurrentTask(updated.currentTask)
          }
        } catch (err) {
          console.error('更新遊戲進度失敗:', err)
          setError(err instanceof Error ? err.message : '更新遊戲進度失敗')
        }
      }

      // 返回地圖
      setTimeout(() => {
        setPhase('map')
        setSelectedTask(null)
      }, itemUnlocked ? 2000 : 500)
    },
    [gameInfo, gameProgress]
  )

  // 處理買早餐任務完成
  const handleBreakfastTaskComplete = useCallback(
    async (itemUnlocked?: { id: string; itemName: string; itemNumber: number }) => {
      // 如果獲得道具，先收集道具
      if (itemUnlocked && gameProgress) {
        try {
          const collectResponse = await fetch('/api/items/collect', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              gameProgressId: gameProgress.id,
              itemId: itemUnlocked.id,
            }),
          })
          
          if (!collectResponse.ok) {
            const errorData = await collectResponse.json()
            console.error('道具收集失敗:', errorData)
            setError(errorData.error || '道具收集失敗')
          } else {
            // 觸發 ItemBar 更新
            window.dispatchEvent(new CustomEvent('item-collected', { 
              detail: { itemId: itemUnlocked.id } 
            }))
          }
        } catch (err) {
          console.error('道具收集失敗:', err)
          setError(err instanceof Error ? err.message : '道具收集失敗')
        }
      }

      // 更新遊戲進度
      if (gameProgress && gameInfo) {
        try {
          const updated = await getGameProgress(gameInfo.id, gameProgress.playerSessionId)
          if (updated) {
            setGameProgress(updated)
            setCurrentTask(updated.currentTask)
          }
        } catch (err) {
          console.error('更新遊戲進度失敗:', err)
          setError(err instanceof Error ? err.message : '更新遊戲進度失敗')
        }
      }

      // 返回地圖
      setTimeout(() => {
        setPhase('map')
        setSelectedTask(null)
      }, itemUnlocked ? 2000 : 500)
    },
    [gameInfo, gameProgress]
  )

  // 處理解謎完成
  const handlePuzzleSolved = useCallback(() => {
    // 更新遊戲進度（puzzleSolved = true）
    if (gameProgress && gameInfo) {
      getGameProgress(gameInfo.id, gameProgress.playerSessionId)
        .then((updated) => {
          if (updated) {
            setGameProgress(updated)
          }
        })
        .catch((err) => {
          console.error('更新遊戲進度失敗:', err)
        })
    }

    // 進入最終階段
    setTimeout(() => {
      setPhase('locker')
    }, 2000)
  }, [gameInfo, gameProgress])

  // 處理最終驗證成功
  const handleFinalSuccess = useCallback((endingMessage: string) => {
    // 進入結語階段
    setTimeout(() => {
      setPhase('ending')
    }, 2000)
  }, [])

  // 檢查是否可以進入解謎階段
  useEffect(() => {
    async function checkPuzzleAccess() {
      if (!gameProgress || currentTask < 4 || phase !== 'map') return

      try {
        const response = await fetch(`/api/items?gameProgressId=${gameProgress.id}`)
        if (response.ok) {
          const items = await response.json()
          if (items.length >= 3 && !gameProgress.puzzleSolved) {
            // 三個道具都收集完成，可以進入解謎階段
            setPhase('puzzle')
          }
        }
      } catch (err) {
        console.error('檢查道具失敗:', err)
      }
    }

    checkPuzzleAccess()
  }, [gameProgress, currentTask, phase])

  // 載入中
  if (loading) {
    return (
      <div className="demo-game">
        <div className="demo-game__loading">
          <div className="demo-game__spinner" />
          <p>載入遊戲中...</p>
        </div>
      </div>
    )
  }

  // 錯誤顯示
  if (error && phase === 'opening') {
    return (
      <div className="demo-game">
        <div className="demo-game__error">
          <p>{error}</p>
          <div className="demo-game__error-actions">
            <button onClick={() => setError(null)}>關閉</button>
            <button onClick={() => window.location.reload()}>重新載入</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="demo-game">
      {/* 道具欄：在地圖、任務、解謎、最終階段顯示 */}
      {gameProgress && 
       phase !== 'opening' && 
       phase !== 'package' && 
       phase !== 'ending' && (
        <ItemBar gameProgressId={gameProgress.id} />
      )}

      {/* 錯誤提示（非開場階段） */}
      {error && phase !== 'opening' && (
        <div className="demo-game__error-overlay">
          <div className="demo-game__error">
            <p>{error}</p>
            <div className="demo-game__error-actions">
              <button onClick={() => setError(null)}>關閉</button>
              <button onClick={() => window.location.reload()}>重新載入</button>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* 開場階段：包裹開啟動畫 */}
        {phase === 'opening' && (
          <motion.div
            key="opening"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="demo-game__opening"
          >
            <motion.div
              className="demo-game__package"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ 
                type: 'spring', 
                stiffness: 200, 
                damping: 20,
                duration: 1.5
              }}
            >
              <div className="demo-game__package-icon">📦</div>
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              className="demo-game__opening-text"
            >
              一個神秘的包裹...
            </motion.p>
          </motion.div>
        )}

        {/* 包裹內容展示階段 */}
        {phase === 'package' && (
          <motion.div
            key="package"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="demo-game__package-content"
          >
            <motion.div
              className="demo-game__uniform"
              initial={{ scale: 0, x: -100 }}
              animate={{ scale: 1, x: 0 }}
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
            
            {/* 信件展開 */}
            <motion.div
              className="demo-game__letter-expanded"
              initial={{ opacity: 0, y: 20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 1, duration: 0.6 }}
            >
              <motion.div
                className="demo-game__letter-content"
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                transition={{ delay: 1.2, duration: 0.8, ease: 'easeOut' }}
              >
                <h2>神秘信件</h2>
                {gameInfo?.openingStory ? (
                  <p>{gameInfo.openingStory}</p>
                ) : (
                  <>
                    <p>你收到一個神秘的包裹，打開後發現裡面是一件熟悉的制服，還有一封信。</p>
                    <p>信中寫著：「禮物藏在回憶的夾縫中，回到那些曾經的時光，尋找屬於你的答案。」</p>
                  </>
                )}
              </motion.div>
              <motion.button
                className="form__submit"
                onClick={handleStartGame}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                開始遊戲
              </motion.button>
            </motion.div>
          </motion.div>
        )}

        {/* 地圖選擇介面 */}
        {phase === 'map' && gameInfo && (
          <motion.div
            key="map"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="demo-game__map"
          >
            <h2 className="demo-game__map-title">選擇地點</h2>
            <div className="demo-game__map-locations">
              {gameInfo.locations.map((location, index) => {
                // 檢查地點是否解鎖
                const task = gameInfo.tasks.find((t) => t.location === location)
                let isUnlocked = false
                
                if (task) {
                  if (task.taskType === 'final') {
                    // 最終階段需要解謎完成
                    isUnlocked = gameProgress?.puzzleSolved || false
                  } else {
                    // 其他任務根據 currentTask 判斷
                    isUnlocked = task.taskNumber <= currentTask
                  }
                }

                return (
                  <motion.button
                    key={location}
                    className={`demo-game__location-card ${
                      !isUnlocked ? 'demo-game__location-card--locked' : ''
                    }`}
                    onClick={() => isUnlocked && handleLocationSelect(location)}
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
          </motion.div>
        )}

        {/* NPC 對話階段（任務一） */}
        {phase === 'dialogue' && selectedTask && selectedTask.npcId && gameProgress && (
          <DialogueSystem
            npcId={selectedTask.npcId}
            npcName={selectedTask.npcId ? '老師' : 'NPC'}
            gameProgressId={gameProgress.id}
            onDialogueComplete={handleDialogueComplete}
            onClose={() => setPhase('map')}
          />
        )}

        {/* 場景搜尋階段（任務二） */}
        {phase === 'scene' && selectedTask && gameProgress && gameInfo && (
          <SceneSearch
            gameProgressId={gameProgress.id}
            location={selectedTask.location}
            sceneImageUrl={gameInfo.sceneImageUrl}
            onSearchSuccess={handleSearchSuccess}
            onClose={() => setPhase('map')}
          />
        )}

        {/* 買早餐任務階段（任務三） */}
        {phase === 'breakfastTask' && selectedTask && gameProgress && gameInfo && (
          <BreakfastTask
            gameProgressId={gameProgress.id}
            location={selectedTask.location}
            sceneImageUrl={gameInfo.sceneImageUrl}
            task3State={(gameProgress.conversationState as any)?.task3State || 'not_started'}
            onTaskComplete={handleBreakfastTaskComplete}
            onClose={() => setPhase('map')}
          />
        )}

        {/* 解謎階段 */}
        {phase === 'puzzle' && gameProgress && (
          <PuzzleInterface
            gameProgressId={gameProgress.id}
            onPuzzleSolved={handlePuzzleSolved}
            onClose={() => setPhase('map')}
          />
        )}

        {/* 置物櫃密碼驗證階段（最終階段） */}
        {phase === 'locker' && gameProgress && (
          <LockerVerification
            gameProgressId={gameProgress.id}
            onSuccess={handleFinalSuccess}
            onClose={() => setPhase('map')}
          />
        )}

        {/* 結語動畫 */}
        {phase === 'ending' && gameInfo && (
          <EndingAnimation
            endingMessage={gameInfo.endingMessage}
            onRestart={() => {
              localStorage.removeItem('playerSessionId')
              window.location.reload()
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}



