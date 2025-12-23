'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

type GamePhase = 'loading' | 'opening' | 'map' | 'task' | 'puzzle' | 'final' | 'ending' | 'error'

type GameData = {
  id: string
  slug: string
  recipientName: string
  openingStory: string | null
  endingMessage: string
  sceneImageUrl: string | null
  locations: string[]
  tasks: Array<{
    taskNumber: number
    taskName: string
    location: string
    taskType: string
  }>
}

type GameProgress = {
  id: string
  gameId: string
  playerSessionId: string
  currentTask: number
  collectedItems: string[]
  conversationState: any
  puzzleSolved: boolean
  finalPasswordEntered: boolean
}

type Task = {
  id: string
  taskNumber: number
  taskName: string
  location: string
  description: string
  hints: any
  answer: string
  taskType: string
}

type Item = {
  id: string
  itemName: string
  itemType: string
  content: string | null
  usage: string | null
  itemNumber: number
}

type NPC = {
  id: string
  npcName: string
  dialogueTree: any
  correctPath: string[]
}

export default function PlayGamePage() {
  const params = useParams()
  const router = useRouter()
  const slug = params?.slug as string

  const [phase, setPhase] = useState<GamePhase>('loading')
  const [gameData, setGameData] = useState<GameData | null>(null)
  const [gameProgress, setGameProgress] = useState<GameProgress | null>(null)
  const [currentTask, setCurrentTask] = useState<Task | null>(null)
  const [currentLocation, setCurrentLocation] = useState<string | null>(null)
  const [collectedItems, setCollectedItems] = useState<Item[]>([])
  const [error, setError] = useState<string | null>(null)

  // 取得或建立 playerSessionId
  const getPlayerSessionId = (): string => {
    if (typeof window === 'undefined') return ''
    const stored = localStorage.getItem(`play_session_${slug}`)
    if (stored) return stored
    const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    localStorage.setItem(`play_session_${slug}`, newSessionId)
    return newSessionId
  }

  // 載入遊戲資料和進度
  useEffect(() => {
    async function loadGame() {
      try {
        // 載入遊戲資料
        const gameResponse = await fetch(`/api/games/${slug}`)
        if (!gameResponse.ok) {
          if (gameResponse.status === 404) {
            setError('遊戲不存在')
            setPhase('error')
            return
          }
          throw new Error('載入遊戲失敗')
        }
        const game: GameData = await gameResponse.json()
        setGameData(game)

        // 建立或取得遊戲進度
        const playerSessionId = getPlayerSessionId()
        const progressResponse = await fetch('/api/game-progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            gameId: game.id,
            playerSessionId,
          }),
        })
        if (!progressResponse.ok) {
          throw new Error('建立遊戲進度失敗')
        }
        const progress: GameProgress = await progressResponse.json()
        setGameProgress(progress)

        // 載入已收集的道具
        if (progress.collectedItems.length > 0) {
          const itemsResponse = await fetch(
            `/api/items?gameProgressId=${progress.id}`
          )
          if (itemsResponse.ok) {
            const items: Item[] = await itemsResponse.json()
            setCollectedItems(items)
          }
        }

        // 根據進度決定初始階段
        if (progress.finalPasswordEntered) {
          setPhase('ending')
        } else if (progress.puzzleSolved) {
          setPhase('final')
        } else if (progress.collectedItems.length >= 3) {
          setPhase('puzzle')
        } else if (progress.currentTask > 1) {
          setPhase('map')
        } else {
          setPhase('opening')
        }
      } catch (err) {
        console.error('載入遊戲錯誤:', err)
        setError(err instanceof Error ? err.message : '載入遊戲失敗')
        setPhase('error')
      }
    }

    if (slug) {
      loadGame()
    }
  }, [slug])

  // 處理開場完成
  const handleOpeningComplete = () => {
    setPhase('map')
  }

  // 處理地點選擇
  const handleLocationSelect = async (location: string) => {
    if (!gameData || !gameProgress) return

    // 找到對應的任務
    const task = gameData.tasks.find((t) => t.location === location)
    if (!task) return

    // 檢查任務是否已解鎖
    if (task.taskNumber > gameProgress.currentTask) {
      alert('此任務尚未解鎖，請先完成前面的任務')
      return
    }

    setCurrentLocation(location)

    // 載入任務詳細資料
    try {
      const taskResponse = await fetch(`/api/tasks?gameId=${gameData.id}&taskNumber=${task.taskNumber}`)
      if (taskResponse.ok) {
        const taskData: Task = await taskResponse.json()
        setCurrentTask(taskData)

        // 根據任務類型進入對應階段
        if (taskData.taskType === 'dialogue') {
          setPhase('task')
        } else if (taskData.taskType === 'search') {
          setPhase('task')
        } else {
          setPhase('task')
        }
      }
    } catch (err) {
      console.error('載入任務錯誤:', err)
    }
  }

  // 處理返回地圖
  const handleBackToMap = () => {
    setPhase('map')
    setCurrentTask(null)
    setCurrentLocation(null)
  }

  // 處理任務完成
  const handleTaskComplete = async () => {
    if (!gameProgress) return

    // 重新載入遊戲進度
    const progressResponse = await fetch(
      `/api/game-progress?gameId=${gameProgress.gameId}&sessionId=${gameProgress.playerSessionId}`
    )
    if (progressResponse.ok) {
      const updatedProgress: GameProgress = await progressResponse.json()
      setGameProgress(updatedProgress)

      // 載入已收集的道具
      if (updatedProgress.collectedItems.length > 0) {
        const itemsResponse = await fetch(
          `/api/items?gameProgressId=${updatedProgress.id}`
        )
        if (itemsResponse.ok) {
          const items: Item[] = await itemsResponse.json()
          setCollectedItems(items)

          // 如果收集了三個道具，進入解謎階段
          if (items.length >= 3) {
            setPhase('puzzle')
            return
          }
        }
      }

      // 如果還沒收集完三個道具，返回地圖
      setPhase('map')
    } else {
      setPhase('map')
    }
  }

  // 處理解謎完成
  const handlePuzzleComplete = () => {
    setPhase('final')
  }

  // 處理最終驗證成功
  const handleFinalSuccess = () => {
    setPhase('ending')
  }

  if (phase === 'loading') {
    return (
      <div className="route-loader">
        <div className="route-loader__orb" />
        <p>載入遊戲中...</p>
      </div>
    )
  }

  if (phase === 'error') {
    return (
      <div className="board">
        <div className="board__empty">
          <h2>載入遊戲失敗</h2>
          <p>{error || '未知錯誤'}</p>
          <button
            className="form__ghost-button"
            onClick={() => router.push('/dashboard')}
          >
            返回儀表板
          </button>
        </div>
      </div>
    )
  }

  if (!gameData || !gameProgress) {
    return null
  }

  return (
    <div className="demo-game-container">
      <AnimatePresence mode="wait">
        {phase === 'opening' && (
          <motion.div
            key="opening"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="demo-game-phase"
          >
            <div className="board">
              <div className="board__header">
                <h1>歡迎，{gameData.recipientName}！</h1>
                <div
                  style={{
                    marginTop: '2rem',
                    padding: '2rem',
                    background: 'rgba(139, 92, 246, 0.1)',
                    borderRadius: '1rem',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                  }}
                >
                  <p style={{ fontSize: '1.1rem', lineHeight: '1.8' }}>
                    {gameData.openingStory || '你收到一個神秘的包裹...'}
                  </p>
                </div>
                <button
                  className="form__ghost-button"
                  onClick={handleOpeningComplete}
                  style={{ marginTop: '2rem' }}
                >
                  開始遊戲
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {phase === 'map' && (
          <motion.div
            key="map"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="demo-game-phase"
          >
            <div className="board">
              <div className="board__header">
                <h1>選擇地點</h1>
                <p>選擇一個地點開始你的解謎之旅</p>
              </div>
              <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {gameData.locations.map((location) => {
                  const task = gameData.tasks.find((t) => t.location === location)
                  const isLocked = task ? task.taskNumber > gameProgress.currentTask : false
                  return (
                    <button
                      key={location}
                      className="form__ghost-button"
                      onClick={() => handleLocationSelect(location)}
                      disabled={isLocked}
                      style={{
                        padding: '1.5rem',
                        fontSize: '1.1rem',
                        opacity: isLocked ? 0.5 : 1,
                        cursor: isLocked ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {location} {isLocked && '(尚未解鎖)'}
                    </button>
                  )
                })}
              </div>
              {collectedItems.length > 0 && (
                <div style={{ marginTop: '2rem' }}>
                  <h3>已收集的道具</h3>
                  <ul style={{ listStyle: 'none', padding: 0 }}>
                    {collectedItems.map((item) => (
                      <li key={item.id} style={{ marginTop: '0.5rem' }}>
                        {item.itemName}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {phase === 'task' && currentTask && (
          <motion.div
            key="task"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="demo-game-phase"
          >
            <div className="board">
              <div className="board__header">
                <h1>{currentTask.taskName}</h1>
                <p>{currentTask.description}</p>
                <p style={{ marginTop: '1rem', color: '#a78bfa' }}>
                  地點：{currentLocation}
                </p>
              </div>
              <div style={{ marginTop: '2rem' }}>
                {currentTask.taskType === 'dialogue' ? (
                  <TaskDialogueComponent
                    gameProgressId={gameProgress.id}
                    gameId={gameProgress.gameId}
                    taskId={currentTask.id}
                    onComplete={handleTaskComplete}
                    onBack={handleBackToMap}
                  />
                ) : currentTask.taskType === 'search' ? (
                  <TaskSearchComponent
                    gameProgressId={gameProgress.id}
                    location={currentLocation || ''}
                    sceneImageUrl={gameData.sceneImageUrl}
                    onComplete={handleTaskComplete}
                    onBack={handleBackToMap}
                  />
                ) : (
                  <div>
                    <p>此任務類型尚未實作</p>
                    <button
                      className="form__ghost-button"
                      onClick={handleBackToMap}
                    >
                      返回地圖
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {phase === 'puzzle' && (
          <motion.div
            key="puzzle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="demo-game-phase"
          >
            <PuzzleComponent
              gameProgressId={gameProgress.id}
              items={collectedItems}
              onComplete={handlePuzzleComplete}
              onBack={() => setPhase('map')}
            />
          </motion.div>
        )}

        {phase === 'final' && (
          <motion.div
            key="final"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="demo-game-phase"
          >
            <FinalVerificationComponent
              gameProgressId={gameProgress.id}
              onSuccess={handleFinalSuccess}
              onBack={() => setPhase('puzzle')}
            />
          </motion.div>
        )}

        {phase === 'ending' && (
          <motion.div
            key="ending"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="demo-game-phase"
          >
            <EndingComponent endingMessage={gameData.endingMessage} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// 任務對話組件
function TaskDialogueComponent({
  gameProgressId,
  gameId,
  taskId,
  onComplete,
  onBack,
}: {
  gameProgressId: string
  gameId: string
  taskId: string
  onComplete: () => void
  onBack: () => void
}) {
  const [npc, setNPC] = useState<NPC | null>(null)
  const [currentDialogue, setCurrentDialogue] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [itemUnlocked, setItemUnlocked] = useState<Item | null>(null)

  useEffect(() => {
    async function loadNPC() {
      try {
        // 載入 NPC 資料
        const npcResponse = await fetch(`/api/npc?gameId=${gameId}&taskId=${taskId}`)
        if (npcResponse.ok) {
          const npcData: NPC = await npcResponse.json()
          setNPC(npcData)

          // 取得初始對話
          const initialResponse = await fetch(`/api/npc/initial?npcId=${npcData.id}`)
          if (initialResponse.ok) {
            const initialData = await initialResponse.json()
            setCurrentDialogue(initialData)
          }
        }
      } catch (err) {
        console.error('載入 NPC 錯誤:', err)
      } finally {
        setLoading(false)
      }
    }

    loadNPC()
  }, [gameId, taskId])

  const handleOptionSelect = async (option: string) => {
    if (!npc) return

    try {
      const response = await fetch('/api/npc/dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameProgressId,
          npcId: npc.id,
          selectedOption: option,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setCurrentDialogue(data.nextDialogue)

        if (data.itemUnlocked) {
          setItemUnlocked(data.itemUnlocked)
        }

        if (data.taskCompleted) {
          setTimeout(() => {
            onComplete()
          }, 2000)
        }
      }
    } catch (err) {
      console.error('對話處理錯誤:', err)
    }
  }

  if (loading) {
    return <div>載入中...</div>
  }

  if (!npc || !currentDialogue) {
    return <div>NPC 資料載入失敗</div>
  }

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h2>{npc.npcName}</h2>
        <div
          style={{
            padding: '1.5rem',
            background: 'rgba(139, 92, 246, 0.1)',
            borderRadius: '0.5rem',
            marginTop: '1rem',
          }}
        >
          <p style={{ fontSize: '1.1rem', lineHeight: '1.8' }}>
            {currentDialogue.text}
          </p>
        </div>
      </div>

      {itemUnlocked && (
        <div
          style={{
            padding: '1rem',
            background: 'rgba(34, 197, 94, 0.2)',
            borderRadius: '0.5rem',
            marginBottom: '1rem',
          }}
        >
          <p>🎉 獲得道具：{itemUnlocked.itemName}</p>
        </div>
      )}

      {currentDialogue.options && currentDialogue.options.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {currentDialogue.options.map((option: any, index: number) => (
            <button
              key={index}
              className="form__ghost-button"
              onClick={() => handleOptionSelect(option.next)}
            >
              {option.text}
            </button>
          ))}
        </div>
      ) : (
        <button className="form__ghost-button" onClick={onBack}>
          返回地圖
        </button>
      )}
    </div>
  )
}

// 任務搜尋組件
function TaskSearchComponent({
  gameProgressId,
  location,
  sceneImageUrl,
  onComplete,
  onBack,
}: {
  gameProgressId: string
  location: string
  sceneImageUrl: string | null
  onComplete: () => void
  onBack: () => void
}) {
  const [message, setMessage] = useState<string | null>(null)
  const [itemUnlocked, setItemUnlocked] = useState<Item | null>(null)

  const handleImageClick = async (e: React.MouseEvent<HTMLImageElement>) => {
    if (!sceneImageUrl) return

    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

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

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setMessage(data.message)
          if (data.itemUnlocked) {
            setItemUnlocked(data.itemUnlocked)
            setTimeout(() => {
              onComplete()
            }, 2000)
          }
        } else {
          setMessage(data.message || '這裡沒有找到線索')
        }
      }
    } catch (err) {
      console.error('搜尋處理錯誤:', err)
      setMessage('搜尋失敗，請稍後再試')
    }
  }

  return (
    <div>
      <p style={{ marginBottom: '1rem' }}>點擊圖片上的區域進行搜尋</p>
      {sceneImageUrl && (
        <div style={{ position: 'relative', marginBottom: '1rem' }}>
          <img
            src={sceneImageUrl}
            alt={location}
            onClick={handleImageClick}
            style={{
              width: '100%',
              maxWidth: '800px',
              height: 'auto',
              cursor: 'crosshair',
              borderRadius: '0.5rem',
            }}
          />
        </div>
      )}
      {message && (
        <div
          style={{
            padding: '1rem',
            background: message.includes('找到') ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
            borderRadius: '0.5rem',
            marginBottom: '1rem',
          }}
        >
          <p>{message}</p>
        </div>
      )}
      {itemUnlocked && (
        <div
          style={{
            padding: '1rem',
            background: 'rgba(34, 197, 94, 0.2)',
            borderRadius: '0.5rem',
            marginBottom: '1rem',
          }}
        >
          <p>🎉 獲得道具：{itemUnlocked.itemName}</p>
        </div>
      )}
      <button className="form__ghost-button" onClick={onBack}>
        返回地圖
      </button>
    </div>
  )
}

// 解謎組件
function PuzzleComponent({
  gameProgressId,
  items,
  onComplete,
  onBack,
}: {
  gameProgressId: string
  items: Item[]
  onComplete: () => void
  onBack: () => void
}) {
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [revealedQuestion, setRevealedQuestion] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const handleItemSelect = (itemId: string) => {
    if (selectedItems.includes(itemId)) {
      setSelectedItems(selectedItems.filter((id) => id !== itemId))
    } else if (selectedItems.length < 3) {
      setSelectedItems([...selectedItems, itemId])
    }
  }

  const handleSolve = async () => {
    if (selectedItems.length !== 3) {
      setMessage('請選擇三個道具')
      return
    }

    try {
      const response = await fetch('/api/puzzle/solve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameProgressId,
          item1Id: selectedItems[0],
          item2Id: selectedItems[1],
          item3Id: selectedItems[2],
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.puzzleSolved) {
          setRevealedQuestion(data.revealedQuestion)
          setMessage('解謎成功！題目已顯示。')
          setTimeout(() => {
            onComplete()
          }, 2000)
        } else {
          setMessage(data.error || '解謎失敗，請檢查道具順序')
        }
      }
    } catch (err) {
      console.error('解謎處理錯誤:', err)
      setMessage('解謎失敗，請稍後再試')
    }
  }

  return (
    <div className="board">
      <div className="board__header">
        <h1>解謎階段</h1>
        <p>使用你收集的三個道具來解謎</p>
      </div>
      <div style={{ marginTop: '2rem' }}>
        <h3>選擇道具（按順序）：</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
          {items.map((item) => (
            <button
              key={item.id}
              className="form__ghost-button"
              onClick={() => handleItemSelect(item.id)}
              style={{
                opacity: selectedItems.includes(item.id) ? 1 : 0.6,
                background: selectedItems.includes(item.id) ? 'rgba(139, 92, 246, 0.2)' : 'transparent',
              }}
            >
              {selectedItems.indexOf(item.id) + 1 > 0 && `[${selectedItems.indexOf(item.id) + 1}] `}
              {item.itemName} ({item.itemType})
            </button>
          ))}
        </div>
        {selectedItems.length === 3 && (
          <button
            className="form__ghost-button"
            onClick={handleSolve}
            style={{ marginTop: '1rem' }}
          >
            解謎
          </button>
        )}
        {message && (
          <div
            style={{
              padding: '1rem',
              background: message.includes('成功') ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
              borderRadius: '0.5rem',
              marginTop: '1rem',
            }}
          >
            <p>{message}</p>
          </div>
        )}
        {revealedQuestion && (
          <div
            style={{
              padding: '1.5rem',
              background: 'rgba(139, 92, 246, 0.1)',
              borderRadius: '0.5rem',
              marginTop: '1rem',
            }}
          >
            <h3>題目：</h3>
            <p style={{ fontSize: '1.1rem', lineHeight: '1.8' }}>
              {revealedQuestion}
            </p>
          </div>
        )}
        <button className="form__ghost-button" onClick={onBack} style={{ marginTop: '1rem' }}>
          返回地圖
        </button>
      </div>
    </div>
  )
}

// 最終驗證組件
function FinalVerificationComponent({
  gameProgressId,
  onSuccess,
  onBack,
}: {
  gameProgressId: string
  onSuccess: () => void
  onBack: () => void
}) {
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password.trim()) {
      setMessage('請輸入密碼')
      return
    }

    setLoading(true)
    setMessage(null)

    try {
      const response = await fetch('/api/final/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameProgressId,
          password,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.correct) {
          setMessage('密碼正確！')
          setTimeout(() => {
            onSuccess()
          }, 1500)
        } else {
          setMessage(data.error || '密碼錯誤，請再試一次')
        }
      }
    } catch (err) {
      console.error('驗證處理錯誤:', err)
      setMessage('驗證失敗，請稍後再試')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="board">
      <div className="board__header">
        <h1>最終驗證</h1>
        <p>輸入你解出的密碼</p>
      </div>
      <form onSubmit={handleSubmit} style={{ marginTop: '2rem' }}>
        <input
          type="text"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="輸入密碼"
          style={{
            width: '100%',
            maxWidth: '400px',
            padding: '1rem',
            fontSize: '1.1rem',
            background: 'rgba(139, 92, 246, 0.1)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            borderRadius: '0.5rem',
            color: 'white',
          }}
        />
        <button
          type="submit"
          className="form__ghost-button"
          disabled={loading}
          style={{ marginTop: '1rem' }}
        >
          {loading ? '驗證中...' : '驗證'}
        </button>
        {message && (
          <div
            style={{
              padding: '1rem',
              background: message.includes('正確') ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
              borderRadius: '0.5rem',
              marginTop: '1rem',
            }}
          >
            <p>{message}</p>
          </div>
        )}
        <button
          type="button"
          className="form__ghost-button"
          onClick={onBack}
          style={{ marginTop: '1rem' }}
        >
          返回解謎
        </button>
      </form>
    </div>
  )
}

// 結語組件
function EndingComponent({ endingMessage }: { endingMessage: string }) {
  return (
    <div className="board">
      <div className="board__header">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <h1>🎉 恭喜完成！</h1>
          <div
            style={{
              marginTop: '2rem',
              padding: '2rem',
              background: 'rgba(139, 92, 246, 0.1)',
              borderRadius: '1rem',
              border: '1px solid rgba(139, 92, 246, 0.3)',
            }}
          >
            <p style={{ fontSize: '1.2rem', lineHeight: '1.8' }}>
              {endingMessage}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

