'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import {
  getGameProgress,
  updateGameProgress,
  getOrInitGameProgress,
} from '@/lib/demo-game-storage'

interface SchoolSceneProps {
  onBack: () => void
  onEnterPuzzle: () => void
}

type SchoolPhase = 'scene' | 'npc-dialogue' | 'search' | 'task-complete'

type NPCType = 'teacher' | 'male-student' | 'female-student'

const ALL_NPCS: NPCType[] = ['teacher', 'male-student', 'female-student']

export default function SchoolScene({ onBack }: SchoolSceneProps) {
  const [phase, setPhase] = useState<SchoolPhase>('scene')
  const [dialogueStep, setDialogueStep] = useState<string>('start')
  const [foundItems, setFoundItems] = useState<{ code: boolean; system: boolean }>(() => {
    const progress = getGameProgress()
    return {
      code: progress?.collectedItems?.cistercianCode || false,
      system: progress?.collectedItems?.cistercianSystem || false,
    }
  })
  const [searchHint, setSearchHint] = useState<string | null>(null)
  const [hoveredNPC, setHoveredNPC] = useState<string | null>(null)
  const [selectedNPCForDialogue, setSelectedNPCForDialogue] = useState<NPCType | null>(null)
  const progress = getGameProgress()

  // 初始化已出場人物列表
  const initializeAppearedNPCs = (): NPCType[] => {
    if (progress?.schoolNPCsAppeared && progress.schoolNPCsAppeared.length > 0) {
      return progress.schoolNPCsAppeared
    }
    return []
  }

  const [appearedNPCs, setAppearedNPCs] = useState<NPCType[]>(() => initializeAppearedNPCs())

  // 從未出場的人物中隨機選擇一個
  const getNextRandomNPC = (): NPCType | null => {
    const notAppeared = ALL_NPCS.filter(npc => !appearedNPCs.includes(npc))
    if (notAppeared.length === 0) return null
    const randomIndex = Math.floor(Math.random() * notAppeared.length)
    return notAppeared[randomIndex]
  }

  // 當場景載入時，如果有新人物要出場，就加入列表
  useEffect(() => {
    if (appearedNPCs.length < ALL_NPCS.length) {
      const nextNPC = getNextRandomNPC()
      if (nextNPC) {
        const newAppearedNPCs = [...appearedNPCs, nextNPC]
        setAppearedNPCs(newAppearedNPCs)
        // 儲存到 localStorage
        const current = progress || {
          phase: 'school',
          tasksCompleted: { task1: false, task2: false, task3: false },
          collectedItems: { item1: false, item2: false, item3: false, breakfast: false, cistercianCode: false, cistercianSystem: false },
          puzzleSolved: false,
          finalPasswordEntered: false,
        }
        updateGameProgress({
          ...current,
          schoolNPCsAppeared: newAppearedNPCs,
        })
      }
    }
  }, []) // 只在首次載入時執行

  // 三個固定位置的人物（按出場順序）
  const npcAtPosition1 = appearedNPCs[0] || null
  const npcAtPosition2 = appearedNPCs[1] || null
  const npcAtPosition3 = appearedNPCs[2] || null

  const npcConfig = {
    teacher: {
      image: '/images/學校_老師.png',
      name: '老師',
      getDialogueTree: (progress: any) => {
        // 如果已經獲得題目卡，只顯示寒暄對話
        if (progress?.collectedItems?.item1) {
          return [
            {
              id: 'start',
              npcText: '好久不見！最近過得怎麼樣？',
              options: [
                { text: '還不錯，老師您呢？', next: 'chat-1' },
                { text: '有點忙，但還算順利', next: 'chat-1' },
              ],
            },
            {
              id: 'chat-1',
              npcText: '我很好，謝謝關心。有空多回來看看！',
              options: [
                { text: '好的，我會的', next: 'close' },
                { text: '謝謝老師', next: 'close' },
              ],
            },
          ]
        }
        // 初始對話（獲得題目卡）
        return [
          {
            id: 'start',
            npcText: '好久不見！最近過得怎麼樣？',
            options: [
              { text: '還不錯，老師您呢？', next: 'correct-1' },
              { text: '老師，我還有點事情……先走了！', next: 'wrong-1' },
            ],
          },
          {
            id: 'correct-1',
            npcText: '我很好，謝謝關心。對了，你還記得我們之前討論的那個話題嗎？',
            options: [
              { text: '當然記得，那個很有趣', next: 'correct-2' },
              { text: '抱歉，我忘記了', next: 'wrong-1' },
            ],
          },
          {
            id: 'correct-2',
            npcText: '很好！那這張卡片給你，裡面有一些線索。',
            options: [{ text: '謝謝老師！', next: 'complete-teacher' }],
          },
          {
            id: 'wrong-1',
            npcText: '沒關係，那我們改天再聊吧。',
            options: [{ text: '好的，再見', next: 'close' }],
          },
        ]
      },
    },
    'male-student': {
      image: '/images/學校_男同學.png',
      name: '男同學',
      dialogueTree: [
        {
          id: 'start',
          npcText: '嘿！沒想到會在這裡遇到你，畢業後過得如何？',
          options: [
            { text: '還不錯，你呢？課業狀況如何？', next: 'chat-1' },
            { text: '有點忙，你呢？', next: 'chat-2' },
          ],
        },
        {
          id: 'chat-1',
          npcText: '課業還算順利，只是有點累。你呢？工作還順利嗎？',
          options: [
            { text: '還行，慢慢適應中', next: 'end' },
            { text: '還不錯，謝謝關心', next: 'end' },
          ],
        },
        {
          id: 'chat-2',
          npcText: '我也很忙，課業壓力有點大。不過能遇到你真好！',
          options: [
            { text: '是啊，有機會再聊', next: 'end' },
            { text: '加油！', next: 'end' },
          ],
        },
        {
          id: 'end',
          npcText: '好的，那我們改天再聊吧！',
          options: [{ text: '好的，再見', next: 'close' }],
        },
      ],
    },
    'female-student': {
      image: '/images/學校_女同學.png',
      name: '女同學',
      getDialogueTree: (progress: any) => {
        // 如果已經獲得 NaOH 道具（item3），顯示普通寒暄
        if (progress?.collectedItems?.item3) {
          return [
            {
              id: 'start',
              npcText: '嘿！謝謝你剛才幫我買早餐，真的很感謝！',
              options: [
                { text: '不客氣，能幫到妳我也很開心', next: 'chat-1' },
                { text: '小事一樁，不用放在心上', next: 'chat-1' },
              ],
            },
            {
              id: 'chat-1',
              npcText: '你人真好！有空多約吃飯吧。',
              options: [
                { text: '我會的，有機會再聊！', next: 'close' },
                { text: '好，那我們改天見！', next: 'close' },
              ],
            },
          ]
        }
        // 如果已經觸發早餐任務但還沒買早餐
        if (progress?.breakfastTaskTriggered && !progress?.tasksCompleted?.task3) {
          return [
            {
              id: 'start',
              npcText: '你回來了！早餐買好了嗎？',
              options: [
                { text: '還沒，我這就去買', next: 'not-yet' },
                { text: '正在買，等等就回來', next: 'not-yet' },
              ],
            },
            {
              id: 'not-yet',
              npcText: '好的，那我等你！',
              options: [{ text: '好的', next: 'close' }],
            },
          ]
        }
        // 如果已經買好早餐但還沒交給女同學
        if (progress?.breakfastTaskTriggered && progress?.tasksCompleted?.task3 && !progress?.collectedItems?.item3) {
          return [
            {
              id: 'start',
              npcText: '你回來了！早餐買好了嗎？',
              options: [
                { text: '買好了！這是妳的早餐', next: 'give-breakfast' },
              ],
            },
            {
              id: 'give-breakfast',
              npcText: '太好了，謝謝你！對了，這個給你，應該對你有幫助。',
              options: [{ text: '哇！謝謝妳，我會好好觀察怎麼使用的！', next: 'complete-item3' }],
            },
          ]
        }
        // 初始對話（觸發早餐任務）
        return [
          {
            id: 'start',
            npcText: '咦？你怎麼會在這裡？',
            options: [
              { text: '我也沒想到會遇到妳，妳怎麼會在這裡？', next: 'greet-1' },
              { text: '剛好路過，那妳呢？', next: 'greet-2' },
            ],
          },
          {
            id: 'greet-1',
            npcText: '我回來拿一些東西，沒想到會遇到你！最近過得怎麼樣？',
            options: [
              { text: '還不錯，那妳狀況如何？', next: 'greet-3' },
              { text: '有點忙，但還算順利', next: 'greet-3' },
            ],
          },
          {
            id: 'greet-2',
            npcText: '我也是回來拿東西的。對了，你最近過得如何？',
            options: [
              { text: '還不錯，妳呢？', next: 'greet-3' },
              { text: '還行，慢慢適應中', next: 'greet-3' },
            ],
          },
          {
            id: 'greet-3',
            npcText: '我也還不錯！對了，你待會有空嗎？',
            options: [
              { text: '有啊，怎麼了？', next: 'breakfast-request' },
              { text: '可能有點忙，什麼事？', next: 'breakfast-request' },
            ],
          },
          {
            id: 'breakfast-request',
            npcText: '我還沒吃早餐，可以幫我去早餐店買一份嗎？我現在有點走不開。',
            options: [
              { text: '當然可以！我這就去', next: 'breakfast-accept' },
              { text: '好啊，我幫妳買', next: 'breakfast-accept' },
            ],
          },
          {
            id: 'breakfast-accept',
            npcText: '太好了！謝謝你！買回來後記得來找我。',
            options: [{ text: '我會記得的！', next: 'breakfast-trigger' }],
          },
          {
            id: 'breakfast-trigger',
            npcText: '那就拜託你了！',
            options: [{ text: '沒問題', next: 'complete' }],
          },
        ]
      },
    },
  }

  // 取得當前對話的 NPC 配置
  const getCurrentNPCConfig = () => {
    if (!selectedNPCForDialogue) return null
    const config = npcConfig[selectedNPCForDialogue]
    // 如果是女同學或老師，需要根據進度動態取得對話樹
    if (('getDialogueTree' in config) && (selectedNPCForDialogue === 'female-student' || selectedNPCForDialogue === 'teacher')) {
      const dialogueTree = config.getDialogueTree(progress)
      return {
        image: config.image,
        name: config.name,
        dialogueTree,
      }
    }
    // 其他 NPC 直接返回配置
    return config
  }

  const currentNPCConfig = getCurrentNPCConfig()
  const dialogueTree = currentNPCConfig && 'dialogueTree' in currentNPCConfig ? currentNPCConfig.dialogueTree : []
  const currentDialogue = dialogueTree.find((d: { id: string }) => d.id === dialogueStep) || dialogueTree[0]

  const handleDialogueOption = (nextId: string) => {
    if (nextId === 'complete-teacher') {
      // 老師對話完成，獲得題目卡
      if (selectedNPCForDialogue === 'teacher') {
        const current = progress || {
          phase: 'school',
          tasksCompleted: { task1: false, task2: false, task3: false },
          collectedItems: { item1: false, item2: false, item3: false, breakfast: false, cistercianCode: false, cistercianSystem: false },
          puzzleSolved: false,
          finalPasswordEntered: false,
        }
        updateGameProgress({
          ...current,
          tasksCompleted: {
            ...current.tasksCompleted,
            task1: true,
          },
          collectedItems: {
            ...current.collectedItems,
            item1: true,
          },
        })
        setPhase('task-complete')
        setTimeout(() => {
          setPhase('scene')
          setDialogueStep('start')
          setSelectedNPCForDialogue(null)
        }, 2000)
      }
    } else if (nextId === 'complete') {
      // 只有女同學的對話會觸發早餐店任務
      if (selectedNPCForDialogue === 'female-student') {
        // 觸發早餐店任務（不顯示提示動畫）
        const current = progress || {
          phase: 'school',
          tasksCompleted: { task1: false, task2: false, task3: false },
          collectedItems: { item1: false, item2: false, item3: false, breakfast: false, cistercianCode: false, cistercianSystem: false },
          puzzleSolved: false,
          finalPasswordEntered: false,
        }
        updateGameProgress({
          ...current,
          breakfastTaskTriggered: true,
        })
        // 直接返回場景，不顯示任務完成動畫
        setPhase('scene')
        setDialogueStep('start')
        setSelectedNPCForDialogue(null)
      }
    } else if (nextId === 'complete-item3') {
      // 女同學交出 NaOH 道具
      if (selectedNPCForDialogue === 'female-student') {
        const current = progress || {
          phase: 'school',
          tasksCompleted: { task1: false, task2: false, task3: false },
          collectedItems: { item1: false, item2: false, item3: false, breakfast: false, cistercianCode: false, cistercianSystem: false },
          puzzleSolved: false,
          finalPasswordEntered: false,
        }
        // 失去早餐道具，獲得 NaOH 道具
        updateGameProgress({
          ...current,
          tasksCompleted: { ...current.tasksCompleted, task3: true }, // 標記任務3完成
          collectedItems: {
            ...current.collectedItems,
            item3: true, // 獲得 NaOH
            breakfast: false, // 失去早餐道具
          },
        })
        setPhase('task-complete') // 顯示獲得道具動畫
        setTimeout(() => {
          setPhase('scene')
          setDialogueStep('start')
          setSelectedNPCForDialogue(null)
        }, 2000)
      }
    } else if (nextId === 'close') {
      // 對話結束，返回場景
      setPhase('scene')
      setDialogueStep('start')
      setSelectedNPCForDialogue(null)
    } else {
      setDialogueStep(nextId)
    }
  }

  const handleStartDialogue = (npcType: NPCType) => {
    setSelectedNPCForDialogue(npcType)
    setPhase('npc-dialogue')
    setDialogueStep('start')
  }

  const handleStartSearch = () => {
    setPhase('search')
    setSearchHint('可以點擊畫面搜尋')
  }

  // 處理場景搜尋點擊
  const handleSearchAreaClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100 // 轉換為百分比
    const y = ((e.clientY - rect.top) / rect.height) * 100

    // 根據場景搜尋參考圖的紅筆圈起範圍設定點擊區域
    // 這裡需要根據實際圖片調整座標範圍
    // 假設第一個區域（天主教密碼）在左上角，第二個區域（天主教密碼_system）在右下角
    const codeArea = { x: [10, 40], y: [10, 40] } // 第一個區域範圍（百分比）
    const systemArea = { x: [60, 90], y: [60, 90] } // 第二個區域範圍（百分比）

    if (
      x >= codeArea.x[0] &&
      x <= codeArea.x[1] &&
      y >= codeArea.y[0] &&
      y <= codeArea.y[1] &&
      !foundItems.code
    ) {
      // 找到天主教密碼圖片
      const current = progress || getOrInitGameProgress()
      updateGameProgress({
        ...current,
        collectedItems: {
          ...current.collectedItems,
          cistercianCode: true,
        },
      })
      setFoundItems({ ...foundItems, code: true })
      setSearchHint('找到：天主教密碼圖片！')
      setTimeout(() => setSearchHint(null), 2000)
    } else if (
      x >= systemArea.x[0] &&
      x <= systemArea.x[1] &&
      y >= systemArea.y[0] &&
      y <= systemArea.y[1] &&
      !foundItems.system
    ) {
      // 找到天主教密碼_system圖片
      const current = progress || getOrInitGameProgress()
      updateGameProgress({
        ...current,
        collectedItems: {
          ...current.collectedItems,
          cistercianSystem: true,
        },
      })
      setFoundItems({ ...foundItems, system: true })
      setSearchHint('找到：天主教密碼系統圖片！')
      setTimeout(() => setSearchHint(null), 2000)
    } else {
      // 點擊其他地方
      setSearchHint('這裡什麼也沒有……')
      setTimeout(() => setSearchHint(null), 1500)
    }
  }

  return (
    <div className="school-scene">
      <div className="school-scene__bg">
        <Image
          src="/images/背景_教室.png"
          alt="教室背景"
          fill
          className="school-scene__bg-image"
          style={{ objectFit: 'cover' }}
        />
      </div>

      {/* 返回按鈕和場景搜尋按鈕 - 左右分佈 */}
      <div className="school-scene__top-buttons">
        <button className="school-scene__back-button" onClick={onBack}>
          ← 返回地圖
        </button>
        <button className="school-scene__back-button school-scene__back-button--right" onClick={handleStartSearch}>
          場景搜尋
        </button>
      </div>

      <AnimatePresence mode="wait">
        {phase === 'scene' && (
          <motion.div
            key="scene"
            className="school-scene__main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <h2 className="school-scene__title">學校</h2>

            <div className="school-scene__interactions">
              {/* NPC - 三個固定位置，按出場順序顯示 */}
              <div className="school-scene__npcs-container">
                {/* 位置 1 */}
                {npcAtPosition1 && (
                  <motion.div
                    className="school-scene__npc-container school-scene__npc-container--position-1"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    onMouseEnter={() => setHoveredNPC(npcAtPosition1)}
                    onMouseLeave={() => setHoveredNPC(null)}
                    onClick={() => handleStartDialogue(npcAtPosition1)}
                    style={{ cursor: 'pointer' }}
                  >
                    <Image
                      src={npcConfig[npcAtPosition1].image}
                      alt={npcConfig[npcAtPosition1].name}
                      width={150}
                      height={200}
                      className="school-scene__npc-image"
                    />
                    {/* Hover 提示框 */}
                    {hoveredNPC === npcAtPosition1 && (
                      <motion.div
                        className="school-scene__npc-hint"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                      >
                        與{npcConfig[npcAtPosition1].name}對話
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {/* 位置 2 */}
                {npcAtPosition2 && (
                  <motion.div
                    className="school-scene__npc-container school-scene__npc-container--position-2"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    onMouseEnter={() => setHoveredNPC(npcAtPosition2)}
                    onMouseLeave={() => setHoveredNPC(null)}
                    onClick={() => handleStartDialogue(npcAtPosition2)}
                    style={{ cursor: 'pointer' }}
                  >
                    <Image
                      src={npcConfig[npcAtPosition2].image}
                      alt={npcConfig[npcAtPosition2].name}
                      width={150}
                      height={200}
                      className="school-scene__npc-image"
                    />
                    {/* Hover 提示框 */}
                    {hoveredNPC === npcAtPosition2 && (
                      <motion.div
                        className="school-scene__npc-hint"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                      >
                        與{npcConfig[npcAtPosition2].name}對話
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {/* 位置 3 */}
                {npcAtPosition3 && (
                  <motion.div
                    className="school-scene__npc-container school-scene__npc-container--position-3"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    onMouseEnter={() => setHoveredNPC(npcAtPosition3)}
                    onMouseLeave={() => setHoveredNPC(null)}
                    onClick={() => handleStartDialogue(npcAtPosition3)}
                    style={{ cursor: 'pointer' }}
                  >
                    <Image
                      src={npcConfig[npcAtPosition3].image}
                      alt={npcConfig[npcAtPosition3].name}
                      width={150}
                      height={200}
                      className="school-scene__npc-image"
                    />
                    {/* Hover 提示框 */}
                    {hoveredNPC === npcAtPosition3 && (
                      <motion.div
                        className="school-scene__npc-hint"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                      >
                        與{npcConfig[npcAtPosition3].name}對話
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </div>

            </div>
          </motion.div>
        )}

        {/* NPC 對話 */}
        {phase === 'npc-dialogue' && currentNPCConfig && currentDialogue && (
          <motion.div
            key="dialogue"
            className="school-scene__dialogue"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="school-scene__dialogue-container">
              {/* 人物在左邊 */}
              <div className="school-scene__dialogue-npc">
                <Image
                  src={currentNPCConfig.image}
                  alt={currentNPCConfig.name}
                  width={200}
                  height={250}
                  className="school-scene__dialogue-npc-image"
                />
              </div>
              {/* 對話框在右邊 */}
              <div className="school-scene__dialogue-box">
                <p className="school-scene__dialogue-text">{currentDialogue.npcText}</p>
                <div className="school-scene__dialogue-options">
                  {currentDialogue.options.map((option: { text: string; next: string }, index: number) => (
                    <button
                      key={index}
                      className="school-scene__dialogue-option"
                      onClick={() => handleDialogueOption(option.next)}
                    >
                      {option.text}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <button
              className="school-scene__dialogue-close"
              onClick={() => {
                setPhase('scene')
                setDialogueStep('start')
                setSelectedNPCForDialogue(null)
              }}
            >
              離開對話
            </button>
          </motion.div>
        )}

        {/* 場景搜尋 */}
        {phase === 'search' && (
          <motion.div
            key="search"
            className="school-scene__search"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* 提示文字 - 畫面最上方 */}
            {searchHint && (
              <motion.div
                className="school-scene__search-top-hint"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                {searchHint}
              </motion.div>
            )}
            <div
              className="school-scene__search-area"
              onClick={handleSearchAreaClick}
              style={{ cursor: 'pointer' }}
            >
              <Image
                src="/images/背景_教室.png"
                alt="搜尋區域"
                fill
                className="school-scene__search-image"
                style={{ objectFit: 'cover' }}
              />
            </div>
            <p className="school-scene__search-hint">
              找到物品： {Object.values(foundItems).filter(Boolean).length}/2
            </p>
            <button
              className="school-scene__search-close"
              onClick={() => {
                setPhase('scene')
                setSearchHint(null)
              }}
            >
              離開搜尋
            </button>
          </motion.div>
        )}

        {/* 任務完成動畫 */}
        {phase === 'task-complete' && (
          <motion.div
            key="complete"
            className="school-scene__complete"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{ duration: 0.6 }}
            >
              {selectedNPCForDialogue === 'teacher' ? (
                <h2>獲得道具：題目卡</h2>
              ) : (
                <h2>獲得道具：NaOH 液體</h2>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

