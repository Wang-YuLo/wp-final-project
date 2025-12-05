'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { DialogueResponse } from '@/lib/game-api'

interface DialogueSystemProps {
  npcId: string
  npcName: string
  gameProgressId: string
  onDialogueComplete?: (itemUnlocked?: { id: string; itemName: string; itemNumber: number }) => void
  onClose?: () => void
}

export default function DialogueSystem({
  npcId,
  npcName,
  gameProgressId,
  onDialogueComplete,
  onClose,
}: DialogueSystemProps) {
  const [currentDialogue, setCurrentDialogue] = useState<{
    text: string
    options?: Array<{ text: string; next: string }>
  } | null>(null)
  const [displayedText, setDisplayedText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showItemUnlocked, setShowItemUnlocked] = useState(false)
  const [unlockedItem, setUnlockedItem] = useState<{
    id: string
    itemName: string
    itemNumber: number
  } | null>(null)

  // 載入初始對話
  useEffect(() => {
    async function loadInitialDialogue() {
      try {
        const response = await fetch('/api/npc/initial', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ npcId }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || '載入初始對話失敗')
        }

        const data = await response.json()
        setCurrentDialogue(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : '載入初始對話失敗')
      } finally {
        setLoading(false)
      }
    }

    loadInitialDialogue()
  }, [npcId])

  // 文字逐字顯示效果
  useEffect(() => {
    if (!currentDialogue) return

    setIsTyping(true)
    setDisplayedText('')
    let index = 0
    const text = currentDialogue.text

    const timer = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.substring(0, index + 1))
        index++
      } else {
        setIsTyping(false)
        clearInterval(timer)
      }
    }, 30) // 每 30ms 顯示一個字

    return () => clearInterval(timer)
  }, [currentDialogue])

  const handleOptionClick = async (selectedOption: string) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/npc/dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameProgressId,
          npcId,
          selectedOption,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || '對話處理失敗')
      }

      const data: DialogueResponse = await response.json()

      // 更新對話內容
      setCurrentDialogue(data.nextDialogue)

      // 如果任務完成，顯示獲得道具動畫
      if (data.taskCompleted && data.itemUnlocked) {
        setUnlockedItem(data.itemUnlocked)
        setShowItemUnlocked(true)
        // 等待動畫完成後觸發完成回調
        setTimeout(() => {
          if (onDialogueComplete) {
            onDialogueComplete(data.itemUnlocked)
          }
        }, 2500) // 增加等待時間，讓用戶看到獲得道具的訊息
      } else if (data.dialogueEnded || !data.nextDialogue.options || data.nextDialogue.options.length === 0) {
        // 如果對話結束（沒有選項），檢查是否有道具解鎖
        if (data.itemUnlocked) {
          setUnlockedItem(data.itemUnlocked)
          setShowItemUnlocked(true)
          setTimeout(() => {
            if (onDialogueComplete) {
              onDialogueComplete(data.itemUnlocked)
            }
          }, 2500)
        } else {
          // 對話結束但沒有道具，直接完成
          setTimeout(() => {
            if (onDialogueComplete) {
              onDialogueComplete()
            }
          }, 1500)
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '對話處理失敗')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="dialogue-system">
        <div className="dialogue-system__overlay" />
        <motion.div
          className="dialogue-system__container"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="dialogue-system__loading">
            <div className="dialogue-system__spinner" />
            <p>載入對話中...</p>
          </div>
        </motion.div>
      </div>
    )
  }

  if (!currentDialogue) {
    return null
  }

  return (
    <div className="dialogue-system">
      <div className="dialogue-system__overlay" onClick={onClose} />
      <motion.div
        className="dialogue-system__container"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        transition={{ duration: 0.3 }}
      >
        <div className="dialogue-system__header">
          <h3 className="dialogue-system__npc-name">{npcName}</h3>
        </div>

        <div className="dialogue-system__content">
          <p className="dialogue-system__text">
            {displayedText}
            {isTyping && <span className="dialogue-system__cursor">|</span>}
          </p>
        </div>

        {error && (
          <div className="dialogue-system__error">
            <p>{error}</p>
          </div>
        )}

        {!isTyping && currentDialogue.options && currentDialogue.options.length > 0 && (
          <div className="dialogue-system__options">
            <AnimatePresence>
              {currentDialogue.options.map((option, index) => (
                <motion.button
                  key={option.next}
                  className="dialogue-system__option"
                  onClick={() => handleOptionClick(option.next)}
                  disabled={loading}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {option.text}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* 如果對話沒有選項且未顯示獲得道具動畫，顯示繼續按鈕 */}
        {!isTyping && 
         (!currentDialogue.options || currentDialogue.options.length === 0) && 
         !showItemUnlocked && 
         !loading && (
          <motion.button
            className="dialogue-system__continue"
            onClick={() => {
              if (onDialogueComplete) {
                onDialogueComplete()
              }
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            繼續
          </motion.button>
        )}

        {loading && (
          <div className="dialogue-system__loading">
            <div className="dialogue-system__spinner" />
          </div>
        )}

        <AnimatePresence>
          {showItemUnlocked && unlockedItem && (
            <motion.div
              className="dialogue-system__item-unlocked"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.5 }}
            >
              <div className="dialogue-system__item-icon">✨</div>
              <p className="dialogue-system__item-message">
                獲得道具：{unlockedItem.itemName}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

