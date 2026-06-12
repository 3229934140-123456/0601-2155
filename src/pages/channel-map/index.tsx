import React from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import { formatTime } from '@/utils'

const berths = [
  { id: 'b1', name: '1号泊位', x: '25%', y: '20%', icon: '⚓' },
  { id: 'b2', name: '2号泊位', x: '75%', y: '18%', icon: '⚓' },
  { id: 'b3', name: '3号泊位', x: '20%', y: '45%', icon: '⚓' },
  { id: 'b4', name: '4号泊位', x: '80%', y: '48%', icon: '⚓' },
  { id: 'b5', name: '5号泊位', x: '50%', y: '70%', icon: '⚓' }
]

const ChannelMapPage: React.FC = () => {
  const { tasks } = useAppStore()

  const activeTasks = tasks.filter(
    t => t.status === 'inProgress' || t.status === 'accepted' || t.status === 'pending'
  )

  const shipPositions = [
    { taskId: 'task003', name: '大西洋轮', x: '45%', y: '45%', status: '进行中' },
    { taskId: 'task002', name: '太平洋号', x: '60%', y: '30%', status: '已接单' }
  ]

  const handleTaskClick = (taskId: string) => {
    Taro.navigateTo({
      url: `/pages/task-detail/index?id=${taskId}`
    })
  }

  return (
    <View className={styles.page}>
      <View className={styles.mapContainer}>
        <View className={styles.mapBackground}>
          <View className={`${styles.waterArea} ${styles.waterArea1}`} />
          <View className={`${styles.waterArea} ${styles.waterArea2}`} />
          <View className={`${styles.channelLine} ${styles.channelLine1}`} />
          <View className={`${styles.channelLine} ${styles.channelLine2}`} />
          <View className={`${styles.landArea} ${styles.land1}`} />
          <View className={`${styles.landArea} ${styles.land2}`} />
          <View className={`${styles.landArea} ${styles.land3}`} />
        </View>

        <View className={styles.alertBox}>
          <View className={styles.alertHeader}>
            <Text className={styles.alertIcon}>⚠️</Text>
            <Text className={styles.alertTitle}>天气预警</Text>
          </View>
          <Text className={styles.alertContent}>
            预计17:00-20:00港区有6-7级东南风，作业船舶请注意安全，谨慎航行。
          </Text>
        </View>

        {berths.map(berth => (
          <View
            key={berth.id}
            className={styles.berthMarker}
            style={{ left: berth.x, top: berth.y }}
          >
            <View className={styles.berthIcon}>
              <Text>{berth.icon}</Text>
            </View>
            <Text className={styles.berthLabel}>{berth.name}</Text>
          </View>
        ))}

        {shipPositions.map(ship => (
          <View
            key={ship.taskId}
            className={styles.shipMarker}
            style={{ left: ship.x, top: ship.y }}
            onClick={() => handleTaskClick(ship.taskId)}
          >
            <View className={styles.shipIcon}>
              <Text>🚢</Text>
            </View>
            <Text className={styles.shipLabel}>{ship.name}</Text>
          </View>
        ))}

        <View className={styles.legend}>
          <Text className={styles.legendTitle}>图例</Text>
          <View className={styles.legendItem}>
            <View className={`${styles.legendDot} ${styles.legendDotBlue}`} />
            <Text className={styles.legendLabel}>泊位</Text>
          </View>
          <View className={styles.legendItem}>
            <View className={`${styles.legendDot} ${styles.legendDotOrange}`} />
            <Text className={styles.legendLabel}>作业船舶</Text>
          </View>
          <View className={styles.legendItem}>
            <View className={`${styles.legendDot} ${styles.legendDotGreen}`} />
            <Text className={styles.legendLabel}>航道</Text>
          </View>
        </View>
      </View>

      <View className={styles.bottomPanel}>
        <Text className={styles.panelTitle}>
          当前任务 ({activeTasks.length})
        </Text>
        {activeTasks.slice(0, 3).map(task => (
          <View
            key={task.id}
            className={styles.taskMiniCard}
            onClick={() => handleTaskClick(task.id)}
          >
            <View className={styles.taskMiniLeft} />
            <View className={styles.taskMiniContent}>
              <Text className={styles.taskMiniNo}>{task.taskNo}</Text>
              <Text className={styles.taskMiniDesc}>
                {task.ship.name} · {task.typeName} · {formatTime(task.scheduledTime)}
              </Text>
            </View>
            <Text className={styles.taskMiniStatus}>{task.statusName}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

export default ChannelMapPage
