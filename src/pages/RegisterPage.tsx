import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useAuth } from '../auth/AuthContext'

const registerSchema = z
  .object({
    name: z.string().min(2, { message: '名稱至少需要 2 個字元' }),
    email: z.string().email({ message: '請輸入有效的 Email' }),
    password: z.string().min(4, { message: '密碼至少需要 4 碼' }),
    confirmPassword: z.string().min(4, { message: '請重新輸入密碼' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: '兩次密碼不一致',
    path: ['confirmPassword'],
  })

type RegisterFormValues = z.infer<typeof registerSchema>

const RegisterPage = () => {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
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
      await registerUser({
        name: data.name.trim(),
        email: data.email.trim(),
        password: data.password,
      })
      navigate('/login', { state: { fromRegister: true } })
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
          <input type="password" placeholder="至少 4 碼" {...register('password')} />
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
        已經是謎團成員？<Link to="/login">直接登入</Link>
      </p>
    </div>
  )
}

export default RegisterPage
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useAuth } from '../auth/AuthContext'

const registerSchema = z
  .object({
    name: z.string().min(2, { message: '名稱至少需要 2 個字元' }),
    email: z.string().email({ message: '請輸入有效的 Email' }),
    password: z.string().min(4, { message: '密碼至少需要 4 碼' }),
    confirmPassword: z.string().min(4, { message: '請重新輸入密碼' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: '兩次密碼不一致',
    path: ['confirmPassword'],
  })

type RegisterFormValues = z.infer<typeof registerSchema>

const RegisterPage = () => {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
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
      await registerUser({
        name: data.name.trim(),
        email: data.email.trim(),
        password: data.password,
      })
      navigate('/login', { state: { fromRegister: true } })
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
          <input type="password" placeholder="至少 4 碼" {...register('password')} />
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
        已經是謎團成員？<Link to="/login">直接登入</Link>
      </p>
    </div>
  )
}

export default RegisterPage

