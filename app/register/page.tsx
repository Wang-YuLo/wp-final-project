'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { z } from 'zod'

const registerSchema = z
  .object({
    name: z.string().min(2, { message: '名稱至少需要 2 個字元' }),
    email: z.string().email({ message: '請輸入有效的 Email' }),
    password: z
      .string()
      .min(6, { message: '密碼至少需要 6 個字元' })
      .regex(/[A-Za-z]/, { message: '密碼必須包含至少一個英文字母' })
      .regex(/[0-9]/, { message: '密碼必須包含至少一個數字' }),
    confirmPassword: z.string().min(1, { message: '請重新輸入密碼' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: '兩次密碼不一致',
    path: ['confirmPassword'],
  })

type RegisterFormValues = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const router = useRouter()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (data: RegisterFormValues) => {
    try {
      setFormError(null)
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name.trim(),
          email: data.email.trim(),
          password: data.password,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        // 如果有詳細的驗證錯誤訊息，優先顯示第一個
        if (result.details && Array.isArray(result.details) && result.details.length > 0) {
          setFormError(result.details[0].message || result.error || '輸入資料驗證失敗')
        } else {
          setFormError(result.error || '註冊失敗，請再試一次')
        }
        return
      }

      router.push('/login?fromRegister=true')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : '註冊失敗，請再試一次')
    }
  }

  return (
    <div className="form-panel">
      <h1 className="form-panel__title">註冊你的謎團身份</h1>
      <p className="form-panel__subtitle">建立帳號，成為最了解玩家心理的策謀家。</p>

      <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="form__field">
          <span>稱號</span>
          <input type="text" placeholder="闇夜導演" {...register('name')} />
          {errors.name && <span className="form__error">{errors.name.message}</span>}
        </label>

        <label className="form__field">
          <span>Email</span>
          <input type="email" placeholder="you@example.com" {...register('email')} />
          {errors.email && <span className="form__error">{errors.email.message}</span>}
        </label>

        <label className="form__field">
          <span>密碼</span>
          <input type="password" placeholder="至少 6 碼，需包含英文字母和數字" {...register('password')} />
          {errors.password && <span className="form__error">{errors.password.message}</span>}
        </label>

        <label className="form__field">
          <span>確認密碼</span>
          <input type="password" placeholder="再輸入一次密碼" {...register('confirmPassword')} />
          {errors.confirmPassword && (
            <span className="form__error">{errors.confirmPassword.message}</span>
          )}
        </label>

        {formError && <div className="form__alert">{formError}</div>}

        <button className="form__submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? '建立身份中...' : '註冊'}
        </button>
      </form>

      <p className="form-panel__footer">
        已經是謎團成員？<Link href="/login">直接登入</Link>
      </p>
    </div>
  )
}

