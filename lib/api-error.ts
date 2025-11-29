import { NextResponse } from 'next/server'

/**
 * 標準 API 錯誤回應格式
 */
export interface ApiError {
  error: string
  details?: unknown
  code?: string
}

/**
 * 建立標準錯誤回應
 */
export function createErrorResponse(
  error: string,
  status: number = 500,
  details?: unknown,
  code?: string
): NextResponse<ApiError> {
  const response: ApiError = { error }
  if (details) {
    response.details = details
  }
  if (code) {
    response.code = code
  }
  return NextResponse.json(response, { status })
}

/**
 * 常見錯誤回應
 */
export const ApiErrors = {
  // 認證相關
  UNAUTHORIZED: (message = '未授權，請先登入') =>
    createErrorResponse(message, 401, undefined, 'UNAUTHORIZED'),
  
  FORBIDDEN: (message = '無權限執行此操作') =>
    createErrorResponse(message, 403, undefined, 'FORBIDDEN'),

  // 資源相關
  NOT_FOUND: (resource = '資源') =>
    createErrorResponse(`${resource}不存在`, 404, undefined, 'NOT_FOUND'),

  CONFLICT: (message = '資源衝突') =>
    createErrorResponse(message, 409, undefined, 'CONFLICT'),

  // 驗證相關
  VALIDATION_ERROR: (details: unknown) =>
    createErrorResponse('輸入資料驗證失敗', 400, details, 'VALIDATION_ERROR'),

  // 伺服器錯誤
  INTERNAL_ERROR: (message = '伺服器錯誤，請稍後再試') =>
    createErrorResponse(message, 500, undefined, 'INTERNAL_ERROR'),
}

