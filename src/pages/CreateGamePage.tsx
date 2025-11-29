import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useAuth } from '../auth/AuthContext'

const createSchema = z.object({
  title: z.string().min(2, { message: '標題至少需要 2 個字元' }),
  tagline: z.string().min(4, { message: '一句吸引人的標語至少 4 個字元' }),
  description: z
    .string()
    .min(10, { message: '簡介請至少描述 10 個字元，讓隊友知道遊戲氛圍' }),
})

type CreateGameFormValues = z.infer<typeof createSchema>

const CreateGamePage = () => {
  const { createGame } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateGameFormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      title: '',
      tagline: '',
      description: '',
    },
  })

  const onSubmit = async (values: CreateGameFormValues) => {
    try {
      setFormError(null)
      await createGame(values)
      reset()
      navigate('/dashboard')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : '建立 Game 失敗')
    }
  }

  return (
    <div className="form-panel">
      <h1 className="form-panel__title">新的謎團即將啟動</h1>
      <p className="form-panel__subtitle">
        填寫初步資訊，稍後再與團隊一起打磨謎題細節。現在我們先留住這個靈感。
      </p>

      <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="form__field">
          <span>Game 標題</span>
          <input type="text" placeholder="午夜鐘聲計畫" {...register('title')} />
          {errors.title && <span className="form__error">{errors.title.message}</span>}
        </label>

        <label className="form__field">
          <span>一句話 Hook</span>
          <input type="text" placeholder="十二點前揭開鐘塔秘密" {...register('tagline')} />
          {errors.tagline && <span className="form__error">{errors.tagline.message}</span>}
        </label>

        <label className="form__field">
          <span>Game 簡介</span>
          <textarea
            rows={4}
            placeholder="描述玩家將面對的情境、氛圍、關鍵線索..."
            {...register('description')}
          />
          {errors.description && (
            <span className="form__error">{errors.description.message}</span>
          )}
        </label>

        {formError && <div className="form__alert">{formError}</div>}

        <button className="form__submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? '資料送出中...' : '建立 Game'}
        </button>
      </form>
    </div>
  )
}

export default CreateGamePage
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useAuth } from '../auth/AuthContext'

const createSchema = z.object({
  title: z.string().min(2, { message: '標題至少需要 2 個字元' }),
  tagline: z.string().min(4, { message: '一句吸引人的標語至少 4 個字元' }),
  description: z
    .string()
    .min(10, { message: '簡介請至少描述 10 個字元，讓隊友知道遊戲氛圍' }),
})

type CreateGameFormValues = z.infer<typeof createSchema>

const CreateGamePage = () => {
  const { createGame } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateGameFormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      title: '',
      tagline: '',
      description: '',
    },
  })

  const onSubmit = async (values: CreateGameFormValues) => {
    try {
      setFormError(null)
      await createGame(values)
      reset()
      navigate('/dashboard')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : '建立 Game 失敗')
    }
  }

  return (
    <div className="form-panel">
      <h1 className="form-panel__title">新的謎團即將啟動</h1>
      <p className="form-panel__subtitle">
        填寫初步資訊，稍後再與團隊一起打磨謎題細節。現在我們先留住這個靈感。
      </p>

      <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="form__field">
          <span>Game 標題</span>
          <input type="text" placeholder="午夜鐘聲計畫" {...register('title')} />
          {errors.title && <span className="form__error">{errors.title.message}</span>}
        </label>

        <label className="form__field">
          <span>一句話 Hook</span>
          <input type="text" placeholder="十二點前揭開鐘塔秘密" {...register('tagline')} />
          {errors.tagline && <span className="form__error">{errors.tagline.message}</span>}
        </label>

        <label className="form__field">
          <span>Game 簡介</span>
          <textarea
            rows={4}
            placeholder="描述玩家將面對的情境、氛圍、關鍵線索..."
            {...register('description')}
          />
          {errors.description && (
            <span className="form__error">{errors.description.message}</span>
          )}
        </label>

        {formError && <div className="form__alert">{formError}</div>}

        <button className="form__submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? '資料送出中...' : '建立 Game'}
        </button>
      </form>
    </div>
  )
}

export default CreateGamePage

