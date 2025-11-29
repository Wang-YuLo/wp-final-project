import { NextRequest, NextResponse } from 'next/server'
import { signIn } from '@/app/api/auth/[...nextauth]/route'
import { z } from 'zod'

// 登入表單驗證 Schema
const loginSchema = z.object({
  email: z.string().email('請輸入有效的 Email'),
  password: z.string().min(1, '請輸入密碼'),
})

/**
 * POST /api/auth/login
 * 登入使用者（由 NextAuth 處理）
 * 
 * 注意：這個 API 是 NextAuth 登入的包裝
 * 實際的認證邏輯在 NextAuth 的 authorize 函數中處理
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // 驗證輸入
    const validatedData = loginSchema.parse(body)
    const { email, password } = validatedData

    // 使用 NextAuth 的 signIn 函數進行登入
    // NextAuth v5 的 signIn 會回傳結果物件
    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    // 檢查登入結果
    if (result?.error) {
      return NextResponse.json(
        { error: 'Email 或密碼錯誤' },
        { status: 401 }
      )
    }

    // 登入成功
    return NextResponse.json({
      message: '登入成功',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    // 處理 NextAuth 的錯誤
    if (error && typeof error === 'object' && 'message' in error) {
      return NextResponse.json(
        { error: 'Email 或密碼錯誤' },
        { status: 401 }
      )
    }

    console.error('登入錯誤:', error)
    return NextResponse.json(
      { error: '登入失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

