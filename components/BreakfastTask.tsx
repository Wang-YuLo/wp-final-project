'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface BreakfastTaskProps {
  gameProgressId: string
  location: string
  sceneImageUrl: string | null
  task3State?: 'not_started' | 'breakfast_purchased' | 'completed'
  onTaskComplete?: (itemUnlocked?: {
    id: string
    itemName: string
    itemNumber: number
  }) => void
  onClose?: () => void
}

export default function BreakfastTask({
  gameProgressId,
  location,
  sceneImageUrl,
  task3State = 'not_started',
  onTaskComplete,
  onClose,
}: BreakfastTaskProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentState, setCurrentState] = useState<'not_started' | 'breakfast_purchased' | 'completed'>(task3State)
  const [result, setResult] = useState<{
    success: boolean
    message: string
    itemUnlocked?: { id: string; itemName: string; itemNumber: number }
  } | null>(null)

  // 當 task3State prop 改變時更新狀態
  useEffect(() => {
    setCurrentState(task3State)
  }, [task3State])

  const handlePurchaseBreakfast = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/tasks/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameProgressId,
          taskNumber: 3,
          action: 'purchase_breakfast',
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || '購買早餐失敗')
      }

      const data = await response.json()
      setCurrentState('breakfast_purchased')
      setResult({
        success: true,
        message: data.message,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : '購買早餐失敗')
    } finally {
      setLoading(false)
    }
  }

  const handleGiveToClassmate = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/tasks/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameProgressId,
          taskNumber: 3,
          action: 'give_to_classmate',
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || '交給同學失敗')
      }

      const data = await response.json()
      setCurrentState('completed')
      setResult({
        success: true,
        message: data.message,
        itemUnlocked: data.itemUnlocked,
      })

      // 如果有道具解鎖，延遲後觸發回調
      if (data.itemUnlocked && onTaskComplete) {
        setTimeout(() => {
          onTaskComplete(data.itemUnlocked)
        }, 2000)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '交給同學失敗')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="breakfast-task">
      <div className="breakfast-task__header">
        <h2 className="breakfast-task__title">任務三：買早餐給同學</h2>
        {onClose && (
          <button className="breakfast-task__close" onClick={onClose}>
            ✕
          </button>
        )}
      </div>

      <div className="breakfast-task__content">
        {currentState === 'not_started' && location === '早餐店' && (
          <motion.div
            className="breakfast-task__step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="breakfast-task__step-header">
              <h3>第一步：購買早餐</h3>
              <p className="breakfast-task__step-description">
                你來到了早餐店，需要為同學購買一份早餐。
              </p>
            </div>

            {sceneImageUrl && (
              <div className="breakfast-task__image-container">
                <img
                  src={sceneImageUrl}
                  alt="早餐店"
                  className="breakfast-task__image"
                />
              </div>
            )}

            <div className="breakfast-task__breakfast-options">
              <motion.div
                className="breakfast-task__option"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="breakfast-task__option-icon">🥐</div>
                <p>可頌麵包</p>
              </motion.div>
              <motion.div
                className="breakfast-task__option"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="breakfast-task__option-icon">🥪</div>
                <p>三明治</p>
              </motion.div>
              <motion.div
                className="breakfast-task__option"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="breakfast-task__option-icon">🥛</div>
                <p>牛奶</p>
              </motion.div>
            </div>

            <motion.button
              className="breakfast-task__action-button"
              onClick={handlePurchaseBreakfast}
              disabled={loading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {loading ? '購買中...' : '購買早餐'}
            </motion.button>
          </motion.div>
        )}

        {currentState === 'breakfast_purchased' && location === '學校' && (
          <motion.div
            className="breakfast-task__step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="breakfast-task__step-header">
              <h3>第二步：交給同學</h3>
              <p className="breakfast-task__step-description">
                你已經購買了早餐，現在回到學校找到同學並將早餐交給他。
              </p>
            </div>

            {sceneImageUrl && (
              <div className="breakfast-task__image-container">
                <img
                  src={sceneImageUrl}
                  alt="學校"
                  className="breakfast-task__image"
                />
                <motion.div
                  className="breakfast-task__classmate-marker"
                  initial={{ scale: 0 }}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  <div className="breakfast-task__classmate-icon">👨‍🎓</div>
                  <p>同學在這裡</p>
                </motion.div>
              </div>
            )}

            <motion.button
              className="breakfast-task__action-button"
              onClick={handleGiveToClassmate}
              disabled={loading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {loading ? '交給同學中...' : '交給同學'}
            </motion.button>
          </motion.div>
        )}

        {currentState === 'breakfast_purchased' && location !== '學校' && (
          <motion.div
            className="breakfast-task__step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="breakfast-task__step-header">
              <h3>下一步：回到學校</h3>
              <p className="breakfast-task__step-description">
                你已經購買了早餐，現在需要回到學校找到同學並將早餐交給他。
              </p>
            </div>
            <p className="breakfast-task__hint">請在地圖上選擇「學校」</p>
          </motion.div>
        )}

        {currentState === 'not_started' && location !== '早餐店' && (
          <motion.div
            className="breakfast-task__step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="breakfast-task__step-header">
              <h3>任務開始</h3>
              <p className="breakfast-task__step-description">
                你需要前往早餐店購買早餐，然後回到學校交給同學。
              </p>
            </div>
            <p className="breakfast-task__hint">請在地圖上選擇「早餐店」</p>
          </motion.div>
        )}

        {loading && (
          <div className="breakfast-task__loading">
            <div className="breakfast-task__spinner" />
            <p>處理中...</p>
          </div>
        )}

        <AnimatePresence>
          {error && (
            <motion.div
              className="breakfast-task__error"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <p>{error}</p>
            </motion.div>
          )}

          {result && (
            <motion.div
              className={`breakfast-task__result ${
                result.success ? 'breakfast-task__result--success' : 'breakfast-task__result--failure'
              }`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <p className="breakfast-task__result-message">{result.message}</p>
              {result.itemUnlocked && (
                <motion.div
                  className="breakfast-task__item-unlocked"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="breakfast-task__item-icon">✨</div>
                  <p>獲得道具：{result.itemUnlocked.itemName}</p>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

