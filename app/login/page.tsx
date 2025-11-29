'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState, Suspense } from 'react'
import type { FormEvent } from 'react'
import { useForm } from 'react-hook-form'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { z } from 'zod'
import { signIn } from 'next-auth/react'

const loginSchema = z.object({
  email: z.string().email({ message: '請輸入有效的 Email' }),
  password: z.string().min(4, { message: '密碼至少需要 4 碼' }),
})

type LoginFormValues = z.infer<typeof loginSchema>

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const fromRegister = searchParams.get('fromRegister') === 'true'
  const [formError, setFormError] = useState<string | null>(null)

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

  const onSubmit = async (data: LoginFormValues) => {
    try {
      setFormError(null)
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      })

      if (result?.error) {
        setFormError('Email 或密碼錯誤')
        return
      }

      router.push('/dashboard')
      router.refresh()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : '登入失敗，請再試一次')
    }
  }

  const onDemoLogin = async (event: FormEvent<HTMLButtonElement>) => {
    event.preventDefault()
    try {
      setFormError(null)
      const result = await signIn('credentials', {
        email: 'test@example.com',
        password: 'test1234',
        redirect: false,
      })

      if (result?.error) {
        setFormError('Demo 帳號尚未建立，請先註冊。')
        return
      }

      router.push('/dashboard')
      router.refresh()
    } catch {
      setFormError('Demo 帳號尚未建立，請先註冊。')
    }
  }

  return (
    <div className="form-panel">
      <h1 className="form-panel__title">歡迎回到謎團工作室</h1>
      <p className="form-panel__subtitle">登入後開始打造你的實境解謎冒險。</p>

      <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="form__field">
          <span>Email</span>
          <input type="email" placeholder="you@example.com" {...register('email')} />
          {errors.email && <span className="form__error">{errors.email.message}</span>}
        </label>

        <label className="form__field">
          <span>密碼</span>
          <input type="password" placeholder="至少 4 碼" {...register('password')} />
          {errors.password && <span className="form__error">{errors.password.message}</span>}
        </label>

        {formError && <div className="form__alert">{formError}</div>}
        {!formError && fromRegister && (
          <div className="form__alert form__alert--success">註冊成功，請使用新身份登入。</div>
        )}

        <button className="form__submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? '登入中...' : '登入'}
        </button>

        <button className="form__ghost-button" onClick={onDemoLogin} type="button">
          使用 Demo 帳號
        </button>
      </form>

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

