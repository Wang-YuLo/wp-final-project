'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { FinalVerifyResponse } from '@/lib/game-api'
import { verifyFinalPassword } from '@/lib/game-api'

interface LockerVerificationProps {
  gameProgressId: string
  onSuccess?: (endingMessage: string) => void
  onClose?: () => void
}

export default function LockerVerification({
  gameProgressId,
  onSuccess,
  onClose,
}: LockerVerificationProps) {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password.trim() || loading) return

    setLoading(true)
    setError(null)
    setIsVerifying(true)

    try {
      const result: FinalVerifyResponse = await verifyFinalPassword(
        gameProgressId,
        password
      )

      if (result.success && result.correct && result.endingMessage) {
        setIsSuccess(true)
        setTimeout(() => {
          if (onSuccess) {
            onSuccess(result.endingMessage!)
          }
        }, 2000)
      } else {
        setError(result.error || '密碼錯誤，請再試一次')
        setIsVerifying(false)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '驗證失敗')
      setIsVerifying(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="locker-verification">
      <div className="locker-verification__header">
        <h2 className="locker-verification__title">置物櫃密碼驗證</h2>
        {onClose && (
          <button className="locker-verification__close" onClick={onClose}>
            ✕
          </button>
        )}
      </div>

      <motion.div
        className="locker-verification__locker"
        animate={isVerifying ? { x: [0, -5, 5, -5, 5, 0] } : {}}
        transition={{ duration: 0.5 }}
      >
        <div className="locker-verification__locker-icon">🔒</div>
        {isSuccess && (
          <motion.div
            className="locker-verification__locker-open"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="locker-verification__locker-icon-open">🔓</div>
            <p className="locker-verification__success-message">置物櫃已開啟！</p>
          </motion.div>
        )}
      </motion.div>

      {!isSuccess && (
        <form className="locker-verification__form" onSubmit={handleSubmit}>
          <div className="locker-verification__input-group">
            <label className="locker-verification__label">輸入密碼</label>
            <input
              type="text"
              className="locker-verification__input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="請輸入解出的密碼"
              disabled={loading}
              autoFocus
            />
          </div>

          {error && (
            <motion.div
              className="locker-verification__error"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p>{error}</p>
            </motion.div>
          )}

          <motion.button
            type="submit"
            className="locker-verification__submit"
            disabled={loading || !password.trim()}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {loading ? '驗證中...' : '確認'}
          </motion.button>
        </form>
      )}

      {isVerifying && !isSuccess && (
        <div className="locker-verification__verifying">
          <div className="locker-verification__spinner" />
          <p>驗證中...</p>
        </div>
      )}
    </div>
  )
}

