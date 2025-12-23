import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import * as bcrypt from 'bcryptjs'
import { z } from 'zod'

// 註冊表單驗證 Schema
const registerSchema = z.object({
  email: z.string().email('請輸入有效的 Email'),
  password: z
    .string()
    .min(6, '密碼至少需要 6 個字元')
    .regex(/[A-Za-z]/, '密碼必須包含至少一個英文字母')
    .regex(/[0-9]/, '密碼必須包含至少一個數字'),
  name: z.string().optional(),
})

export async function POST(request: NextRequest) {
  // #region agent log
  if (process.env.NODE_ENV === 'development') {
    fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'register/route.ts:17',message:'Register API called',data:{timestamp:Date.now()},timestamp:Date.now(),sessionId:'debug-session',runId:'register-test',hypothesisId:'A'})}).catch(()=>{});
  }
  // #endregion
  try {
    const body = await request.json()
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'register/route.ts:20',message:'Request body received',data:{hasEmail:!!body.email,hasPassword:!!body.password,hasName:!!body.name},timestamp:Date.now(),sessionId:'debug-session',runId:'register-test',hypothesisId:'A'})}).catch(()=>{});
    }
    // #endregion
    
    // 驗證輸入
    const validatedData = registerSchema.parse(body)
    const { email, password, name } = validatedData
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'register/route.ts:24',message:'Data validated',data:{email,hasName:!!name,passwordLength:password.length},timestamp:Date.now(),sessionId:'debug-session',runId:'register-test',hypothesisId:'A'})}).catch(()=>{});
    }
    // #endregion

    // 檢查 Email 是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'register/route.ts:28',message:'User existence check',data:{email,userExists:!!existingUser},timestamp:Date.now(),sessionId:'debug-session',runId:'register-test',hypothesisId:'A'})}).catch(()=>{});
    }
    // #endregion

    if (existingUser) {
      return NextResponse.json(
        { error: '此 Email 已被使用' },
        { status: 400 }
      )
    }

    // 加密密碼
    const hashedPassword = await bcrypt.hash(password, 10)
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'register/route.ts:40',message:'Password hashed',data:{hashedPasswordLength:hashedPassword.length},timestamp:Date.now(),sessionId:'debug-session',runId:'register-test',hypothesisId:'A'})}).catch(()=>{});
    }
    // #endregion

    // 建立使用者
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
    })
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'register/route.ts:53',message:'User created in database',data:{userId:user.id,email:user.email,name:user.name,createdAt:user.createdAt.toISOString()},timestamp:Date.now(),sessionId:'debug-session',runId:'register-test',hypothesisId:'A'})}).catch(()=>{});
    }
    // #endregion

    return NextResponse.json(
      {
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

    console.error('註冊錯誤:', error)
    return NextResponse.json(
      { error: '註冊失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

