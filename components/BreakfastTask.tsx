'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { collectItem, getCollectedItems, type ItemUnlocked } from '@/lib/game-api'

interface BreakfastTaskProps {
  gameProgressId: string
  gameId: string
  location: string
  onTaskComplete?: (itemUnlocked: ItemUnlocked) => void
  onClose?: () => void
}

type Task3State = 'not_started' | 'breakfast_purchased' | 'completed'

export default function BreakfastTask({
  gameProgressId,
  gameId,
  location,
  onTaskComplete,
  onClose,
}: BreakfastTaskProps) {
  const [taskState, setTaskState] = useState<Task3State>('not_started')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [item3Id, setItem3Id] = useState<string | null>(null)

  // 初始化：取得道具三的 ID
  useEffect(() => {
    async function fetchItem3Id() {
      try {
        // 從已收集道具中查找，或從 API 取得所有道具
        const items = await getCollectedItems(gameProgressId)
        const item3 = items.find((item) => item.itemNumber === 3)
        if (item3) {
          setItem3Id(item3.id)
        } else {
          // 如果還沒有收集，需要從 API 取得道具三的 ID
          // 這裡需要一個新的 API 來取得遊戲的所有道具
          // 暫時先不設定，等交給同學時再處理
        }
      } catch (err) {
        console.error('取得道具三 ID 失敗:', err)
      }
    }

    fetchItem3Id()
  }, [gameProgressId])

  // 購買早餐
  const handlePurchaseBreakfast = () => {
    setTaskState('breakfast_purchased')
    // 將狀態儲存到 localStorage 以便跨地點使用
    localStorage.setItem('breakfastTaskState', 'breakfast_purchased')
  }

  // 檢查是否有已購買的狀態
  useEffect(() => {
    const savedState = localStorage.getItem('breakfastTaskState')
    if (savedState === 'breakfast_purchased') {
      setTaskState('breakfast_purchased')
    }
  }, [])

  // 交給同學
  const handleDeliverBreakfast = async () => {
    setLoading(true)
    setError(null)

    try {
      // 先取得所有道具，找到道具三
      const allItems = await getCollectedItems(gameProgressId)
      let item3 = allItems.find((item) => item.itemNumber === 3)

      // 如果道具三還沒收集，需要先取得道具三的 ID
      if (!item3) {
        // 從 API 取得遊戲的所有道具（使用 slug）
        const response = await fetch(`/api/games/demo-game-2024/items`)
        if (response.ok) {
          const items = await response.json()
          item3 = items.find((item: any) => item.itemNumber === 3)
          if (item3) {
            setItem3Id(item3.id)
          }
        }
      }

      if (!item3 && !item3Id) {
        setError('找不到道具三，請確認任務是否已解鎖')
        setLoading(false)
        return
      }

      const targetItemId = item3?.id || item3Id
      if (!targetItemId) {
        setError('找不到道具 ID')
        setLoading(false)
        return
      }

      // 收集道具三
      const response = await collectItem(gameProgressId, targetItemId)

      if (response.success) {
        const collectedItem3 = response.collectedItems.find((item) => item.itemNumber === 3)
        if (collectedItem3) {
          setTaskState('completed')
          localStorage.removeItem('breakfastTaskState')
          onTaskComplete?.({
            id: collectedItem3.id,
            itemName: collectedItem3.itemName,
            itemNumber: collectedItem3.itemNumber,
          })
        } else {
          setError('收集道具失敗')
        }
      } else {
        setError('收集道具失敗')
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
        <h2>任務三：買早餐給同學</h2>
        {onClose && (
          <button
            className="breakfast-task__close"
            onClick={onClose}
            aria-label="關閉"
          >
            ×
          </button>
        )}
      </div>

      <div className="breakfast-task__container">
        {taskState === 'not_started' && location === '早餐店' && (
          <motion.div
            className="breakfast-task__step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3>步驟 1: 購買早餐</h3>
            <p>你來到了早餐店，準備購買早餐給同學。</p>
            <motion.button
              className="form__submit"
              onClick={handlePurchaseBreakfast}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              購買早餐
            </motion.button>
          </motion.div>
        )}

        {taskState === 'breakfast_purchased' && location === '學校' && (
          <motion.div
            className="breakfast-task__step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3>步驟 2: 交給同學</h3>
            <p>你已經購買了早餐，現在回到學校交給同學吧。</p>
            <motion.button
              className="form__submit"
              onClick={handleDeliverBreakfast}
              disabled={loading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {loading ? '處理中...' : '交給同學'}
            </motion.button>
          </motion.div>
        )}

        {taskState === 'breakfast_purchased' && location !== '學校' && (
          <motion.div
            className="breakfast-task__step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3>前往學校</h3>
            <p>你已經購買了早餐，請前往學校交給同學。</p>
          </motion.div>
        )}

        {taskState === 'completed' && (
          <motion.div
            className="breakfast-task__step"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <h3>任務完成！</h3>
            <p>你成功將早餐交給了同學，獲得了道具！</p>
          </motion.div>
        )}

        {error && (
          <motion.div
            className="breakfast-task__error"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p>{error}</p>
          </motion.div>
        )}
      </div>
    </div>
  )
}

