'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { solvePuzzle, verifyFinalPassword, type Item } from '@/lib/game-api'

interface PuzzleInterfaceProps {
  gameProgressId: string
  items: Item[]
  onPuzzleSolved?: () => void
  onPasswordVerified?: (endingMessage: string) => void
}

type PuzzleStep = 'select' | 'use_naoh' | 'reveal' | 'solve' | 'verify'

export default function PuzzleInterface({
  gameProgressId,
  items,
  onPuzzleSolved,
  onPasswordVerified,
}: PuzzleInterfaceProps) {
  const [step, setStep] = useState<PuzzleStep>('select')
  const [selectedItems, setSelectedItems] = useState<{
    questionCard: Item | null
    naoh: Item | null
    hintCard: Item | null
  }>({
    questionCard: null,
    naoh: null,
    hintCard: null,
  })
  const [revealedQuestion, setRevealedQuestion] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showNaohAnimation, setShowNaohAnimation] = useState(false)

  // 取得對應類型的道具
  const questionCard = items.find((item) => item.itemType === 'questionCard')
  const naoh = items.find((item) => item.itemType === 'specialItem')
  const hintCard = items.find((item) => item.itemType === 'hintCard')

  // 選擇題目卡
  const handleSelectQuestionCard = () => {
    if (questionCard) {
      setSelectedItems((prev) => ({ ...prev, questionCard }))
      setStep('use_naoh')
    }
  }

  // 使用 NaOH
  const handleUseNaoh = async () => {
    if (!naoh || !selectedItems.questionCard) return

    setShowNaohAnimation(true)
    setLoading(true)
    setError(null)

    try {
      const response = await solvePuzzle(
        gameProgressId,
        selectedItems.questionCard.id,
        naoh.id,
        hintCard?.id || ''
      )

      if (response.success && response.puzzleSolved) {
        setSelectedItems((prev) => ({ ...prev, naoh }))
        setRevealedQuestion(response.revealedQuestion || selectedItems.questionCard.content)
        setTimeout(() => {
          setShowNaohAnimation(false)
          setStep('reveal')
        }, 2000)
      } else {
        setError(response.error || '解謎失敗')
        setShowNaohAnimation(false)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '解謎失敗')
      setShowNaohAnimation(false)
    } finally {
      setLoading(false)
    }
  }

  // 選擇提示卡
  const handleSelectHintCard = () => {
    if (hintCard) {
      setSelectedItems((prev) => ({ ...prev, hintCard }))
      setStep('solve')
    }
  }

  // 驗證密碼
  const handleVerifyPassword = async () => {
    if (!password.trim()) {
      setError('請輸入密碼')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await verifyFinalPassword(gameProgressId, password)

      if (response.success && response.correct) {
        onPasswordVerified?.(response.endingMessage || '')
      } else {
        setError(response.error || '密碼錯誤，請再試一次')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '驗證密碼失敗')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="puzzle-interface">
      <div className="puzzle-interface__header">
        <h2>解謎階段</h2>
        <p>使用道具來解開謎題</p>
      </div>

      <div className="puzzle-interface__container">
        {/* 步驟 1: 選擇題目卡 */}
        {step === 'select' && (
          <motion.div
            className="puzzle-interface__step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3>步驟 1: 選擇題目卡</h3>
            {questionCard && (
              <motion.button
                className="puzzle-interface__item-button"
                onClick={handleSelectQuestionCard}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="puzzle-interface__item-icon">📝</div>
                <div>{questionCard.itemName}</div>
              </motion.button>
            )}
          </motion.div>
        )}

        {/* 步驟 2: 使用 NaOH */}
        {step === 'use_naoh' && (
          <motion.div
            className="puzzle-interface__step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3>步驟 2: 使用 NaOH 液體</h3>
            {selectedItems.questionCard && (
              <div className="puzzle-interface__question-card">
                <div className="puzzle-interface__card-content">
                  {selectedItems.questionCard.content}
                </div>
              </div>
            )}
            {naoh && (
              <motion.button
                className="puzzle-interface__item-button"
                onClick={handleUseNaoh}
                disabled={loading}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="puzzle-interface__item-icon">🧪</div>
                <div>{naoh.itemName}</div>
              </motion.button>
            )}

            <AnimatePresence>
              {showNaohAnimation && (
                <motion.div
                  className="puzzle-interface__naoh-animation"
                  initial={{ opacity: 0, y: -50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 50 }}
                >
                  <div className="puzzle-interface__naoh-drop">💧</div>
                  <p>NaOH 液體正在作用...</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* 步驟 3: 顯示隱形字 */}
        {step === 'reveal' && (
          <motion.div
            className="puzzle-interface__step"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <h3>題目已顯現！</h3>
            {revealedQuestion && (
              <motion.div
                className="puzzle-interface__revealed-question"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className="puzzle-interface__question-text">{revealedQuestion}</div>
              </motion.div>
            )}
            <motion.button
              className="form__submit"
              onClick={handleSelectHintCard}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
            >
              查看提示卡
            </motion.button>
          </motion.div>
        )}

        {/* 步驟 4: 對照提示卡並輸入密碼 */}
        {step === 'solve' && (
          <motion.div
            className="puzzle-interface__step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3>步驟 3: 對照提示卡並解出密碼</h3>
            {revealedQuestion && (
              <div className="puzzle-interface__revealed-question">
                <h4>題目：</h4>
                <div className="puzzle-interface__question-text">{revealedQuestion}</div>
              </div>
            )}
            {hintCard && (
              <div className="puzzle-interface__hint-card">
                <h4>提示卡：</h4>
                <div className="puzzle-interface__hint-content">{hintCard.content}</div>
              </div>
            )}
            <div className="puzzle-interface__password-input">
              <label htmlFor="password">輸入解出的密碼：</label>
              <input
                id="password"
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="輸入密碼"
                className="form__input"
              />
              <motion.button
                className="form__submit"
                onClick={handleVerifyPassword}
                disabled={loading || !password.trim()}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {loading ? '驗證中...' : '驗證密碼'}
              </motion.button>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div
            className="puzzle-interface__error"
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

