import React from 'react'
import { View, Text } from '@tarojs/components'
import styles from './index.module.scss'

interface StatsCardProps {
  title: string
  value: string | number
  unit?: string
  color?: string
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, unit, color = '#1E4D8C' }) => {
  return (
    <View className={styles.card}>
      <Text className={styles.title}>{title}</Text>
      <View className={styles.valueRow}>
        <Text className={styles.value} style={{ color }}>{value}</Text>
        {unit && <Text className={styles.unit}>{unit}</Text>}
      </View>
    </View>
  )
}

export default StatsCard
