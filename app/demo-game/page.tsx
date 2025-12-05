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
  | 'idle'
  | 'content'
  | 'letter'
  | 'map'
  | 'scene'
  | 'dialogue'
  | 'puzzle'
  | 'final'
  | 'ending'

export default function DemoGamePage() {
  const [phase, setPhase] = useState<GamePhase>('idle')
  const [gameInfo, setGameInfo] = useState<GameInfo | null>(null)
  const [gameProgress, setGameProgress] = useState<GameProgress | null>(null)
  const [currentLocation, setCurrentLocation] = useState<string | null>(null)
  const [currentTask, setCurrentTask] = useState<number>(1)
  const [selectedTask, setSelectedTask] = useState<{
    taskNumber: number
    taskType: string
    npcId: string | null
    location: string
  } | null>(null)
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

  // 監聽禮物盒打開事件
  useEffect(() => {
    const handleGiftOpened = () => {
      setPhase('content')
      setTimeout(() => {
        setPhase('letter')
        // 觸發遊戲開始事件，通知禮物盒消失
        window.dispatchEvent(new CustomEvent('game-started'))
      }, 1500)
    }

    window.addEventListener('gift-opened', handleGiftOpened)
    return () => {
      window.removeEventListener('gift-opened', handleGiftOpened)
    }
  }, [])

  const handleStartGame = () => {
    setPhase('map')
  }

  const handleLocationSelect = (location: string) => {
    if (!gameInfo || !gameProgress) return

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
        npcId: task.npcId,
        location: task.location,
      })
      setCurrentLocation(location)

      // 根據任務類型進入對應階段
      if (task.taskType === 'dialogue' && task.npcId) {
        setPhase('dialogue')
      } else if (task.taskType === 'search') {
        setPhase('scene')
      } else if (task.taskType === 'item') {
        setPhase('scene')
      }
    }
  }

  const handleDialogueComplete = useCallback(
    async (itemUnlocked?: { id: string; itemName: string; itemNumber: number }) => {
      // 如果獲得道具，先收集道具（必須成功才能繼續）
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
            // 道具收集失敗，不繼續遊戲流程
            return
          }

          // 道具收集成功，觸發 ItemBar 更新
          // 通過自定義事件通知 ItemBar 立即更新
          window.dispatchEvent(new CustomEvent('item-collected', { 
            detail: { itemId: itemUnlocked.id } 
          }))
          console.log('道具收集成功:', itemUnlocked.itemName)
        } catch (err) {
          console.error('道具收集失敗:', err)
          setError(err instanceof Error ? err.message : '道具收集失敗')
          // 道具收集失敗，不繼續遊戲流程
          return
        }
      }

      // 更新遊戲進度（在道具收集後）
      if (gameProgress && gameInfo) {
        try {
          const updated = await getGameProgress(gameInfo.id, gameProgress.playerSessionId)
          if (updated) {
            setGameProgress(updated)
            setCurrentTask(updated.currentTask)
            console.log('遊戲進度已更新，currentTask:', updated.currentTask)
            
            // 檢查任務解鎖狀態
            const unlockedTasks = gameInfo.tasks.filter(t => t.taskNumber <= updated.currentTask)
            console.log('已解鎖的任務:', unlockedTasks.map(t => `${t.taskNumber}: ${t.taskName} (${t.location})`))
            console.log('可選擇的地點:', gameInfo.locations.filter(loc => {
              const task = gameInfo.tasks.find(t => t.location === loc)
              return task ? task.taskNumber <= updated.currentTask : false
            }))
          }
        } catch (err) {
          console.error('更新遊戲進度失敗:', err)
          setError(err instanceof Error ? err.message : '更新遊戲進度失敗')
          // 更新失敗，不繼續遊戲流程
          return
        }
      }

      // 返回地圖（只有在道具收集和進度更新都成功後）
      setTimeout(() => {
        setPhase('map')
        setSelectedTask(null)
      }, itemUnlocked ? 1500 : 500) // 如果有道具，稍微延遲讓用戶看到訊息
    },
    [gameInfo, gameProgress]
  )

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
          }
        } catch (err) {
          console.error('道具收集失敗:', err)
          setError(err instanceof Error ? err.message : '道具收集失敗')
        }
      }

      // 更新遊戲進度（在道具收集後）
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

  const handlePuzzleSolved = useCallback(() => {
    // 進入最終驗證階段
    setTimeout(() => {
      setPhase('final')
    }, 2000)
  }, [])

  const handleFinalSuccess = useCallback((endingMessage: string) => {
    // 進入結語動畫
    setTimeout(() => {
      setPhase('ending')
    }, 2000)
  }, [])

  // 檢查是否可以進入解謎階段
  useEffect(() => {
    async function checkPuzzleAccess() {
      if (!gameProgress || currentTask < 4) return

      try {
        const response = await fetch(`/api/items?gameProgressId=${gameProgress.id}`)
        if (response.ok) {
          const items = await response.json()
          if (items.length >= 3 && phase === 'map') {
            // 三個道具都收集完成，可以進入解謎階段
            setPhase('puzzle')
          }
        }
      } catch (err) {
        console.error('檢查道具失敗:', err)
        // 不顯示錯誤，因為這只是檢查功能
      }
    }

    checkPuzzleAccess()
  }, [gameProgress, currentTask, phase])

  // 如果還在等待禮物盒打開，不顯示內容
  if (phase === 'idle') {
    return null
  }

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

  if (error) {
    return (
      <div className="demo-game">
        <div className="demo-game__error">
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>重新載入</button>
        </div>
      </div>
    )
  }


  return (
    <div className="demo-game">
      {/* 道具欄（始終顯示，除了特定階段） */}
      {gameProgress && phase !== 'ending' && (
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
              {gameInfo?.openingStory ? (
                <p>{gameInfo.openingStory}</p>
              ) : (
                <>
                  <p>禮物藏在回憶的夾縫中...</p>
                  <p>回到那些曾經的時光，尋找屬於你的答案。</p>
                </>
              )}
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
                // 檢查地點是否解鎖（根據 currentTask）
                const task = gameInfo.tasks.find((t) => t.location === location)
                const isUnlocked = task ? task.taskNumber <= currentTask : false

                return (
                  <motion.button
                    key={location}
                    className={`demo-game__location-card ${
                      !isUnlocked ? 'demo-game__location-card--locked' : ''
                    }`}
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
          </motion.div>
        )}

        {phase === 'dialogue' && selectedTask && selectedTask.npcId && gameProgress && (
          <DialogueSystem
            npcId={selectedTask.npcId}
            npcName={selectedTask.npcId ? '老師' : 'NPC'}
            gameProgressId={gameProgress.id}
            onDialogueComplete={handleDialogueComplete}
            onClose={() => setPhase('map')}
          />
        )}

        {phase === 'scene' && selectedTask && gameProgress && gameInfo && (
          <>
            {selectedTask.taskType === 'item' && selectedTask.taskNumber === 3 ? (
              <BreakfastTask
                gameProgressId={gameProgress.id}
                location={selectedTask.location}
                sceneImageUrl={gameInfo.sceneImageUrl}
                task3State={(gameProgress.conversationState as any)?.task3State || 'not_started'}
                onTaskComplete={handleSearchSuccess}
                onClose={() => setPhase('map')}
              />
            ) : (
              <SceneSearch
                gameProgressId={gameProgress.id}
                location={selectedTask.location}
                sceneImageUrl={gameInfo.sceneImageUrl}
                onSearchSuccess={handleSearchSuccess}
                onClose={() => setPhase('map')}
              />
            )}
          </>
        )}

        {phase === 'puzzle' && gameProgress && (
          <PuzzleInterface
            gameProgressId={gameProgress.id}
            onPuzzleSolved={handlePuzzleSolved}
            onClose={() => setPhase('map')}
          />
        )}

        {phase === 'final' && gameProgress && (
          <LockerVerification
            gameProgressId={gameProgress.id}
            onSuccess={handleFinalSuccess}
            onClose={() => setPhase('map')}
          />
        )}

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
