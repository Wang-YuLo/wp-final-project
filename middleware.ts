import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

/**
 * Middleware 保護路由
 * 保護的路由：/dashboard, /create, /game/[id]
 * 未登入的使用者會被導向 /login
 * 
 * 使用 getToken 而不是 auth() 以減少 Edge Function 大小
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 定義需要保護的路由
  // 注意：/admin 不需要系統登入，使用獨立的密碼驗證
  const protectedRoutes = [
    '/dashboard',
    '/create',
    '/game',
  ]

  // 檢查是否為需要保護的路由
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  )

  if (!isProtectedRoute) {
    // 不需要保護的路由，直接通過
    return NextResponse.next()
  }

  // 使用 getToken 來驗證 JWT，這比 auth() 更輕量
  // 不會引入 Prisma 客戶端，減少 Edge Function 大小
  // 注意：Edge Runtime 不支持 fetch，所以無法在這裡記錄日誌
  
  // 如果已經在登入或註冊頁面，直接通過（避免循環）
  // 這必須在 getToken 之前檢查，避免不必要的 token 驗證
  if (pathname === '/login' || pathname === '/register') {
    return NextResponse.next()
  }
  
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    // 如果未登入，導向登入頁面
    if (!token) {
      const loginUrl = new URL('/login', request.url)
      // 儲存原本要前往的 URL，登入後可以導向回來
      loginUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }

    // 已登入，允許通過
    return NextResponse.next()
  } catch (error) {
    // 如果 token 驗證失敗，也導向登入頁面
    // 注意：在 Edge Runtime 中，console.error 可能不會顯示，但不會影響功能
    if (process.env.NODE_ENV === 'development') {
      console.error('Middleware token verification error:', error)
    }
    
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }
}

// 設定 middleware 要執行的路由
export const config = {
  matcher: [
    /*
     * 匹配所有路徑，除了：
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

