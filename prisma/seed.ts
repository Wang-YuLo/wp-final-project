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
      finalPassword: 'MEMORY2024',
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
          x: 200,
          y: 150,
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

  // 建立任務四（最終階段 - 捷運站）
  const task4 = await prisma.task.upsert({
    where: {
      gameId_taskNumber: {
        gameId: demoGame.id,
        taskNumber: 4,
      },
    },
    update: {},
    create: {
      gameId: demoGame.id,
      taskNumber: 4,
      taskName: '前往捷運站',
      location: '捷運站',
      description: '前往捷運站，在置物櫃輸入解出的密碼，開啟置物櫃獲得最終禮物。',
      hints: {
        easy: '解謎完成後前往捷運站',
        medium: '在置物櫃輸入解出的密碼',
        hard: '密碼是從題目卡和提示卡中解出的',
      },
      answer: '密碼',
      taskType: 'final',
    },
  })
  console.log('✓ 建立任務四:', task4.taskName)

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
          text: '好久不見！你最近過得怎麼樣？看到你回來學校真是太好了。',
          options: [
            {
              text: '我想聊聊過去在學校的時光',
              next: 'memory',
            },
            {
              text: '我過得很好，謝謝老師關心',
              next: 'greeting',
            },
            {
              text: '老師還記得我們以前的事嗎？',
              next: 'remember',
            },
            {
              text: '我只是路過，想看看學校',
              next: 'casual',
            },
          ],
        },
        greeting: {
          text: '那就好，看到你回來學校真是太好了。這裡的一切都還是老樣子，只是少了你們這些學生的歡笑聲。',
          options: [
            {
              text: '我想聊聊過去在學校的時光',
              next: 'memory',
            },
            {
              text: '學校確實變了很多',
              next: 'nostalgia',
            },
            {
              text: '老師還在這裡教書嗎？',
              next: 'teaching',
            },
          ],
        },
        nostalgia: {
          text: '是啊，時間過得真快。不過那些美好的回憶永遠不會改變。你還記得我們一起做過什麼特別的事嗎？',
          options: [
            {
              text: '我想聊聊那些回憶',
              next: 'memory',
            },
            {
              text: '我記得畢業典禮那天',
              next: 'graduation',
            },
          ],
        },
        teaching: {
          text: '是的，我還在這裡。看著一批批學生畢業，雖然有些不捨，但也很欣慰。',
          options: [
            {
              text: '我想聊聊過去在學校的時光',
              next: 'memory',
            },
            {
              text: '老師真的很用心',
              next: 'appreciation',
            },
          ],
        },
        graduation: {
          text: '畢業典禮那天確實很特別。不過我印象最深刻的，還是我們在實驗室裡一起做實驗的時光。',
          options: [
            {
              text: '我想起來了！那些實驗課',
              next: 'memory',
            },
            {
              text: '我還想不起來實驗課的細節',
              next: 'forget',
            },
          ],
        },
        remember: {
          text: '當然記得！那些回憶一直在我心中。每次看到你們，我都會想起那些美好的時光。',
          options: [
            {
              text: '我想聊聊那些回憶',
              next: 'memory',
            },
            {
              text: '老師真的很用心',
              next: 'appreciation',
            },
            {
              text: '我記得我們一起做過很多有趣的事',
              next: 'activities',
            },
          ],
        },
        appreciation: {
          text: '謝謝你這麼說。能看著你們成長，是我最大的快樂。你還記得我們在實驗室裡做過什麼特別的實驗嗎？',
          options: [
            {
              text: '我想起來了！是那個化學實驗',
              next: 'memory',
            },
            {
              text: '我想不起來了',
              next: 'forget',
            },
          ],
        },
        activities: {
          text: '是啊，我們一起做過很多有趣的事。不過我印象最深刻的，還是我們在實驗室裡用特殊溶液做隱形墨水的實驗。',
          options: [
            {
              text: '我想起來了！是 NaOH 實驗',
              next: 'memory',
            },
            {
              text: '我還想不起來',
              next: 'forget',
            },
          ],
        },
        casual: {
          text: '原來如此。不過既然來了，要不要聊聊以前的事？那些回憶總是特別珍貴。',
          options: [
            {
              text: '好啊，我想聊聊過去在學校的時光',
              next: 'memory',
            },
            {
              text: '我只是來看看，沒什麼特別的事',
              next: 'farewell',
            },
          ],
        },
        farewell: {
          text: '好吧，那就不打擾你了。如果想起什麼，隨時可以來找我聊聊。',
          options: [],
        },
        memory: {
          text: '當然記得！那些回憶真是美好。你還記得我們一起做過什麼嗎？像是那些實驗課、戶外教學，還有畢業典禮...',
          options: [
            {
              text: '我記得那些美好的回憶，特別是實驗課',
              next: 'success',
            },
            {
              text: '我想不起來了，可以提醒我嗎？',
              next: 'forget',
            },
            {
              text: '我記得戶外教學那次',
              next: 'fieldtrip',
            },
            {
              text: '我記得畢業典禮',
              next: 'graduation',
            },
          ],
        },
        fieldtrip: {
          text: '對！那次戶外教學真的很特別。不過我記得最清楚的，還是我們一起做實驗的時候。你還記得我們在實驗室裡用過什麼特殊的溶液嗎？',
          options: [
            {
              text: '我想起來了！是 NaOH 實驗',
              next: 'memory',
            },
            {
              text: '我還想不起來實驗課的細節',
              next: 'forget',
            },
            {
              text: '我記得是某種化學溶液',
              next: 'chemical',
            },
          ],
        },
        chemical: {
          text: '沒錯！是一種鹼性溶液，我們用它來做隱形墨水的實驗。你還記得是哪一種嗎？',
          options: [
            {
              text: '我想起來了！是 NaOH',
              next: 'memory',
            },
            {
              text: '我還想不起來',
              next: 'hint',
            },
          ],
        },
        forget: {
          text: '沒關係，慢慢想。回憶總是在不經意間浮現。你還記得我們在實驗室裡做過什麼特別的實驗嗎？',
          options: [
            {
              text: '我想起來了！是那個化學實驗',
              next: 'memory',
            },
            {
              text: '我還想不起來',
              next: 'hint',
            },
            {
              text: '是關於隱形墨水的實驗嗎？',
              next: 'ink',
            },
          ],
        },
        ink: {
          text: '對！就是隱形墨水的實驗。我們用了一種特殊的溶液來讓隱藏的字顯現出來。你還記得是哪一種嗎？',
          options: [
            {
              text: '我想起來了！是 NaOH',
              next: 'memory',
            },
            {
              text: '我還想不起來',
              next: 'hint',
            },
          ],
        },
        hint: {
          text: '提示一下：我們曾經用過一種特殊的溶液，可以讓隱藏的字顯現出來...',
          options: [
            {
              text: '我想起來了！是 NaOH 實驗',
              next: 'memory',
            },
            {
              text: '我還需要更多提示',
              next: 'moreHint',
            },
          ],
        },
        moreHint: {
          text: '好吧，我再提示一下：那是一種鹼性溶液，我們用它來做隱形墨水的實驗。它的化學式是 NaOH。',
          options: [
            {
              text: '我想起來了！',
              next: 'memory',
            },
            {
              text: '我還是想不起來',
              next: 'giveUp',
            },
          ],
        },
        giveUp: {
          text: '沒關係，回憶這種東西急不得。或許下次見面時，你會突然想起來。',
          options: [],
        },
        success: {
          text: '太好了！我這裡有一張題目卡，或許對你有幫助。這張卡片上有些特別的內容，需要特殊方式才能看到。',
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

