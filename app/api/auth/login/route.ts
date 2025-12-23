import { NextRequest, NextResponse } from 'next/server'
import { signIn } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import * as bcrypt from 'bcryptjs'
import { z } from 'zod'

// ?�入表單驗�? Schema
const loginSchema = z.object({
  email: z.string().email('請輸?��??��? Email'),
  password: z.string().min(1, '請輸?��?�?),
})

/**
 * POST /api/auth/login
 * ?�入使用?��???NextAuth ?��?�?
 * 
 * 注�?：這�?API ??NextAuth ?�入?��?�?
 * 實�??��?證�?輯在 NextAuth ??authorize ?�數中�???
 * 
 * ?�傳?��?�?
 * - ?��?：{ message: '?�入?��?' }
 * - 帳�?不�??��?{ error: 'USER_NOT_FOUND', message: '此帳?��??�註?? }
 * - 密碼?�誤：{ error: 'INVALID_PASSWORD', message: '密碼?�誤' }
 * - ?��??�誤：{ error: 'LOGIN_FAILED', message: '?�入失�?' }
 */
export async function POST(request: NextRequest) {
  // #region agent log
  if (process.env.NODE_ENV === 'development') {
    fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/route.ts:18',message:'Login API called',data:{timestamp:Date.now()},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'C'})}).catch(()=>{});
  }
  // #endregion
  try {
    const body = await request.json()
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/route.ts:21',message:'Request body received',data:{hasEmail:!!body.email,hasPassword:!!body.password},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'C'})}).catch(()=>{});
    }
    // #endregion

    // 驗�?輸入
    const validatedData = loginSchema.parse(body)
    const { email, password } = validatedData
    // #region agent log
    if (process.env.NODE_ENV === 'development') {
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/route.ts:25',message:'Data validated',data:{email,passwordLength:password.length},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'C'})}).catch(()=>{});
    }
    // #endregion

    // ?�檢?�帳?�是?��???
    const user = await prisma.user.findUnique({
      where: { email },
    })

    // 如�?帳�?不�??��??�傳?��??�誤�?
    if (!user) {
      return NextResponse.json(
        { error: 'USER_NOT_FOUND', message: '此帳?��??�註?? },
        { status: 404 }
      )
    }

    // 檢查使用?�是?��?密碼（OAuth 使用?��??��?碼�?
    if (!user.password) {
      return NextResponse.json(
        { error: 'OAUTH_USER', message: '此帳?�使?�第三方?�入，�?使用 Google ??GitHub ?�入' },
        { status: 400 }
      )
    }

    // 驗�?密碼
    const isPasswordValid = await bcrypt.compare(password, user.password)

    // 如�?密碼?�誤，�??�特定錯誤碼
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'INVALID_PASSWORD', message: '密碼?�誤' },
        { status: 401 }
      )
    }

    // 密碼�?��，�??��??��?實�???session 建�??��?�?NextAuth signIn ?��?�?
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/route.ts:65',message:'Password validated successfully',data:{email,userId:user.id},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'C'})}).catch(()=>{});
    // #endregion

    // ?�入驗�??��?（�?端�?使用 NextAuth signIn 建�? session�?
    return NextResponse.json({
      message: '?�入驗�??��?',
      success: true,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', message: '輸入資�?驗�?失�?', details: error.issues },
        { status: 400 }
      )
    }

    console.error('?�入?�誤:', error)
    return NextResponse.json(
      { error: 'LOGIN_FAILED', message: '?�入失�?，�?稍�??�試' },
      { status: 500 }
    )
  }
}


