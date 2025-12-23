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
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/route.ts:18',message:'Login API called',data:{timestamp:Date.now()},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'C'})}).catch(()=>{});
  // #endregion
  try {
    const body = await request.json()
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/route.ts:21',message:'Request body received',data:{hasEmail:!!body.email,hasPassword:!!body.password},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'C'})}).catch(()=>{});
    // #endregion

    // 驗證輸入
    const validatedData = loginSchema.parse(body)
    const { email, password } = validatedData
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/route.ts:25',message:'Data validated',data:{email,passwordLength:password.length},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'C'})}).catch(()=>{});
    // #endregion

    // 使用 NextAuth 的 signIn 函數進行登入
    // NextAuth v5 的 signIn 會回傳結果物件
    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/route.ts:33',message:'SignIn result',data:{hasResult:!!result,hasError:!!result?.error,error:result?.error},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'C'})}).catch(()=>{});
    // #endregion

    // 檢查登入結果
    if (result?.error) {
      return NextResponse.json(
        { error: 'Email 或密碼錯誤' },
        { status: 401 }
      )
    }

    // 登入成功
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'login/route.ts:45',message:'Login successful',data:{email},timestamp:Date.now(),sessionId:'debug-session',runId:'login-test',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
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

