import React from 'react'
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer'
import { generateQRCodeBase64, getGamePlayUrl } from './utils'
import { getChineseFont } from './fonts'

// 定義樣式
// #region agent log
if (process.env.NODE_ENV === 'development') {
  fetch('http://127.0.0.1:7243/ingest/56f0353a-2959-4938-bf2c-13539012aabf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/pdf/SetupGuidePDF.tsx:7',message:'StyleSheet.create called',data:{fontFamily:getChineseFont(),hasItalicStyle:true},timestamp:Date.now(),sessionId:'debug-session',runId:'font-debug',hypothesisId:'A'})}).catch(()=>{});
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
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#d6c2ff',
    textAlign: 'center',
  },
  coverSubtitle: {
    fontSize: 18,
    color: '#b896ff',
    marginBottom: 10,
    textAlign: 'center',
  },
  coverDate: {
    fontSize: 12,
    color: '#8f76ff',
    marginTop: 30,
    textAlign: 'center',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#d6c2ff',
    marginBottom: 15,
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
  listItem: {
    fontSize: 12,
    lineHeight: 1.6,
    color: '#f4f3ff',
    marginBottom: 8,
    paddingLeft: 15,
  },
  locationCard: {
    backgroundColor: '#1a0f28',
    padding: 15,
    marginBottom: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#8f76ff',
  },
  locationName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#d6c2ff',
    marginBottom: 8,
  },
  itemCard: {
    backgroundColor: '#1a0f28',
    padding: 12,
    marginBottom: 10,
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
  qrCodeContainer: {
    alignItems: 'center',
    marginTop: 20,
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
  note: {
    fontSize: 10,
    color: '#8f76ff',
    // fontStyle: 'italic', // 暫時移除，因為我們沒有註冊 italic 字體變體
    marginTop: 10,
    padding: 10,
    backgroundColor: '#1a0f28',
    borderRadius: 6,
  },
})

interface SetupGuidePDFProps {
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
    taskType: string
  }>
  items: Array<{
    itemNumber: number
    itemName: string
    itemType: string
    content: string | null
    usage: string | null
  }>
  qrCodeBase64: string
}

export function SetupGuidePDF({ game, tasks, items, qrCodeBase64 }: SetupGuidePDFProps) {
  const playUrl = getGamePlayUrl(game.slug)
  const createdDate = new Date(game.createdAt).toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  // 取得所有唯一的地點（如果沒有任務，回傳空陣列）
  const locations = tasks.length > 0 
    ? Array.from(new Set(tasks.map((task) => task.location)))
    : []

  return (
    <Document>
      {/* 封面 */}
      <Page size="A4" style={styles.page}>
        <View style={styles.cover}>
          <Text style={styles.coverTitle}>佈置指南</Text>
          <Text style={styles.coverSubtitle}>給 {game.recipientName} 的實境解謎遊戲</Text>
          <Text style={styles.coverDate}>建立日期：{createdDate}</Text>
        </View>
      </Page>

      {/* 場景佈置說明 */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>場景佈置說明</Text>
          <Text style={styles.sectionContent}>
            以下是各個地點需要準備的物品和佈置建議。請按照說明準備場景，確保玩家能夠順利進行遊戲。
          </Text>

          {locations.length > 0 ? (
            locations.map((location, index) => {
            const locationTasks = tasks.filter((task) => task.location === location)
            return (
              <View key={index} style={styles.locationCard}>
                <Text style={styles.locationName}>📍 {location}</Text>
                {locationTasks.map((task) => (
                  <View key={task.taskNumber} style={{ marginBottom: 10 }}>
                    <Text style={styles.sectionContent}>
                      <Text style={{ fontWeight: 'bold' }}>任務 {task.taskNumber}：</Text> {task.taskName}
                    </Text>
                    <Text style={styles.sectionContent}>{task.description}</Text>
                    {task.taskType === 'search' && (
                      <Text style={styles.note}>
                        💡 提示：此任務需要玩家在場景中搜尋，請確保相關物品或線索已放置在明顯但不過於顯眼的位置。
                      </Text>
                    )}
                    {task.taskType === 'dialogue' && (
                      <Text style={styles.note}>
                        💡 提示：此任務需要與 NPC 對話，請準備好對應的角色或指示。
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            )
          })
          ) : (
            <Text style={styles.sectionContent}>
              目前尚未設定任務，請先建立任務後再下載佈置指南。
            </Text>
          )}
        </View>
      </Page>

      {/* 道具準備清單 */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>道具準備清單</Text>
          <Text style={styles.sectionContent}>
            以下是遊戲中需要的三個道具。請按照說明準備實體道具，並放置在對應的地點。
          </Text>

          {items.length > 0 ? (
            items
            .sort((a, b) => a.itemNumber - b.itemNumber)
            .map((item) => (
              <View key={item.itemNumber} style={styles.itemCard}>
                <Text style={styles.itemName}>
                  道具 {item.itemNumber}：{item.itemName}
                </Text>
                <Text style={styles.sectionContent}>
                  <Text style={{ fontWeight: 'bold' }}>類型：</Text> {item.itemType}
                </Text>
                {item.content && (
                  <Text style={styles.sectionContent}>
                    <Text style={{ fontWeight: 'bold' }}>內容：</Text> {item.content}
                  </Text>
                )}
                {item.usage && (
                  <Text style={styles.sectionContent}>
                    <Text style={{ fontWeight: 'bold' }}>使用方式：</Text> {item.usage}
                  </Text>
                )}
                <Text style={styles.note}>
                  💡 請確保此道具已準備好，並在適當的時機提供給玩家。
                </Text>
              </View>
              ))
          ) : (
            <Text style={styles.sectionContent}>
              目前尚未設定道具，請先建立道具後再下載佈置指南。
            </Text>
          )}
        </View>
      </Page>

      {/* 遊戲流程說明 */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>遊戲流程說明</Text>

          <Text style={styles.sectionContent}>
            <Text style={{ fontWeight: 'bold' }}>1. 開始遊戲</Text>
          </Text>
          <Text style={styles.listItem}>
            • 將遊戲任務書 PDF 提供給玩家（收禮對象）
          </Text>
          <Text style={styles.listItem}>
            • 引導玩家掃描任務書中的 QR Code 進入遊戲驗證頁面
          </Text>
          <Text style={styles.listItem}>
            • 玩家將按照任務書的指示依序完成任務
          </Text>

          <Text style={[styles.sectionContent, { marginTop: 15 }]}>
            <Text style={{ fontWeight: 'bold' }}>2. 任務進行</Text>
          </Text>
          <Text style={styles.listItem}>
            • 玩家需要依序完成三個任務才能收集道具
          </Text>
          <Text style={styles.listItem}>
            • 每個任務完成後，玩家會獲得對應的道具
          </Text>
          <Text style={styles.listItem}>
            • 請確保場景已按照上述說明佈置完成
          </Text>

          <Text style={[styles.sectionContent, { marginTop: 15 }]}>
            <Text style={{ fontWeight: 'bold' }}>3. 解謎階段</Text>
          </Text>
          <Text style={styles.listItem}>
            • 玩家收集完三個道具後，會進入解謎階段
          </Text>
          <Text style={styles.listItem}>
            • 玩家需要使用道具解出最終密碼
          </Text>
          <Text style={styles.listItem}>
            • 最終密碼：{game.endingMessage.includes('密碼') ? '請參考遊戲任務書' : '請玩家自行解出'}
          </Text>

          <Text style={[styles.sectionContent, { marginTop: 15 }]}>
            <Text style={{ fontWeight: 'bold' }}>4. 注意事項</Text>
          </Text>
          <Text style={styles.listItem}>
            • 請確保所有道具和線索都已準備好
          </Text>
          <Text style={styles.listItem}>
            • 建議在玩家開始前先測試一次遊戲流程
          </Text>
          <Text style={styles.listItem}>
            • 如果玩家卡關，可以提供適當的提示
          </Text>
          <Text style={styles.listItem}>
            • 遊戲驗證頁面需要網路連線，請確保玩家有網路可用
          </Text>
        </View>

        {/* QR Code（供測試用） */}
        <View style={styles.qrCodeContainer}>
          <Text style={styles.qrCodeLabel}>遊戲驗證頁面 QR Code（供測試用）</Text>
          <Image src={qrCodeBase64} style={styles.qrCodeImage} />
          <Text style={[styles.sectionContent, { fontSize: 10, marginTop: 10, textAlign: 'center' }]}>
            {playUrl}
          </Text>
        </View>
      </Page>
    </Document>
  )
}

