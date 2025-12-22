'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface DialogueNode {
  text: string
  options?: Array<{ text: string; next: string }>
}

interface DialogueResponse {
  nextDialogue: DialogueNode
  dialogueEnded?: boolean
  taskCompleted?: boolean
  itemUnlocked?: {
    id: string
    itemName: string
    itemNumber: number
  }
}

interface DialogueSystemProps {
  npcId: string
  npcName: string
  gameProgressId: string
  onDialogueComplete?: (itemUnlocked?: {
    id: string
    itemName: string
    itemNumber: number
  }) => void
  onClose?: () => void
}

/**
 * DialogueSystem 元件
 * 
 * 根據專案說明實作：
 * - 分支式敘舊對話系統
 * - 對話需往特定方向進行才會觸發獎勵
 * - 完成正確對話路徑後獲得道具一（題目卡）
 */
export default function DialogueSystem({
  npcId,
  npcName,
  gameProgressId,
  onDialogueComplete,
  onClose,
}: DialogueSystemProps) {
  const [dialogue, setDialogue] = useState<DialogueNode | null>(null)
  const [displayedText, setDisplayedText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [itemUnlocked, setItemUnlocked] = useState<{
    id: string
    itemName: string
    itemNumber: number
  } | null>(null)
  const [dialogueEnded, setDialogueEnded] = useState(false)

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
        setDialogue(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : '載入初始對話失敗')
      } finally {
        setLoading(false)
      }
    }

    loadInitialDialogue()
  }, [npcId])

  // 文字逐字顯示效果（打字機效果）
  useEffect(() => {
    if (!dialogue) return

    setIsTyping(true)
    setDisplayedText('')
    let index = 0
    const text = dialogue.text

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
  }, [dialogue])

  // 處理選項點擊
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
      setDialogue(data.nextDialogue)
      setDialogueEnded(data.dialogueEnded || false)

      // 如果獲得道具，記錄並顯示動畫
      if (data.itemUnlocked) {
        setItemUnlocked(data.itemUnlocked)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '對話處理失敗')
    } finally {
      setLoading(false)
    }
  }

  // 處理繼續按鈕（對話結束時）
  const handleContinue = () => {
    if (onDialogueComplete) {
      onDialogueComplete(itemUnlocked || undefined)
    }
  }

  // 載入中狀態
  if (loading && !dialogue) {
    return (
      <div className="dialogue-system">
        <div className="dialogue-system__overlay" />
        <motion.div
          className="dialogue-system__container"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="dialogue-system__loading">
            <div className="dialogue-system__spinner" />
            <p>載入對話中...</p>
          </div>
        </motion.div>
      </div>
    )
  }

  if (!dialogue) {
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
      >
        {/* NPC 名稱標題 */}
        <div className="dialogue-system__header">
          <h3 className="dialogue-system__npc-name">{npcName}</h3>
        </div>

        {/* 對話內容（打字機效果） */}
        <div className="dialogue-system__content">
          <p className="dialogue-system__text">
            {displayedText}
            {isTyping && <span className="dialogue-system__cursor">|</span>}
          </p>
        </div>

        {/* 錯誤訊息 */}
        {error && (
          <div className="dialogue-system__error">
            <p>{error}</p>
          </div>
        )}

        {/* 對話選項按鈕（只有在文字顯示完畢且存在選項時顯示） */}
        {!isTyping &&
          dialogue.options &&
          dialogue.options.length > 0 &&
          !loading && (
            <div className="dialogue-system__options">
              {dialogue.options.map((option, index) => (
                <motion.button
                  key={option.next}
                  className="dialogue-system__option"
                  onClick={() => handleOptionClick(option.next)}
                  disabled={loading}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {option.text}
                </motion.button>
              ))}
            </div>
          )}

        {/* 繼續按鈕（對話結束時顯示） */}
        {!isTyping &&
          (dialogueEnded || !dialogue.options || dialogue.options.length === 0) &&
          !loading && (
            <motion.button
              className="dialogue-system__continue"
              onClick={handleContinue}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              繼續
            </motion.button>
          )}

        {/* 載入指示器 */}
        {loading && (
          <div className="dialogue-system__loading">
            <div className="dialogue-system__spinner" />
          </div>
        )}

        {/* 獲得道具動畫 */}
        <AnimatePresence>
          {itemUnlocked && (
            <motion.div
              className="dialogue-system__item-unlocked"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.5 }}
            >
              <div className="dialogue-system__item-icon">✨</div>
              <p className="dialogue-system__item-message">
                獲得道具：{itemUnlocked.itemName}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
