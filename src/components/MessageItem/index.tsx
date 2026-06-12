import React from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import type { Notification } from '@/types'
import { formatTime } from '@/utils'
import { useAppStore } from '@/store/useAppStore'

interface MessageItemProps {
  notification: Notification
}

const MessageItem: React.FC<MessageItemProps> = ({ notification }) => {
  const { markNotificationRead } = useAppStore()

  const typeIcons: Record<string, { icon: string; color: string; bg: string }> = {
    task: { icon: '📋', color: '#1E4D8C', bg: 'rgba(30, 77, 140, 0.1)' },
    system: { icon: '🔔', color: '#00A8E8', bg: 'rgba(0, 168, 232, 0.1)' },
    alert: { icon: '⚠️', color: '#F39C12', bg: 'rgba(243, 156, 18, 0.1)' }
  }

  const typeConfig = typeIcons[notification.type] || typeIcons.system

  const handleClick = () => {
    markNotificationRead(notification.id)
    if (notification.taskId) {
      Taro.navigateTo({
        url: `/pages/task-detail/index?id=${notification.taskId}`
      })
    }
  }

  return (
    <View
      className={classnames(styles.item, !notification.read && styles.unread)}
      onClick={handleClick}
    >
      <View
        className={styles.icon}
        style={{ backgroundColor: typeConfig.bg }}
      >
        <Text>{typeConfig.icon}</Text>
      </View>
      <View className={styles.content}>
        <View className={styles.header}>
          <Text className={styles.title}>{notification.title}</Text>
          {!notification.read && <View className={styles.dot} />}
        </View>
        <Text className={styles.contentText}>{notification.content}</Text>
        <Text className={styles.time}>{formatTime(notification.createdAt)}</Text>
      </View>
    </View>
  )
}

export default MessageItem
