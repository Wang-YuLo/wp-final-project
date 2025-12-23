/**
 * 測試後台管理密碼驗證
 * 
 * 使用方法：
 * node scripts/test-admin-password.js <你的密碼> <hash>
 * 
 * 範例：
 * node scripts/test-admin-password.js myPassword $2a$10$...
 */

const bcrypt = require('bcryptjs')

async function testPassword() {
  const password = process.argv[2]
  const hash = process.argv[3]

  if (!password || !hash) {
    console.error('❌ 請提供密碼和 hash 作為參數')
    console.log('\n使用方法：')
    console.log('  node scripts/test-admin-password.js <你的密碼> <hash>')
    console.log('\n範例：')
    console.log('  node scripts/test-admin-password.js myPassword $2a$10$...')
    process.exit(1)
  }

  try {
    console.log('\n🔍 測試密碼驗證...\n')
    console.log('密碼長度:', password.length)
    console.log('Hash 長度:', hash.length)
    console.log('Hash 開頭:', hash.substring(0, 20) + '...')
    console.log('')

    const isValid = await bcrypt.compare(password, hash)

    if (isValid) {
      console.log('✅ 密碼驗證成功！')
      console.log('')
      console.log('如果後台還是顯示密碼錯誤，請檢查：')
      console.log('1. 環境變數 ADMIN_PASSWORD_HASH 是否正確設定')
      console.log('2. 環境變數中是否有額外的空格或引號')
      console.log('3. 是否重新啟動了開發伺服器或重新部署了應用程式')
    } else {
      console.log('❌ 密碼驗證失敗！')
      console.log('')
      console.log('可能的原因：')
      console.log('1. 密碼輸入錯誤')
      console.log('2. Hash 與密碼不匹配')
      console.log('3. 請重新生成 hash：')
      console.log('   node scripts/generate-admin-password.js <你的密碼>')
    }
    console.log('')
  } catch (error) {
    console.error('❌ 測試失敗:', error.message)
    if (error.message.includes('Invalid salt version')) {
      console.log('')
      console.log('Hash 格式錯誤！請確認：')
      console.log('1. Hash 應該以 $2a$10$ 開頭')
      console.log('2. Hash 應該很長（約 60 個字元）')
      console.log('3. 請重新生成 hash')
    }
    process.exit(1)
  }
}

testPassword()




