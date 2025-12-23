'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState, Suspense, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { z } from 'zod'
import { signIn } from 'next-auth/react'

const loginSchema = z.object({
  email: z.string().email({ message: '請輸入有效的 Email' }),
  password: z.string().min(4, { message: '密碼至少需要 4 碼' }),
})

const registerNameSchema = z.object({
  name: z.string().min(2, { message: '稱號至少需要 2 個字元' }),
})

type LoginFormValues = z.infer<typeof loginSchema>
type RegisterNameFormValues = z.infer<typeof registerNameSchema>

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const fromRegister = searchParams.get('fromRegister') === 'true'
  const oauthError = searchParams.get('error')
  const [formError, setFormError] = useState<string | null>(null)
  const [showRegisterName, setShowRegisterName] = useState(false)
  const [pendingEmail, setPendingEmail] = useState<string>('')
  const [pendingPassword, setPendingPassword] = useState<string>('')

  // 檢查是否有 OAuth 錯誤
  useEffect(() => {
    if (oauthError) {
      if (oauthError === 'OAuthSignIn' || oauthError === 'OAuthCallback') {
        setFormError('Google 登入失敗，請檢查設定或稍後再試')
      } else if (oauthError === 'Configuration') {
        setFormError('Google OAuth 設定錯誤，請檢查環境變數')
      } else if (oauthError === 'AccessDenied') {
        setFormError('已取消 Google 登入授權')
      }
    }
  }, [oauthError])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const {
    register: registerName,
    handleSubmit: handleSubmitName,
    formState: { errors: nameErrors, isSubmitting: isRegistering },
  } = useForm<RegisterNameFormValues>({
    resolver: zodResolver(registerNameSchema),
    defaultValues: {
      name: '',
    },
  })

  const onSubmit = async (data: LoginFormValues) => {
    try {
      setFormError(null)
      
      // 使用自訂 API 來檢查帳號是否存在
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        // 登入成功
        router.push('/dashboard')
        router.refresh()
        return
      }

      // 處理錯誤
      if (result.error === 'USER_NOT_FOUND') {
        // 帳號不存在，顯示註冊稱號表單
        setPendingEmail(data.email)
        setPendingPassword(data.password)
        setShowRegisterName(true)
        setFormError(null)
      } else if (result.error === 'INVALID_PASSWORD') {
        setFormError('密碼錯誤')
      } else if (result.error === 'OAUTH_USER') {
        setFormError(result.message || '此帳號使用第三方登入，請使用 Google 或 GitHub 登入')
      } else {
        setFormError(result.message || '登入失敗，請再試一次')
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : '登入失敗，請再試一次')
    }
  }

  const onRegisterNameSubmit = async (data: RegisterNameFormValues) => {
    try {
      setFormError(null)
      
      const response = await fetch('/api/auth/quick-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: pendingEmail,
          password: pendingPassword,
          name: data.name.trim(),
        }),
      })

      const result = await response.json()

      if (response.ok) {
        // 註冊成功並自動登入
        router.push('/dashboard')
        router.refresh()
      } else {
        setFormError(result.error || '註冊失敗，請再試一次')
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : '註冊失敗，請再試一次')
    }
  }

  const handleGoogleSignIn = async () => {
    try {
      setFormError(null)
      await signIn('google', { callbackUrl: '/dashboard' })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Google 登入失敗，請再試一次')
    }
  }

  const handleGitHubSignIn = async () => {
    try {
      setFormError(null)
      await signIn('github', { callbackUrl: '/dashboard' })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'GitHub 登入失敗，請再試一次')
    }
  }

  return (
    <div className="form-panel">
      <div className="form-panel__header">
        <h1 className="form-panel__title">
          {showRegisterName ? '完成註冊' : '歡迎回到謎團工作室'}
        </h1>
        <p className="form-panel__subtitle">
          {showRegisterName
            ? '請輸入你的稱號，完成註冊流程'
            : '登入後開始打造你的實境解謎冒險'}
        </p>
      </div>

      {!showRegisterName ? (
        <>
          {/* Email/密碼登入表單 */}
          <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            {formError && <div className="form__alert">{formError}</div>}
            {!formError && fromRegister && (
              <div className="form__alert form__alert--success">註冊成功，請使用新身份登入。</div>
            )}

            <label className="form__field">
              <span>Email</span>
              <input type="email" placeholder="you@example.com" {...register('email')} />
              {errors.email && <span className="form__error">{errors.email.message}</span>}
            </label>

            <label className="form__field">
              <span>密碼</span>
              <input type="password" placeholder="請輸入密碼" {...register('password')} />
              {errors.password && <span className="form__error">{errors.password.message}</span>}
            </label>

            <button className="form__submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? '登入中...' : '登入 / 註冊'}
            </button>
          </form>

          <div className="form__divider">
            <span>或使用第三方登入</span>
          </div>

          {/* OAuth 登入區塊 */}
          <div className="form-oauth">
            <button
              className="form-oauth__button form-oauth__button--google"
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
            >
              <svg
                className="form-oauth__icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              <span>使用 Google 登入</span>
            </button>

            <button
              className="form-oauth__button form-oauth__button--github"
              type="button"
              onClick={handleGitHubSignIn}
              disabled={isSubmitting}
            >
              <svg
                className="form-oauth__icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z"
                />
              </svg>
              <span>使用 GitHub 登入</span>
            </button>
          </div>
        </>
      ) : (
        <>
          {/* 註冊稱號表單 */}
          <form className="form" onSubmit={handleSubmitName(onRegisterNameSubmit)} noValidate>
            {formError && <div className="form__alert">{formError}</div>}

            <div className="form__info">
              <p>Email: <strong>{pendingEmail}</strong></p>
              <button
                type="button"
                className="form__link"
                onClick={() => {
                  setShowRegisterName(false)
                  setFormError(null)
                }}
              >
                返回登入
              </button>
            </div>

            <label className="form__field">
              <span>稱號</span>
              <input type="text" placeholder="闇夜導演" {...registerName('name')} />
              {nameErrors.name && <span className="form__error">{nameErrors.name.message}</span>}
            </label>

            <button className="form__submit" type="submit" disabled={isRegistering}>
              {isRegistering ? '註冊中...' : '完成註冊'}
            </button>
          </form>
        </>
      )}
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="form-panel">
        <div className="route-loader">
          <div className="route-loader__orb" />
          <p>載入中...</p>
        </div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}

