/**
 * 生成後台管理密碼的 hash
 * 
 * 使用方法：
 * node scripts/generate-admin-password.js <你的密碼>
 * 
 * 範例：
 * node scripts/generate-admin-password.js myAdminPassword123
 */

const bcrypt = require('bcryptjs')

async function generatePasswordHash() {
  const password = process.argv[2]

  if (!password) {
    console.error('❌ 請提供密碼作為參數')
    console.log('\n使用方法：')
    console.log('  node scripts/generate-admin-password.js <你的密碼>')
    console.log('\n範例：')
    console.log('  node scripts/generate-admin-password.js myAdminPassword123')
    process.exit(1)
  }

  try {
    const hash = await bcrypt.hash(password, 10)
    
    console.log('\n✅ 密碼 hash 生成成功！\n')
    console.log('請將以下內容添加到你的環境變數中：\n')
    console.log('ADMIN_PASSWORD_HASH=' + hash)
    console.log('\n')
    console.log('本地開發（.env.local）：')
    console.log('  1. 打開 .env.local 檔案')
    console.log('  2. 添加：ADMIN_PASSWORD_HASH=' + hash)
    console.log('\n')
    console.log('Vercel 部署：')
    console.log('  1. 前往 Vercel 專案設定')
    console.log('  2. 進入 Settings → Environment Variables')
    console.log('  3. 新增環境變數：')
    console.log('     Name: ADMIN_PASSWORD_HASH')
    console.log('     Value: ' + hash)
    console.log('  4. 重新部署專案')
    console.log('\n⚠️  請記住你的密碼：' + password)
    console.log('⚠️  請妥善保管此 hash，不要提交到公開的 Git 倉庫\n')
  } catch (error) {
    console.error('❌ 生成密碼 hash 失敗:', error)
    process.exit(1)
  }
}

generatePasswordHash()




