import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import * as bcrypt from 'bcryptjs'
import { z } from 'zod'
import { signIn } from '@/app/api/auth/[...nextauth]/route'

// 快速註冊表單驗證 Schema（密碼規則與登入頁面一致）
const quickRegisterSchema = z.object({
  email: z.string().email('請輸入有效的 Email'),
  password: z.string().min(4, '密碼至少需要 4 碼'),
  name: z.string().min(2, '稱號至少需要 2 個字元'),
})

/**
 * POST /api/auth/quick-register
 * 快速註冊（從登入頁面觸發）
 * 使用已輸入的 email 和 password，只需要 name
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // 驗證輸入
    const validatedData = quickRegisterSchema.parse(body)
    const { email, password, name } = validatedData

    // 檢查 Email 是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: '此 Email 已被使用' },
        { status: 400 }
      )
    }

    // 加密密碼
    const hashedPassword = await bcrypt.hash(password, 10)

    // 建立使用者
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name.trim(),
      },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
    })

    // 自動登入
    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      return NextResponse.json(
        { error: '註冊成功，但自動登入失敗，請手動登入' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        message: '註冊成功',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: '輸入資料驗證失敗', details: error.issues },
        { status: 400 }
      )
    }

    console.error('快速註冊錯誤:', error)
    return NextResponse.json(
      { error: '註冊失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

