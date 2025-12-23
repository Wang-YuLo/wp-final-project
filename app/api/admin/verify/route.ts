import { NextRequest, NextResponse } from 'next/server'

/**
 * POST /api/admin/verify
 * 驗證後台管理密碼
 * 
 * 請求格式：
 * {
 *   password: string
 * }
 * 
 * 回傳格式：
 * {
 *   success: boolean,
 *   message: string
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { password } = body

    if (!password) {
      return NextResponse.json(
        { success: false, message: '請輸入密碼' },
        { status: 400 }
      )
    }

    // 從環境變數取得後台密碼（明文）
    const adminPassword = process.env.ADMIN_PASSWORD?.trim()

    if (!adminPassword) {
      console.error('ADMIN_PASSWORD 環境變數未設定')
      return NextResponse.json(
        { success: false, message: '後台系統未正確設定，請檢查環境變數 ADMIN_PASSWORD' },
        { status: 500 }
      )
    }

    // 直接比對密碼（簡單的方式）
    const isPasswordValid = password === adminPassword

    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, message: '密碼錯誤' },
        { status: 401 }
      )
    }

    // 密碼正確，生成 token 並設定 cookie
    // 使用時間戳和隨機字串作為 token
    const token = Date.now().toString(36) + Math.random().toString(36).substring(2)
    
    const response = NextResponse.json({
      success: true,
      message: '驗證成功',
    })

    // 設定 cookie（24 小時有效）
    response.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 小時
      path: '/',
    })

    return response
  } catch (error) {
    console.error('後台密碼驗證錯誤:', error)
    return NextResponse.json(
      { success: false, message: '驗證失敗，請稍後再試' },
      { status: 500 }
    )
  }
}

