// 工具腳本：下載字體並轉換為 base64
// 執行方式：node scripts/download-font.js

const https = require('https')
const fs = require('fs')
const path = require('path')

// 使用 GitHub Raw 載入字體（更可靠）
const fontUrls = {
  normal: 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosanstc/NotoSansTC-Regular.otf',
  bold: 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosanstc/NotoSansTC-Bold.otf',
}

function downloadFont(url, outputPath) {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download: ${response.statusCode}`))
        return
      }
      const file = fs.createWriteStream(outputPath)
      response.pipe(file)
      file.on('finish', () => {
        file.close()
        resolve(outputPath)
      })
    }).on('error', reject)
  })
}

function fontToBase64(filePath) {
  const fontBuffer = fs.readFileSync(filePath)
  return fontBuffer.toString('base64')
}

async function main() {
  const fontsDir = path.join(__dirname, '../public/fonts')
  if (!fs.existsSync(fontsDir)) {
    fs.mkdirSync(fontsDir, { recursive: true })
  }

  try {
    console.log('下載字體中...')
    const normalPath = path.join(fontsDir, 'NotoSansTC-Regular.otf')
    const boldPath = path.join(fontsDir, 'NotoSansTC-Bold.otf')

    await downloadFont(fontUrls.normal, normalPath)
    console.log('✓ 正常字體下載完成')
    
    await downloadFont(fontUrls.bold, boldPath)
    console.log('✓ 粗體字體下載完成')

    const normalBase64 = fontToBase64(normalPath)
    const boldBase64 = fontToBase64(boldPath)

    console.log(`正常字體 Base64 長度: ${normalBase64.length}`)
    console.log(`粗體字體 Base64 長度: ${boldBase64.length}`)

    // 儲存 base64 到檔案
    const base64File = path.join(__dirname, '../lib/pdf/font-base64.ts')
    const content = `// 自動產生的字體 Base64 檔案
// 此檔案由 scripts/download-font.js 產生

export const normalFontBase64 = \`${normalBase64}\`

export const boldFontBase64 = \`${boldBase64}\`
`

    fs.writeFileSync(base64File, content)
    console.log('✓ Base64 字體檔案已產生:', base64File)
  } catch (error) {
    console.error('錯誤:', error)
    process.exit(1)
  }
}

main()

