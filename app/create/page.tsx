'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { z } from 'zod'

const createSchema = z.object({
  recipientName: z.string().min(1, { message: '受贈者名字為必填' }),
  openingStory: z.string().optional(),
  endingMessage: z.string().min(1, { message: '結語訊息為必填' }),
  finalPassword: z.string().min(4, { message: '最終密碼至少需要 4 個字元' }),
  sceneImageUrl: z.string().url().optional().or(z.literal('')),
})

type CreateGameFormValues = z.infer<typeof createSchema>

export default function CreateGamePage() {
  const router = useRouter()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateGameFormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      recipientName: '',
      openingStory: '',
      endingMessage: '',
      finalPassword: '',
      sceneImageUrl: '',
    },
  })

  const onSubmit = async (values: CreateGameFormValues) => {
    try {
      setFormError(null)
      const response = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientName: values.recipientName,
          openingStory: values.openingStory || undefined,
          endingMessage: values.endingMessage,
          finalPassword: values.finalPassword,
          sceneImageUrl: values.sceneImageUrl || undefined,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        setFormError(result.error || '建立 Game 失敗')
        return
      }

      reset()
      router.push('/dashboard')
      router.refresh()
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
          <span>受贈者名字</span>
          <input type="text" placeholder="親愛的朋友" {...register('recipientName')} />
          {errors.recipientName && (
            <span className="form__error">{errors.recipientName.message}</span>
          )}
        </label>

        <label className="form__field">
          <span>開場故事（選填）</span>
          <textarea
            rows={4}
            placeholder="描述包裹內容、信件內容..."
            {...register('openingStory')}
          />
          {errors.openingStory && (
            <span className="form__error">{errors.openingStory.message}</span>
          )}
        </label>

        <label className="form__field">
          <span>結語訊息</span>
          <textarea
            rows={3}
            placeholder="遊戲結束時的祝福或訊息..."
            {...register('endingMessage')}
          />
          {errors.endingMessage && (
            <span className="form__error">{errors.endingMessage.message}</span>
          )}
        </label>

        <label className="form__field">
          <span>最終密碼</span>
          <input type="text" placeholder="至少 4 個字元" {...register('finalPassword')} />
          {errors.finalPassword && (
            <span className="form__error">{errors.finalPassword.message}</span>
          )}
        </label>

        <label className="form__field">
          <span>場景圖片 URL（選填）</span>
          <input type="url" placeholder="https://..." {...register('sceneImageUrl')} />
          {errors.sceneImageUrl && (
            <span className="form__error">{errors.sceneImageUrl.message}</span>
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

