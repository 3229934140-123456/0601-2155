import React from 'react'
import { View, Text } from '@tarojs/components'
import styles from './index.module.scss'
import { getStatusColor, getStatusBgColor } from '@/utils'

interface StatusBadgeProps {
  status: string
  text?: string
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, text }) => {
  const color = getStatusColor(status)
  const bgColor = getStatusBgColor(status)

  const statusTextMap: Record<string, string> = {
    pending: '待接单',
    accepted: '已接单',
    inProgress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }

  return (
    <View
      className={styles.badge}
      style={{ backgroundColor: bgColor, color }}
    >
      <Text className={styles.dot} style={{ backgroundColor: color }} />
      <Text>{text || statusTextMap[status] || status}</Text>
    </View>
  )
}

export default StatusBadge
