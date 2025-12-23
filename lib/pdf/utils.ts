import QRCode from 'qrcode'

/**
 * 產生 QR Code 的 base64 圖片
 * @param url - 要編碼的 URL
 * @returns base64 編碼的圖片字串
 */
export async function generateQRCodeBase64(url: string): Promise<string> {
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(url, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      width: 200,
      margin: 1,
    })
    return qrCodeDataUrl
  } catch (error) {
    console.error('產生 QR Code 失敗:', error)
    throw new Error('無法產生 QR Code')
  }
}

/**
 * 取得遊戲驗證頁面的完整 URL
 * @param slug - 遊戲 slug
 * @returns 完整的 URL
 */
export function getGamePlayUrl(slug: string): string {
  const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  return `${baseUrl}/play/${slug}`
}

/**
 * 載入圖片並轉換為 base64
 * @param imageUrl - 圖片 URL
 * @returns base64 編碼的圖片字串
 */
export async function loadImageAsBase64(imageUrl: string): Promise<string> {
  try {
    const response = await fetch(imageUrl)
    if (!response.ok) {
      throw new Error(`無法載入圖片: ${response.statusText}`)
    }
    const buffer = await response.arrayBuffer()
    const base64 = Buffer.from(buffer).toString('base64')
    const contentType = response.headers.get('content-type') || 'image/png'
    return `data:${contentType};base64,${base64}`
  } catch (error) {
    console.error('載入圖片失敗:', error)
    throw new Error('無法載入圖片')
  }
}

