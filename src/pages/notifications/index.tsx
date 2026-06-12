import React, { useState, useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import MessageItem from '@/components/MessageItem'
import { useAppStore } from '@/store/useAppStore'
import type { Notification } from '@/types'

const tabs = [
  { key: 'all', label: '全部' },
  { key: 'task', label: '任务' },
  { key: 'system', label: '系统' },
  { key: 'alert', label: '预警' }
]

const NotificationsPage: React.FC = () => {
  const { notifications, markAllNotificationsRead, getUnreadCount } = useAppStore()
  const [activeTab, setActiveTab] = useState('all')

  const filteredNotifications = useMemo(() => {
    if (activeTab === 'all') return notifications
    return notifications.filter(n => n.type === activeTab)
  }, [notifications, activeTab])

  const unreadCount = getUnreadCount()

  const handleMarkAllRead = () => {
    if (unreadCount === 0) {
      Taro.showToast({ title: '没有未读消息', icon: 'none' })
      return
    }
    Taro.showModal({
      title: '提示',
      content: '确定将所有消息标记为已读吗？',
      success: (res) => {
        if (res.confirm) {
          markAllNotificationsRead()
          Taro.showToast({ title: '操作成功', icon: 'success' })
        }
      }
    })
  }

  const groupByDate = (items: Notification[]) => {
    const groups: Record<string, Notification[]> = {}
    items.forEach(item => {
      const date = item.createdAt.split(' ')[0]
      if (!groups[date]) groups[date] = []
      groups[date].push(item)
    })
    return groups
  }

  const formatDateLabel = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0]
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    if (dateStr === today) return '今天'
    if (dateStr === yesterday) return '昨天'
    return dateStr
  }

  const groupedNotifications = groupByDate(filteredNotifications)

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View>
          <Text className={styles.headerTitle}>消息通知</Text>
          {unreadCount > 0 && (
            <Text className={styles.unreadBadge}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
          )}
        </View>
        <Text className={styles.headerAction} onClick={handleMarkAllRead}>
          全部已读
        </Text>
      </View>

      <ScrollView scrollX className={styles.filterTabs} showsHorizontalScrollIndicator={false}>
        {tabs.map(tab => (
          <View
            key={tab.key}
            className={classnames(styles.filterTab, activeTab === tab.key && styles.active)}
            onClick={() => setActiveTab(tab.key)}
          >
            <Text>{tab.label}</Text>
          </View>
        ))}
      </ScrollView>

      <View className={styles.messageList}>
        {filteredNotifications.length > 0 ? (
          Object.entries(groupedNotifications).map(([date, items]) => (
            <View key={date} className={styles.dateSection}>
              <Text className={styles.dateHeader}>{formatDateLabel(date)}</Text>
              {items.map(notification => (
                <MessageItem key={notification.id} notification={notification} />
              ))}
            </View>
          ))
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>🔔</Text>
            <Text className={styles.emptyTitle}>暂无消息</Text>
            <Text className={styles.emptyDesc}>
              您暂时没有{activeTab !== 'all' ? '该类别的' : ''}消息通知
            </Text>
          </View>
        )}
      </View>
    </View>
  )
}

export default NotificationsPage
