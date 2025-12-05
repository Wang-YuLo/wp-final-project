'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { verifyFinalPassword } from '@/lib/game-api'

interface LockerVerificationProps {
  gameProgressId: string
  onSuccess?: (endingMessage: string) => void
  onFailure?: () => void
}

export default function LockerVerification({
  gameProgressId,
  onSuccess,
  onFailure,
}: LockerVerificationProps) {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)

  const handleVerify = async () => {
    if (!password.trim()) {
      setError('請輸入密碼')
      return
    }

    setLoading(true)
    setError(null)
    setIsVerifying(true)

    try {
      const response = await verifyFinalPassword(gameProgressId, password)

      if (response.success && response.correct) {
        setTimeout(() => {
          setIsVerifying(false)
          onSuccess?.(response.endingMessage || '')
        }, 1500)
      } else {
        setIsVerifying(false)
        setError(response.error || '密碼錯誤，請再試一次')
        onFailure?.()
      }
    } catch (err) {
      setIsVerifying(false)
      setError(err instanceof Error ? err.message : '驗證密碼失敗')
      onFailure?.()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="locker-verification">
      <div className="locker-verification__container">
        <motion.div
          className="locker-verification__locker"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="locker-verification__locker-icon">🔒</div>
          <h2>置物櫃</h2>
        </motion.div>

        <motion.div
          className="locker-verification__input-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <label htmlFor="locker-password">輸入密碼：</label>
          <input
            id="locker-password"
            type="text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleVerify()
              }
            }}
            placeholder="輸入密碼"
            className="form__input"
            disabled={loading}
          />
          <motion.button
            className="form__submit"
            onClick={handleVerify}
            disabled={loading || !password.trim()}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {loading ? (isVerifying ? '驗證中...' : '處理中...') : '驗證'}
          </motion.button>
        </motion.div>

        <AnimatePresence>
          {isVerifying && (
            <motion.div
              className="locker-verification__verifying"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <div className="locker-verification__spinner">⏳</div>
              <p>驗證中...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <motion.div
            className="locker-verification__error"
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

