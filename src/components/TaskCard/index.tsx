import React from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import StatusBadge from '@/components/StatusBadge'
import type { Task } from '@/types'
import { formatTime } from '@/utils'
import { useAppStore } from '@/store/useAppStore'

interface TaskCardProps {
  task: Task
  onAccept?: () => void
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onAccept }) => {
  const { userRole, userName, acceptTask } = useAppStore()

  const handleClick = () => {
    Taro.navigateTo({
      url: `/pages/task-detail/index?id=${task.id}`
    })
  }

  const handleAccept = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (task.status === 'pending' && userRole === 'captain') {
      acceptTask(task.id, userName)
      Taro.showToast({ title: '接单成功', icon: 'success' })
      onAccept?.()
    }
  }

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.header}>
        <View className={styles.taskNo}>
          <Text className={styles.taskNoText}>{task.taskNo}</Text>
          <StatusBadge status={task.status} text={task.statusName} />
        </View>
        <Text className={styles.typeTag}>{task.typeName}</Text>
      </View>

      <View className={styles.content}>
        <View className={styles.row}>
          <Text className={styles.label}>船舶</Text>
          <Text className={styles.value}>{task.ship.name}</Text>
        </View>
        <View className={styles.row}>
          <Text className={styles.label}>
            {task.type === 'departure' ? '离泊' : '泊位'}
          </Text>
          <Text className={styles.value}>
            {task.berthFrom ? `${task.berthFrom.name} → ` : ''}
            {task.berthTo.name}
            <Text className={styles.location}>({task.berthTo.location})</Text>
          </Text>
        </View>
        <View className={styles.row}>
          <Text className={styles.label}>拖轮</Text>
          <Text className={styles.value}>
            {task.tugboatCount}艘
            {task.assignedTugboats.length > 0 && (
              <Text className={styles.subText}>
                {' '}({task.assignedTugboats.map(t => t.name).join('、')})
              </Text>
            )}
          </Text>
        </View>
        <View className={styles.row}>
          <Text className={styles.label}>计划时间</Text>
          <Text className={styles.value}>{formatTime(task.scheduledTime)}</Text>
        </View>
      </View>

      <View className={styles.footer}>
        <Text className={styles.dispatcher}>调度：{task.dispatcherName}</Text>
        {userRole === 'captain' && task.status === 'pending' && (
          <Button
            className={classnames(styles.button, styles.acceptBtn)}
            onClick={handleAccept}
          >
            一键接单
          </Button>
        )}
      </View>
    </View>
  )
}

export default TaskCard
