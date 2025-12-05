'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Item, PuzzleSolveResponse } from '@/lib/game-api'
import { getCollectedItems, solvePuzzle } from '@/lib/game-api'

interface PuzzleInterfaceProps {
  gameProgressId: string
  onPuzzleSolved?: (revealedQuestion: string) => void
  onClose?: () => void
}

export default function PuzzleInterface({
  gameProgressId,
  onPuzzleSolved,
  onClose,
}: PuzzleInterfaceProps) {
  const [items, setItems] = useState<Item[]>([])
  const [selectedItems, setSelectedItems] = useState<{
    item1: Item | null
    item2: Item | null
    item3: Item | null
  }>({
    item1: null,
    item2: null,
    item3: null,
  })
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [revealedQuestion, setRevealedQuestion] = useState<string | null>(null)
  const [showNaOHEffect, setShowNaOHEffect] = useState(false)

  useEffect(() => {
    async function fetchItems() {
      try {
        const collectedItems = await getCollectedItems(gameProgressId)
        setItems(collectedItems)
      } catch (error) {
        console.error('取得道具列表失敗:', error)
      }
    }

    if (gameProgressId) {
      fetchItems()
    }
  }, [gameProgressId])

  const handleItemSelect = (item: Item, stepNumber: 1 | 2 | 3) => {
    if (stepNumber === 1) {
      // 第一步：選擇題目卡
      if (item.itemType === 'questionCard') {
        setSelectedItems({ ...selectedItems, item1: item })
        setStep(2)
        setError(null)
      } else {
        setError('請先選擇題目卡')
      }
    } else if (stepNumber === 2) {
      // 第二步：選擇 NaOH
      if (item.itemType === 'specialItem' && selectedItems.item1) {
        setSelectedItems({ ...selectedItems, item2: item })
        setShowNaOHEffect(true)
        setTimeout(() => {
          setShowNaOHEffect(false)
          setStep(3)
        }, 2000)
        setError(null)
      } else {
        setError('請選擇 NaOH 液體倒在題目卡上')
      }
    } else if (stepNumber === 3) {
      // 第三步：選擇提示卡
      if (item.itemType === 'hintCard' && selectedItems.item1 && selectedItems.item2) {
        setSelectedItems({ ...selectedItems, item3: item })
        handleSolvePuzzle()
      } else {
        setError('請選擇提示卡')
      }
    }
  }

  const handleSolvePuzzle = async () => {
    if (!selectedItems.item1 || !selectedItems.item2 || !selectedItems.item3) {
      setError('請完成所有步驟')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const result: PuzzleSolveResponse = await solvePuzzle(
        gameProgressId,
        selectedItems.item1.id,
        selectedItems.item2.id,
        selectedItems.item3.id
      )

      if (result.success && result.puzzleSolved && result.revealedQuestion) {
        setRevealedQuestion(result.revealedQuestion)
        if (onPuzzleSolved) {
          onPuzzleSolved(result.revealedQuestion)
        }
      } else {
        setError(result.error || '解謎失敗，請檢查道具使用順序')
        setStep(1)
        setSelectedItems({ item1: null, item2: null, item3: null })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '解謎失敗')
      setStep(1)
      setSelectedItems({ item1: null, item2: null, item3: null })
    } finally {
      setLoading(false)
    }
  }

  const getItemIcon = (itemType: string) => {
    switch (itemType) {
      case 'questionCard':
        return '📝'
      case 'hintCard':
        return '💡'
      case 'specialItem':
        return '🧪'
      default:
        return '📦'
    }
  }

  return (
    <div className="puzzle-interface">
      <div className="puzzle-interface__header">
        <h2 className="puzzle-interface__title">解謎階段</h2>
        {onClose && (
          <button className="puzzle-interface__close" onClick={onClose}>
            ✕
          </button>
        )}
      </div>

      {revealedQuestion ? (
        <motion.div
          className="puzzle-interface__revealed"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <h3 className="puzzle-interface__revealed-title">題目已顯示</h3>
          <div className="puzzle-interface__question-card">
            <p className="puzzle-interface__question-text">{revealedQuestion}</p>
          </div>
          <div className="puzzle-interface__hint-card">
            <p>請對照提示卡解出密碼</p>
            {selectedItems.item3 && (
              <div className="puzzle-interface__hint-content">
                <p>{selectedItems.item3.content}</p>
              </div>
            )}
          </div>
        </motion.div>
      ) : (
        <>
          <div className="puzzle-interface__steps">
            <div className={`puzzle-interface__step ${step >= 1 ? 'puzzle-interface__step--active' : ''}`}>
              <span className="puzzle-interface__step-number">1</span>
              <span className="puzzle-interface__step-label">選擇題目卡</span>
            </div>
            <div className={`puzzle-interface__step ${step >= 2 ? 'puzzle-interface__step--active' : ''}`}>
              <span className="puzzle-interface__step-number">2</span>
              <span className="puzzle-interface__step-label">使用 NaOH</span>
            </div>
            <div className={`puzzle-interface__step ${step >= 3 ? 'puzzle-interface__step--active' : ''}`}>
              <span className="puzzle-interface__step-number">3</span>
              <span className="puzzle-interface__step-label">選擇提示卡</span>
            </div>
          </div>

          {showNaOHEffect && selectedItems.item1 && (
            <motion.div
              className="puzzle-interface__naoh-effect"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="puzzle-interface__naoh-liquid">💧</div>
              <p>NaOH 液體倒在題目卡上...</p>
            </motion.div>
          )}

          {error && (
            <div className="puzzle-interface__error">
              <p>{error}</p>
            </div>
          )}

          <div className="puzzle-interface__items">
            {items.map((item) => {
              const isSelected =
                selectedItems.item1?.id === item.id ||
                selectedItems.item2?.id === item.id ||
                selectedItems.item3?.id === item.id

              return (
                <motion.button
                  key={item.id}
                  className={`puzzle-interface__item ${
                    isSelected ? 'puzzle-interface__item--selected' : ''
                  }`}
                  onClick={() => {
                    if (step === 1) handleItemSelect(item, 1)
                    else if (step === 2) handleItemSelect(item, 2)
                    else if (step === 3) handleItemSelect(item, 3)
                  }}
                  disabled={loading || isSelected}
                  whileHover={!isSelected ? { scale: 1.05 } : {}}
                  whileTap={!isSelected ? { scale: 0.95 } : {}}
                >
                  <div className="puzzle-interface__item-icon">{getItemIcon(item.itemType)}</div>
                  <p className="puzzle-interface__item-name">{item.itemName}</p>
                  {isSelected && <span className="puzzle-interface__item-check">✓</span>}
                </motion.button>
              )
            })}
          </div>

          {loading && (
            <div className="puzzle-interface__loading">
              <div className="puzzle-interface__spinner" />
              <p>驗證中...</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}

