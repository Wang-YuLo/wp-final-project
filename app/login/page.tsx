'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState, Suspense, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { z } from 'zod'
import { signIn, useSession } from 'next-auth/react'

const loginSchema = z.object({
  email: z.string().email({ message: '請輸入有效的 Email' }),
  password: z.string().min(1, { message: '請輸入密碼' }),
})

type LoginFormValues = z.infer<typeof loginSchema>

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, status, update } = useSession()
  const fromRegister = searchParams.get('fromRegister') === 'true'
  const oauthError = searchParams.get('error')
  const [formError, setFormError] = useState<string | null>(null)

  // 如果已經登入，導向 dashboard
  useEffect(() => {
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/page.tsx:27',message:'Session status check',data:{status,hasSession:!!session,hasUser:!!session?.user,userId:session?.user?.id},timestamp:Date.now(),sessionId:'debug-session',runId:'login-flow',hypothesisId:'E'})}).catch(()=>{});
    }
    // #endregion
    if (status === 'authenticated' && session?.user) {
      const callbackUrl = searchParams.get('callbackUrl') || '/dashboard'
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/page.tsx:30',message:'Redirecting authenticated user',data:{callbackUrl,userId:session.user.id},timestamp:Date.now(),sessionId:'debug-session',runId:'login-flow',hypothesisId:'E'})}).catch(()=>{});
      }
      // #endregion
      router.push(callbackUrl)
    }
  }, [status, session, router, searchParams])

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

  // 所有 hooks 必須在 early return 之前調用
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

  // 如果正在載入 session，顯示載入畫面
  if (status === 'loading') {
    return (
      <div className="form-panel">
        <div className="route-loader">
          <div className="route-loader__orb" />
          <p>檢查登入狀態...</p>
        </div>
      </div>
    )
  }

  // 如果已經登入，顯示載入畫面（正在導向）
  if (status === 'authenticated' && session?.user) {
    return (
      <div className="form-panel">
        <div className="route-loader">
          <div className="route-loader__orb" />
          <p>登入成功，正在導向...</p>
        </div>
      </div>
    )
  }

  const onSubmit = async (data: LoginFormValues) => {
    try {
      setFormError(null)
      
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/page.tsx:50',message:'Login form submitted',data:{email:data.email,hasPassword:!!data.password},timestamp:Date.now(),sessionId:'debug-session',runId:'login-flow',hypothesisId:'A'})}).catch(()=>{});
      }
      // #endregion

      // 先檢查帳號是否存在並驗證密碼（使用自訂 API）
      const checkResponse = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
        }),
      })

      const checkResult = await checkResponse.json()

      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/page.tsx:65',message:'Login check response',data:{ok:checkResponse.ok,error:checkResult.error,status:checkResponse.status},timestamp:Date.now(),sessionId:'debug-session',runId:'login-flow',hypothesisId:'A'})}).catch(()=>{});
      }
      // #endregion

      if (!checkResponse.ok) {
        // 處理錯誤
        if (checkResult.error === 'USER_NOT_FOUND') {
          setFormError(checkResult.message || '此 Email 尚未註冊，請先註冊帳號')
        } else if (checkResult.error === 'INVALID_PASSWORD') {
          setFormError(checkResult.message || '密碼錯誤')
        } else if (checkResult.error === 'OAUTH_USER') {
          setFormError(checkResult.message || '此帳號使用第三方登入，請使用 Google 或 GitHub 登入')
        } else {
          setFormError(checkResult.message || '登入失敗，請再試一次')
        }
        return
      }

      // 帳號和密碼驗證通過，使用 NextAuth 的 signIn 建立 session
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/page.tsx:80',message:'Calling NextAuth signIn',data:{email:data.email},timestamp:Date.now(),sessionId:'debug-session',runId:'login-flow',hypothesisId:'A'})}).catch(()=>{});
      }
      // #endregion

      const signInResult = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      })

      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/page.tsx:87',message:'NextAuth signIn result',data:{hasError:!!signInResult?.error,error:signInResult?.error,ok:signInResult?.ok,status:signInResult?.status},timestamp:Date.now(),sessionId:'debug-session',runId:'login-flow',hypothesisId:'A'})}).catch(()=>{});
      }
      // #endregion

      if (signInResult?.error) {
        // 如果 signIn 失敗，可能是 session 建立問題，但我們已經驗證過密碼了
        // 嘗試重新整理頁面來觸發 session 更新
        setFormError('登入驗證成功，但 session 建立失敗，請重新整理頁面')
        setTimeout(() => {
          router.refresh()
        }, 1000)
        return
      }

      // 登入成功，強制更新 session 然後導向
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/page.tsx:95',message:'Login successful, updating session',data:{email:data.email},timestamp:Date.now(),sessionId:'debug-session',runId:'login-flow',hypothesisId:'A'})}).catch(()=>{});
      }
      // #endregion

      // 強制更新 session（確保 session 狀態是最新的）
      await update()
      
      const callbackUrl = searchParams.get('callbackUrl') || '/dashboard'
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/page.tsx:157',message:'Redirecting after login',data:{callbackUrl,currentPath:window.location.pathname},timestamp:Date.now(),sessionId:'debug-session',runId:'login-flow',hypothesisId:'B'})}).catch(()=>{});
      }
      // #endregion
      
      // 使用 window.location.href 強制完整頁面重新載入，確保 session 正確載入
      window.location.href = callbackUrl
    } catch (error) {
      // #region agent log
      if (process.env.NODE_ENV === 'development') {
        fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/page.tsx:100',message:'Login error',data:{error:error instanceof Error?error.message:String(error)},timestamp:Date.now(),sessionId:'debug-session',runId:'login-flow',hypothesisId:'A'})}).catch(()=>{});
      }
      // #endregion
      setFormError(error instanceof Error ? error.message : '登入失敗，請再試一次')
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
        <h1 className="form-panel__title">歡迎回到謎團工作室</h1>
        <p className="form-panel__subtitle">登入後開始打造你的實境解謎冒險</p>
      </div>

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
          {isSubmitting ? '登入中...' : '登入'}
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

      <p className="form-panel__footer">
        還沒有帳號？<Link href="/register">立即註冊</Link>
      </p>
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

