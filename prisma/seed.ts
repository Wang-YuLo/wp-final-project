import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('開始建立 seed 資料...')

  // 1. 建立測試使用者
  const hashedPassword = await bcrypt.hash('test1234', 10)
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      password: hashedPassword,
      name: '測試使用者',
    },
  })
  console.log('✓ 建立測試使用者:', testUser.email)

  // 2. 建立 demo 遊戲
  const demoGame = await prisma.game.upsert({
    where: { slug: 'demo-game-2024' },
    update: {},
    create: {
      slug: 'demo-game-2024',
      ownerId: testUser.id,
      recipientName: '親愛的朋友',
      openingStory:
        '你收到一個神秘的包裹，打開後發現裡面是一件熟悉的制服，還有一封信。信中寫著：「禮物藏在回憶的夾縫中，回到那些曾經的時光，尋找屬於你的答案。」',
      endingMessage:
        '恭喜你完成了這場回憶之旅！希望這份禮物能帶給你美好的回憶。',
      finalPassword: '1234', // 4 位數字密碼（可從資料庫更改）
      sceneImageUrl: null,
    },
  })
  console.log('✓ 建立 demo 遊戲:', demoGame.slug)

  // 3. 建立三個任務
  const task1 = await prisma.task.upsert({
    where: {
      gameId_taskNumber: {
        gameId: demoGame.id,
        taskNumber: 1,
      },
    },
    update: {},
    create: {
      gameId: demoGame.id,
      taskNumber: 1,
      taskName: '與老師敘舊',
      location: '學校',
      description: '回到學校，與老師進行一段敘舊對話，回憶過往的時光。',
      hints: {
        easy: '選擇與老師聊起過去的美好回憶',
        medium: '對話中提及「回憶」相關的話題',
        hard: '在對話中表達對過去的懷念',
      },
      answer: '回憶',
      taskType: 'dialogue',
    },
  })
  console.log('✓ 建立任務一:', task1.taskName)

  const task2 = await prisma.task.upsert({
    where: {
      gameId_taskNumber: {
        gameId: demoGame.id,
        taskNumber: 2,
      },
    },
    update: {},
    create: {
      gameId: demoGame.id,
      taskNumber: 2,
      taskName: '場景搜尋',
      location: '學校',
      description: '在學校場景中仔細搜尋，尋找隱藏的線索。',
      hints: {
        easy: '檢查教室的角落',
        medium: '尋找與「回憶」相關的物品',
        hard: '注意牆上的照片或紀念品',
        searchArea: {
          x: 300,
          y: 200,
          width: 100,
          height: 100,
        },
      },
      answer: '照片',
      taskType: 'search',
    },
  })
  console.log('✓ 建立任務二:', task2.taskName)

  const task3 = await prisma.task.upsert({
    where: {
      gameId_taskNumber: {
        gameId: demoGame.id,
        taskNumber: 3,
      },
    },
    update: {},
    create: {
      gameId: demoGame.id,
      taskNumber: 3,
      taskName: '買早餐給同學',
      location: '早餐店',
      description: '前往早餐店購買早餐，然後回到學校交給指定的同學。',
      hints: {
        easy: '先到早餐店購買早餐',
        medium: '記得選擇同學喜歡的食物',
        hard: '將早餐帶回學校交給同學',
      },
      answer: '完成',
      taskType: 'item',
    },
  })
  console.log('✓ 建立任務三:', task3.taskName)

  // 4. 建立 NPC（對應任務一）
  const npc = await prisma.nPC.upsert({
    where: { taskId: task1.id },
    update: {},
    create: {
      gameId: demoGame.id,
      taskId: task1.id,
      npcName: '老師',
      dialogueTree: {
        start: {
          text: '好久不見！你最近過得怎麼樣？',
          options: [
            {
              text: '我過得很好，謝謝老師關心',
              next: 'greeting',
            },
            {
              text: '我想聊聊過去在學校的時光',
              next: 'memory',
            },
            {
              text: '老師還記得我們以前的事嗎？',
              next: 'remember',
            },
          ],
        },
        greeting: {
          text: '那就好，看到你回來學校真是太好了。',
          options: [
            {
              text: '我想聊聊過去',
              next: 'memory',
            },
          ],
        },
        memory: {
          text: '當然記得！那些回憶真是美好。你還記得我們一起做過什麼嗎？',
          options: [
            {
              text: '我記得那些美好的回憶',
              next: 'success',
            },
            {
              text: '我想不起來了',
              next: 'forget',
            },
          ],
        },
        remember: {
          text: '當然記得！那些回憶一直在我心中。',
          options: [
            {
              text: '那些回憶真的很珍貴',
              next: 'success',
            },
          ],
        },
        forget: {
          text: '沒關係，慢慢想。回憶總是在不經意間浮現。',
          options: [
            {
              text: '我想聊聊那些回憶',
              next: 'memory',
            },
          ],
        },
        success: {
          text: '太好了！我這裡有一張題目卡，或許對你有幫助。',
          reward: 'item1',
        },
      },
      correctPath: ['start', 'memory', 'success'],
    },
  })
  console.log('✓ 建立 NPC:', npc.npcName)

  // 5. 建立三個道具
  const item1 = await prisma.item.upsert({
    where: {
      gameId_itemNumber: {
        gameId: demoGame.id,
        itemNumber: 1,
      },
    },
    update: {},
    create: {
      gameId: demoGame.id,
      itemNumber: 1,
      itemName: '題目卡',
      itemType: 'questionCard',
      content:
        '這張卡片上寫著天主教密碼符號，但字跡是隱形的，需要使用特殊方式才能顯示。',
      usage: '使用 NaOH 液體倒在卡片上，即可顯示隱形字。',
    },
  })
  console.log('✓ 建立道具一:', item1.itemName)

  const item2 = await prisma.item.upsert({
    where: {
      gameId_itemNumber: {
        gameId: demoGame.id,
        itemNumber: 2,
      },
    },
    update: {},
    create: {
      gameId: demoGame.id,
      itemNumber: 2,
      itemName: '提示卡',
      itemType: 'hintCard',
      content:
        '天主教密碼邏輯：每個符號對應一個字母，按照特定規則排列即可解出密碼。',
      usage: '對照題目卡上的符號，使用此邏輯解出密碼。',
    },
  })
  console.log('✓ 建立道具二:', item2.itemName)

  const item3 = await prisma.item.upsert({
    where: {
      gameId_itemNumber: {
        gameId: demoGame.id,
        itemNumber: 3,
      },
    },
    update: {},
    create: {
      gameId: demoGame.id,
      itemNumber: 3,
      itemName: 'NaOH 液體',
      itemType: 'specialItem',
      content: '氫氧化鈉溶液，可用於顯示隱形字。',
      usage: '將液體倒在題目卡上，即可顯示隱形字內容。',
    },
  })
  console.log('✓ 建立道具三:', item3.itemName)

  console.log('\n✅ Seed 資料建立完成！')
  console.log('\n測試帳號資訊：')
  console.log('  Email: test@example.com')
  console.log('  密碼: test1234')
  console.log('\nDemo 遊戲資訊：')
  console.log(`  Slug: ${demoGame.slug}`)
  console.log(`  遊戲 ID: ${demoGame.id}`)
}

main()
  .catch((e) => {
    console.error('Seed 執行錯誤:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

