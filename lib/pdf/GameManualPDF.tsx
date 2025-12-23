import React from 'react'
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer'
import { generateQRCodeBase64, getGamePlayUrl, loadImageAsBase64 } from './utils'
import { getChineseFont } from './fonts'

// 定義樣式
// #region agent log
if (process.env.NODE_ENV === 'development') {
  fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/GameManualPDF.tsx:7',message:'StyleSheet.create called',data:{fontFamily:getChineseFont()},timestamp:Date.now(),sessionId:'debug-session',runId:'font-debug',hypothesisId:'C'})}).catch(()=>{});
}
// #endregion
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#0e091b',
    color: '#f4f3ff',
    padding: 40,
    fontFamily: getChineseFont(),
  },
  cover: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  coverTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#d6c2ff',
    textAlign: 'center',
  },
  coverSubtitle: {
    fontSize: 16,
    color: '#b896ff',
    marginBottom: 30,
    textAlign: 'center',
    lineHeight: 1.8,
  },
  coverImage: {
    width: 300,
    height: 200,
    marginBottom: 30,
    borderRadius: 8,
    objectFit: 'cover',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#d6c2ff',
    marginBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#8f76ff',
    paddingBottom: 5,
  },
  sectionContent: {
    fontSize: 12,
    lineHeight: 1.6,
    color: '#f4f3ff',
    marginBottom: 10,
  },
  taskCard: {
    backgroundColor: '#1a0f28',
    padding: 15,
    marginBottom: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#8f76ff',
  },
  taskNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#d6c2ff',
    marginBottom: 5,
  },
  taskName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f4f3ff',
    marginBottom: 8,
  },
  taskLocation: {
    fontSize: 12,
    color: '#b896ff',
    marginBottom: 10,
  },
  taskDescription: {
    fontSize: 12,
    lineHeight: 1.6,
    color: '#f4f3ff',
    marginBottom: 10,
  },
  answerBox: {
    borderWidth: 1,
    borderColor: '#8f76ff',
    borderStyle: 'dashed',
    padding: 15,
    marginTop: 10,
    minHeight: 50,
    borderRadius: 4,
  },
  answerBoxLabel: {
    fontSize: 10,
    color: '#8f76ff',
    marginBottom: 5,
  },
  itemCard: {
    backgroundColor: '#1a0f28',
    padding: 12,
    marginBottom: 12,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#8f76ff',
  },
  itemName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#d6c2ff',
    marginBottom: 5,
  },
  itemContent: {
    fontSize: 11,
    lineHeight: 1.6,
    color: '#f4f3ff',
    marginBottom: 5,
  },
  puzzleSection: {
    backgroundColor: '#1a0f28',
    padding: 20,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#d6c2ff',
    marginBottom: 15,
  },
  puzzleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#d6c2ff',
    marginBottom: 10,
    textAlign: 'center',
  },
  puzzleStep: {
    fontSize: 12,
    lineHeight: 1.8,
    color: '#f4f3ff',
    marginBottom: 8,
    paddingLeft: 15,
  },
  endingSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  endingMessage: {
    fontSize: 18,
    lineHeight: 2,
    color: '#f4f3ff',
    textAlign: 'center',
    marginBottom: 30,
  },
  qrCodeContainer: {
    alignItems: 'center',
    marginTop: 30,
    padding: 20,
    backgroundColor: '#1a0f28',
    borderRadius: 8,
  },
  qrCodeLabel: {
    fontSize: 12,
    color: '#b896ff',
    marginBottom: 10,
    textAlign: 'center',
  },
  qrCodeImage: {
    width: 150,
    height: 150,
  },
  qrCodeUrl: {
    fontSize: 10,
    color: '#8f76ff',
    marginTop: 10,
    textAlign: 'center',
  },
})

interface GameManualPDFProps {
  game: {
    slug: string
    recipientName: string
    openingStory: string | null
    endingMessage: string
    sceneImageUrl: string | null
    createdAt: string
  }
  tasks: Array<{
    taskNumber: number
    taskName: string
    location: string
    description: string
    hints?: {
      easy?: string
      medium?: string
      hard?: string
    } | null
  }>
  items: Array<{
    itemNumber: number
    itemName: string
    itemType: string
    content: string | null
    usage: string | null
  }>
  qrCodeBase64: string
  sceneImageBase64?: string | null
}

export function GameManualPDF({
  game,
  tasks,
  items,
  qrCodeBase64,
  sceneImageBase64,
}: GameManualPDFProps) {
  const playUrl = getGamePlayUrl(game.slug)

  return (
    <Document>
      {/* 封面 */}
      <Page size="A4" style={styles.page}>
        <View style={styles.cover}>
          <Text style={styles.coverTitle}>實境解謎遊戲</Text>
          <Text style={styles.coverSubtitle}>給 {game.recipientName}</Text>
          {sceneImageBase64 && (
            <Image src={sceneImageBase64} style={styles.coverImage} />
          )}
          {game.openingStory && (
            <Text style={styles.coverSubtitle}>{game.openingStory}</Text>
          )}
        </View>
      </Page>

      {/* 任務卡 */}
      {tasks.length > 0 ? (
        tasks
          .sort((a, b) => a.taskNumber - b.taskNumber)
          .map((task) => (
          <Page key={task.taskNumber} size="A4" style={styles.page}>
            <View style={styles.section}>
              <View style={styles.taskCard}>
                <Text style={styles.taskNumber}>任務 {task.taskNumber}</Text>
                <Text style={styles.taskName}>{task.taskName}</Text>
                <Text style={styles.taskLocation}>📍 地點：{task.location}</Text>
                <Text style={styles.taskDescription}>{task.description}</Text>
                {task.hints && (
                  <View style={{ marginTop: 10 }}>
                    {task.hints.easy && (
                      <Text style={styles.taskDescription}>
                        💡 提示（簡單）：{task.hints.easy}
                      </Text>
                    )}
                    {task.hints.medium && (
                      <Text style={styles.taskDescription}>
                        💡 提示（中等）：{task.hints.medium}
                      </Text>
                    )}
                    {task.hints.hard && (
                      <Text style={styles.taskDescription}>
                        💡 提示（困難）：{task.hints.hard}
                      </Text>
                    )}
                  </View>
                )}
                <View style={styles.answerBox}>
                  <Text style={styles.answerBoxLabel}>答案：</Text>
                </View>
              </View>
            </View>
          </Page>
        ))
      ) : (
        <Page size="A4" style={styles.page}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>任務卡</Text>
            <Text style={styles.sectionContent}>
              目前尚未設定任務，請先建立任務後再下載遊戲任務書。
            </Text>
          </View>
        </Page>
      )}

      {/* 道具說明頁 */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>道具說明</Text>
          <Text style={{ fontSize: 12, color: '#b896ff', marginBottom: 15 }}>
            收集完三個道具後，使用這些道具來解謎吧！
          </Text>

          {items.length > 0 ? (
            items
              .sort((a, b) => a.itemNumber - b.itemNumber)
              .map((item) => (
              <View key={item.itemNumber} style={styles.itemCard}>
                <Text style={styles.itemName}>
                  道具 {item.itemNumber}：{item.itemName}
                </Text>
                {item.content && (
                  <Text style={styles.itemContent}>{item.content}</Text>
                )}
                {item.usage && (
                  <Text style={styles.itemContent}>
                    <Text style={{ fontWeight: 'bold' }}>使用方式：</Text> {item.usage}
                  </Text>
                )}
              </View>
              ))
          ) : (
            <Text style={styles.sectionContent}>
              目前尚未設定道具，請先建立道具後再下載遊戲任務書。
            </Text>
          )}
        </View>
      </Page>

      {/* 解謎頁 */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <View style={styles.puzzleSection}>
            <Text style={styles.puzzleTitle}>🔐 解謎階段</Text>
            <Text style={styles.puzzleStep}>
              1. 確認你已收集完三個道具
            </Text>
            <Text style={styles.puzzleStep}>
              2. 按照道具說明使用道具
            </Text>
            <Text style={styles.puzzleStep}>
              3. 解出最終密碼
            </Text>
            <Text style={styles.puzzleStep}>
              4. 前往最終地點輸入密碼
            </Text>
            <Text style={[styles.puzzleStep, { marginTop: 15, color: '#b896ff' }]}>
              💡 提示：仔細觀察道具的內容和使用方式，答案就在其中。
            </Text>
          </View>

          <View style={styles.answerBox}>
            <Text style={styles.answerBoxLabel}>最終密碼：</Text>
          </View>
        </View>
      </Page>

      {/* 結語頁 */}
      <Page size="A4" style={styles.page}>
        <View style={styles.endingSection}>
          <Text style={styles.endingMessage}>{game.endingMessage}</Text>
        </View>

        {/* QR Code */}
        <View style={styles.qrCodeContainer}>
          <Text style={styles.qrCodeLabel}>掃描此 QR Code 進入遊戲驗證頁面</Text>
          <Image src={qrCodeBase64} style={styles.qrCodeImage} />
          <Text style={styles.qrCodeUrl}>{playUrl}</Text>
        </View>
      </Page>
    </Document>
  )
}

