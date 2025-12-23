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
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'middleware.ts:35',message:'Token check result',data:{pathname,hasToken:!!token,tokenId:token?.id,tokenEmail:token?.email},timestamp:Date.now(),sessionId:'debug-session',runId:'middleware-test',hypothesisId:'C'})}).catch(()=>{});
    // #endregion

    // 如果未登入，導向登入頁面
    if (!token) {
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'middleware.ts:41',message:'No token, redirecting to login',data:{pathname},timestamp:Date.now(),sessionId:'debug-session',runId:'middleware-test',hypothesisId:'C'})}).catch(()=>{});
      // #endregion
      const loginUrl = new URL('/login', request.url)
      // 儲存原本要前往的 URL，登入後可以導向回來
      loginUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }

    // 已登入，允許通過
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'middleware.ts:49',message:'Token valid, allowing access',data:{pathname,tokenId:token.id},timestamp:Date.now(),sessionId:'debug-session',runId:'middleware-test',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    return NextResponse.next()
  } catch (error) {
    // 如果 token 驗證失敗，也導向登入頁面
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'middleware.ts:52',message:'Token verification error',data:{pathname,error:error instanceof Error?error.message:String(error)},timestamp:Date.now(),sessionId:'debug-session',runId:'middleware-test',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    console.error('Middleware token verification error:', error)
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

