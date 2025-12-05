'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  getNPCInitialDialogue,
  sendDialogueOption,
  type ItemUnlocked,
} from '@/lib/game-api'

interface DialogueSystemProps {
  npcId: string
  npcName: string
  gameProgressId: string
  onDialogueComplete?: (itemUnlocked?: ItemUnlocked) => void
  onClose?: () => void
}

interface Dialogue {
  text: string
  options?: Array<{ text: string; next: string }>
}

export default function DialogueSystem({
  npcId,
  npcName,
  gameProgressId,
  onDialogueComplete,
  onClose,
}: DialogueSystemProps) {
  const [currentDialogue, setCurrentDialogue] = useState<Dialogue | null>(null)
  const [displayedText, setDisplayedText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showItemUnlocked, setShowItemUnlocked] = useState(false)
  const [unlockedItem, setUnlockedItem] = useState<ItemUnlocked | null>(null)
  const [pendingItemUnlocked, setPendingItemUnlocked] = useState<ItemUnlocked | null>(null)

  // 載入初始對話
  useEffect(() => {
    async function loadInitialDialogue() {
      try {
        setLoading(true)
        setError(null)
        const response = await getNPCInitialDialogue(npcId, gameProgressId)
        setCurrentDialogue(response.dialogue)
        setDisplayedText('')
        setIsTyping(true)
      } catch (err) {
        setError(err instanceof Error ? err.message : '載入對話失敗')
      } finally {
        setLoading(false)
      }
    }

    loadInitialDialogue()
  }, [npcId, gameProgressId])

  // 文字逐字顯示動畫
  useEffect(() => {
    if (!currentDialogue || !isTyping) return

    const text = currentDialogue.text
    let currentIndex = 0
    setDisplayedText('')

    const interval = setInterval(() => {
      if (currentIndex < text.length) {
        setDisplayedText(text.slice(0, currentIndex + 1))
        currentIndex++
      } else {
        setIsTyping(false)
        clearInterval(interval)
      }
    }, 30) // 每 30ms 顯示一個字

    return () => clearInterval(interval)
  }, [currentDialogue, isTyping])

  // 處理選項點擊
  const handleOptionClick = async (selectedOption: string) => {
    try {
      setLoading(true)
      setError(null)
      const response = await sendDialogueOption(
        gameProgressId,
        npcId,
        selectedOption
      )

      // 更新對話內容
      setCurrentDialogue(response.nextDialogue)
      setDisplayedText('')
      setIsTyping(true)

      // 如果獲得道具，顯示動畫
      if (response.itemUnlocked) {
        setUnlockedItem(response.itemUnlocked)
        setPendingItemUnlocked(response.itemUnlocked)
        setShowItemUnlocked(true)
        // 動畫持續時間後自動隱藏
        setTimeout(() => {
          setShowItemUnlocked(false)
        }, 2000)
      }

      // 如果對話結束，觸發完成回調
      if (response.dialogueEnded || !response.nextDialogue.options || response.nextDialogue.options.length === 0) {
        // 對話結束，等待用戶點擊繼續按鈕
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '處理對話選項失敗')
    } finally {
      setLoading(false)
    }
  }

  // 處理繼續按鈕
  const handleContinue = () => {
    if (pendingItemUnlocked) {
      onDialogueComplete?.(pendingItemUnlocked)
      setPendingItemUnlocked(null)
    } else {
      onDialogueComplete?.()
    }
  }

  if (loading && !currentDialogue) {
    return (
      <div className="dialogue-system dialogue-system--loading">
        <div className="dialogue-system__spinner">載入中...</div>
      </div>
    )
  }

  if (error && !currentDialogue) {
    return (
      <div className="dialogue-system dialogue-system--error">
        <p>{error}</p>
        {onClose && (
          <button className="form__submit" onClick={onClose}>
            關閉
          </button>
        )}
      </div>
    )
  }

  if (!currentDialogue) {
    return null
  }

  return (
    <div className="dialogue-system">
      <AnimatePresence>
        {showItemUnlocked && unlockedItem && (
          <motion.div
            className="dialogue-system__item-unlocked"
            initial={{ opacity: 0, scale: 0.5, y: -50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: -50 }}
            transition={{ duration: 0.5 }}
          >
            <div className="dialogue-system__item-icon">✨</div>
            <h3>獲得道具！</h3>
            <p>{unlockedItem.itemName}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="dialogue-system__container">
        <div className="dialogue-system__header">
          <h2 className="dialogue-system__npc-name">{npcName}</h2>
          {onClose && (
            <button
              className="dialogue-system__close"
              onClick={onClose}
              aria-label="關閉對話"
            >
              ×
            </button>
          )}
        </div>

        <div className="dialogue-system__content">
          <motion.p
            className="dialogue-system__text"
            key={currentDialogue.text}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {displayedText}
            {isTyping && <span className="dialogue-system__cursor">|</span>}
          </motion.p>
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
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {option.text}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}

        {!isTyping && (!currentDialogue.options || currentDialogue.options.length === 0) && (
          <div className="dialogue-system__continue">
            <motion.button
              className="form__submit"
              onClick={handleContinue}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              繼續
            </motion.button>
          </div>
        )}
      </div>
    </div>
  )
}

