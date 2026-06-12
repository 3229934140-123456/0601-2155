import React, { useState, useMemo } from 'react'
import { View, Text, Button, ScrollView } from '@tarojs/components'
import Taro, { usePullDownRefresh } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import StatsCard from '@/components/StatsCard'
import type { Task, TaskNode } from '@/types'
import { useAppStore } from '@/store/useAppStore'
import { formatTime, calculateDuration } from '@/utils'
import { mockStatistics } from '@/data/handover'

const tabs = [
  { key: 'active', label: '进行中' },
  { key: 'today', label: '今日' },
  { key: 'week', label: '本周' },
  { key: 'all', label: '全部' }
]

const ExecutionPage: React.FC = () => {
  const { tasks, userRole, completeNode } = useAppStore()
  const [activeTab, setActiveTab] = useState('active')
  const [refreshing, setRefreshing] = useState(false)

  usePullDownRefresh(() => {
    setRefreshing(true)
    setTimeout(() => {
      setRefreshing(false)
      Taro.stopPullDownRefresh()
    }, 1000)
  })

  const filteredTasks = useMemo(() => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)

    return tasks.filter(task => {
      const taskDate = new Date(task.createdAt)
      switch (activeTab) {
        case 'active':
          return task.status === 'inProgress' || task.status === 'accepted'
        case 'today':
          return taskDate >= today
        case 'week':
          return taskDate >= weekAgo
        case 'all':
          return true
        default:
          return true
      }
    })
  }, [tasks, activeTab])

  const getCurrentNodeIndex = (nodes: TaskNode[]): number => {
    for (let i = 0; i < nodes.length; i++) {
      if (!nodes[i].completed) return i
    }
    return nodes.length
  }

  const handleReportNode = (taskId: string, nodeId: string, nodeType: string) => {
    if (userRole !== 'captain') {
      Taro.showToast({ title: '仅船长可上报节点', icon: 'none' })
      return
    }
    Taro.navigateTo({
      url: `/pages/report-node/index?taskId=${taskId}&nodeId=${nodeId}&nodeType=${nodeType}`
    })
  }

  const handleViewDetail = (taskId: string) => {
    Taro.navigateTo({
      url: `/pages/task-detail/index?id=${taskId}`
    })
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>执行记录</Text>
        <Text className={styles.headerSubtitle}>管理任务执行节点，上报作业进度</Text>
      </View>

      <View className={styles.statsSection}>
        <StatsCard
          title='今日完成'
          value={mockStatistics.completedTasks}
          unit='单'
          color='#2ECC71'
        />
        <StatsCard
          title='累计油耗'
          value={mockStatistics.totalFuelConsumption}
          unit='升'
          color='#F39C12'
        />
        <StatsCard
          title='工时'
          value={mockStatistics.totalWorkingHours}
          unit='小时'
          color='#1E4D8C'
        />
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

      <View className={styles.recordList}>
        {filteredTasks.length > 0 ? (
          filteredTasks.map(task => {
            const currentNodeIndex = getCurrentNodeIndex(task.nodes)
            const isActive = task.status === 'inProgress' || task.status === 'accepted'

            return (
              <View
                key={task.id}
                className={styles.recordCard}
                onClick={() => handleViewDetail(task.id)}
              >
                <View className={styles.recordHeader}>
                  <Text className={styles.recordTitle}>
                    {task.taskNo} · {task.typeName}
                  </Text>
                  <Text
                    className={classnames(
                      styles.recordStatus,
                      task.status === 'completed' ? styles.completed : styles.inProgress
                    )}
                  >
                    {task.statusName}
                  </Text>
                </View>

                <Text className={styles.recordShip}>
                  🚢 {task.ship.name} · {task.berthFrom ? `${task.berthFrom.name} → ` : ''}
                  {task.berthTo.name}
                </Text>

                {task.actualStartTime && task.actualEndTime && (
                  <View className={styles.remarkText}>
                    作业时长：{calculateDuration(task.actualStartTime, task.actualEndTime)}
                  </View>
                )}

                <View className={styles.nodeTimeline}>
                  <View className={styles.timelineLine} />
                  {task.nodes.map((node, index) => {
                    const isCompleted = node.completed
                    const isCurrent = isActive && index === currentNodeIndex
                    const canReport = isCurrent && userRole === 'captain'

                    return (
                      <View key={node.id} className={styles.nodeItem}>
                        <View
                          className={classnames(
                            styles.nodeDot,
                            isCompleted && styles.completed,
                            isCurrent && styles.current
                          )}
                        />
                        <View className={styles.nodeContent}>
                          <View className={styles.nodeInfo}>
                            <Text className={styles.nodeName}>{node.name}</Text>
                            {node.time && (
                              <Text className={styles.nodeTime}>
                                {formatTime(node.time)}
                              </Text>
                            )}
                            {node.remark && (
                              <Text className={styles.remarkText}>
                                💬 {node.remark}
                              </Text>
                            )}
                            {node.voiceNote && (
                              <View className={styles.voiceNote}>
                                <Text className={styles.voiceIcon}>🎤</Text>
                                <Text className={styles.voiceText}>{node.voiceNote}</Text>
                              </View>
                            )}
                            {node.fuelConsumption && (
                              <View className={styles.nodeDetails}>
                                <View className={styles.detailRow}>
                                  <Text className={styles.detailLabel}>油耗</Text>
                                  <Text className={styles.detailValue}>
                                    {node.fuelConsumption} 升
                                  </Text>
                                </View>
                              </View>
                            )}
                            {node.photos && node.photos.length > 0 && (
                              <View className={styles.detailPhotos}>
                                {node.photos.map((photo, idx) => (
                                  <View key={idx} className={styles.detailPhoto}>
                                    <Text>📷</Text>
                                  </View>
                                ))}
                              </View>
                            )}
                          </View>
                          {canReport && (
                            <Button
                              className={styles.nodeAction}
                              onClick={(e) => {
                                e.stopPropagation()
                                handleReportNode(task.id, node.id, node.type)
                              }}
                            >
                              上报
                            </Button>
                          )}
                        </View>
                      </View>
                    )
                  })}
                </View>

                {task.fuelConsumption && task.status === 'completed' && (
                  <View className={styles.nodeDetails}>
                    <View className={styles.detailRow}>
                      <Text className={styles.detailLabel}>总油耗</Text>
                      <Text className={styles.detailValue}>{task.fuelConsumption} 升</Text>
                    </View>
                  </View>
                )}

                {task.abnormalDescription && (
                  <Text className={styles.remarkText}>
                    ⚠️ 异常说明：{task.abnormalDescription}
                  </Text>
                )}
              </View>
            )
          })
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📝</Text>
            <Text className={styles.emptyTitle}>暂无执行记录</Text>
            <Text className={styles.emptyDesc}>
              您当前没有进行中的任务，{'\n'}
              请前往任务大厅接单开始作业
            </Text>
          </View>
        )}
      </View>
    </View>
  )
}

export default ExecutionPage
