import { zodResolver } from '@hookform/resolvers/zod'
import { FormEvent, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useAuth } from '../auth/AuthContext.tsx'

const loginSchema = z.object({
  email: z.string().email({ message: '請輸入有效的 Email' }),
  password: z.string().min(4, { message: '密碼至少需要 4 碼' }),
})

type LoginFormValues = z.infer<typeof loginSchema>

const LoginPage = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState<string | null>(null)

  const fromRegister = useMemo(() => {
    if (!location.state || typeof location.state !== 'object') return false
    return Boolean((location.state as Record<string, unknown>).fromRegister)
  }, [location.state])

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
      await login(data)
      navigate('/dashboard')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : '登入失敗，請再試一次')
    }
  }

  const onDemoLogin = async (event: FormEvent<HTMLButtonElement>) => {
    event.preventDefault()
    try {
      setFormError(null)
      await login({ email: 'demo@arg.dev', password: 'demo1234' })
      navigate('/dashboard')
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

        <button className="form__ghost-button" onClick={onDemoLogin}>
          使用 Demo 帳號
        </button>
      </form>

      <p className="form-panel__footer">
        還沒有帳號？<Link to="/register">立即註冊</Link>
      </p>
    </div>
  )
}

export default LoginPage
import { zodResolver } from '@hookform/resolvers/zod'
import { FormEvent, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useAuth } from '../auth/AuthContext'

const loginSchema = z.object({
  email: z.string().email({ message: '請輸入有效的 Email' }),
  password: z.string().min(4, { message: '密碼至少需要 4 碼' }),
})

type LoginFormValues = z.infer<typeof loginSchema>

const LoginPage = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState<string | null>(null)

  const fromRegister = useMemo(() => {
    if (!location.state || typeof location.state !== 'object') return false
    return Boolean((location.state as Record<string, unknown>).fromRegister)
  }, [location.state])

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
      await login(data)
      navigate('/dashboard')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : '登入失敗，請再試一次')
    }
  }

  const onDemoLogin = async (event: FormEvent<HTMLButtonElement>) => {
    event.preventDefault()
    try {
      setFormError(null)
      await login({ email: 'demo@arg.dev', password: 'demo1234' })
      navigate('/dashboard')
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

        <button className="form__ghost-button" onClick={onDemoLogin}>
          使用 Demo 帳號
        </button>
      </form>

      <p className="form-panel__footer">
        還沒有帳號？<Link to="/register">立即註冊</Link>
      </p>
    </div>
  )
}

export default LoginPage
import { zodResolver } from '@hookform/resolvers/zod'
import { FormEvent, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useAuth } from '../auth/AuthContext'

const loginSchema = z.object({
  email: z.string().email({ message: '請輸入有效的 Email' }),
  password: z.string().min(4, { message: '密碼至少需要 4 碼' }),
})

type LoginFormValues = z.infer<typeof loginSchema>

const LoginPage = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState<string | null>(null)

  const fromRegister = useMemo(() => {
    if (!location.state || typeof location.state !== 'object') return false
    return Boolean((location.state as Record<string, unknown>).fromRegister)
  }, [location.state])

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
      await login(data)
      navigate('/dashboard')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : '登入失敗，請再試一次')
    }
  }

  const onDemoLogin = async (event: FormEvent<HTMLButtonElement>) => {
    event.preventDefault()
    try {
      setFormError(null)
      await login({ email: 'demo@arg.dev', password: 'demo1234' })
      navigate('/dashboard')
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

        <button className="form__ghost-button" onClick={onDemoLogin}>
          使用 Demo 帳號
        </button>
      </form>

      <p className="form-panel__footer">
        還沒有帳號？<Link to="/register">立即註冊</Link>
      </p>
    </div>
  )
}

export default LoginPage

