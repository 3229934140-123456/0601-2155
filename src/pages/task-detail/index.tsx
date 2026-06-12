import React, { useMemo } from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import { formatTime, calculateDuration } from '@/utils'
import type { TaskNode } from '@/types'

const TaskDetailPage: React.FC = () => {
  const router = useRouter()
  const { tasks, userRole, acceptTask, userName } = useAppStore()
  const taskId = router.params.id as string

  const task = useMemo(() => {
    return tasks.find(t => t.id === taskId)
  }, [tasks, taskId])

  const getCurrentNodeIndex = (nodes: TaskNode[]): number => {
    for (let i = 0; i < nodes.length; i++) {
      if (!nodes[i].completed) return i
    }
    return nodes.length
  }

  const handleAccept = () => {
    if (userRole !== 'captain') {
      Taro.showToast({ title: '仅船长可接单', icon: 'none' })
      return
    }
    acceptTask(taskId, userName)
    Taro.showToast({ title: '接单成功', icon: 'success' })
  }

  const handleReportNode = (nodeId: string, nodeType: string) => {
    if (userRole !== 'captain') {
      Taro.showToast({ title: '仅船长可上报', icon: 'none' })
      return
    }
    Taro.navigateTo({
      url: `/pages/report-node/index?taskId=${taskId}&nodeId=${nodeId}&nodeType=${nodeType}`
    })
  }

  const handleCancel = () => {
    Taro.showModal({
      title: '取消任务',
      content: '确定要取消该任务吗？',
      confirmColor: '#E74C3C',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '已取消', icon: 'success' })
          setTimeout(() => Taro.navigateBack(), 1000)
        }
      }
    })
  }

  if (!task) {
    return (
      <View className={styles.page}>
        <View style={{ padding: '100rpx', textAlign: 'center' }}>
          <Text>任务不存在</Text>
        </View>
      </View>
    )
  }

  const currentNodeIndex = getCurrentNodeIndex(task.nodes)
  const isActive = task.status === 'inProgress' || task.status === 'accepted'

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.taskNo}>{task.taskNo}</Text>
        <Text className={styles.taskType}>{task.typeName}</Text>
        <View className={styles.statusRow}>
          <View className={styles.statusBadge}>
            <View className={styles.statusDot} />
            <Text className={styles.statusText}>{task.statusName}</Text>
          </View>
          <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: '24rpx' }}>
            创建于 {formatTime(task.createdAt)}
          </Text>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.card}>
          <Text className={styles.cardTitle}>船舶信息</Text>
          <View className={styles.shipCard}>
            <View className={styles.shipIcon}>
              <Text>🚢</Text>
            </View>
            <View className={styles.shipInfo}>
              <Text className={styles.shipName}>{task.ship.name}</Text>
              <Text className={styles.shipDetail}>
                {task.ship.imo} · {task.ship.tonnage}吨 · {task.ship.length}×{task.ship.width}米
              </Text>
            </View>
          </View>
        </View>

        <View className={styles.card}>
          <Text className={styles.cardTitle}>作业信息</Text>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>作业泊位</Text>
            <Text className={styles.infoValue}>
              {task.berthFrom ? `${task.berthFrom.name} → ` : ''}
              {task.berthTo.name}
              <Text style={{ color: '#86909C' }}> ({task.berthTo.location})</Text>
            </Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>拖轮数量</Text>
            <Text className={styles.infoValue}>{task.tugboatCount}艘</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>指派拖轮</Text>
            <View className={styles.infoValue}>
              {task.assignedTugboats.length > 0 ? (
                <View className={styles.tugboatList}>
                  {task.assignedTugboats.map(tug => (
                    <View key={tug.id} className={styles.tugboatTag}>
                      <Text className={styles.tugboatIcon}>🚤</Text>
                      <Text>{tug.name} ({tug.captainName})</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={{ color: '#86909C' }}>暂未指派</Text>
              )}
            </View>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>计划时间</Text>
            <Text className={styles.infoValue}>{formatTime(task.scheduledTime)}</Text>
          </View>
          {task.actualStartTime && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>实际开始</Text>
              <Text className={styles.infoValue}>{formatTime(task.actualStartTime)}</Text>
            </View>
          )}
          {task.actualEndTime && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>实际结束</Text>
              <Text className={styles.infoValue}>{formatTime(task.actualEndTime)}</Text>
            </View>
          )}
          {task.actualStartTime && task.actualEndTime && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>作业时长</Text>
              <Text className={styles.infoValue}>
                {calculateDuration(task.actualStartTime, task.actualEndTime)}
              </Text>
            </View>
          )}
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>调度员</Text>
            <Text className={styles.infoValue}>{task.dispatcherName}</Text>
          </View>
          {task.description && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>任务描述</Text>
              <Text className={styles.infoValue}>{task.description}</Text>
            </View>
          )}
        </View>

        <View className={`${styles.card} ${styles.progressSection}`}>
          <Text className={styles.progressTitle}>执行进度</Text>
          <View className={styles.timeline}>
            <View className={styles.timelineLine} />
            {task.nodes.map((node, index) => {
              const isCompleted = node.completed
              const isCurrent = isActive && index === currentNodeIndex
              const canReport = isCurrent && userRole === 'captain'

              return (
                <View key={node.id} className={styles.timelineItem}>
                  <View
                    className={classnames(
                      styles.timelineDot,
                      isCompleted && styles.completed,
                      isCurrent && styles.current
                    )}
                  />
                  <View className={styles.timelineContent}>
                    <View className={styles.timelineHeader}>
                      <Text className={styles.timelineName}>{node.name}</Text>
                      {node.time && (
                        <Text className={styles.timelineTime}>{formatTime(node.time)}</Text>
                      )}
                    </View>
                    {node.remark && (
                      <Text className={styles.timelineRemark}>💬 {node.remark}</Text>
                    )}
                    {node.voiceNote && (
                      <Text className={styles.timelineRemark}>🎤 {node.voiceNote}</Text>
                    )}
                    {node.fuelConsumption && (
                      <Text className={styles.timelineRemark}>
                        ⛽ 本节点油耗：{node.fuelConsumption}升
                      </Text>
                    )}
                    {canReport && (
                      <Button
                        className={styles.timelineAction}
                        onClick={() => handleReportNode(node.id, node.type)}
                      >
                        上报完成
                      </Button>
                    )}
                  </View>
                </View>
              )
            })}
          </View>
        </View>

        {task.fuelConsumption !== undefined && (
          <View className={styles.card}>
            <Text className={styles.cardTitle}>油耗统计</Text>
            <View className={styles.fuelSection}>
              <View className={styles.fuelItem}>
                <Text className={styles.fuelValue}>{task.fuelConsumption}</Text>
                <Text className={styles.fuelLabel}>总油耗（升）</Text>
              </View>
              <View className={styles.fuelItem}>
                <Text className={styles.fuelValue}>
                  {task.nodes.filter(n => n.completed).length}/{task.nodes.length}
                </Text>
                <Text className={styles.fuelLabel}>完成节点</Text>
              </View>
            </View>
          </View>
        )}

        {task.abnormalDescription && (
          <View className={styles.card}>
            <Text className={styles.cardTitle}>异常说明</Text>
            <View className={styles.abnormalBox}>
              <Text className={styles.abnormalTitle}>⚠️ 异常情况</Text>
              <Text className={styles.abnormalText}>{task.abnormalDescription}</Text>
            </View>
          </View>
        )}
      </View>

      <View className={styles.bottomBar}>
        {userRole === 'captain' && task.status === 'pending' && (
          <Button className={classnames(styles.bottomBtn, styles.primaryBtn)} onClick={handleAccept}>
            一键接单
          </Button>
        )}
        {userRole === 'dispatcher' && task.status !== 'completed' && task.status !== 'cancelled' && (
          <Button className={classnames(styles.bottomBtn, styles.dangerBtn)} onClick={handleCancel}>
            取消任务
          </Button>
        )}
        {isActive && userRole === 'captain' && currentNodeIndex < task.nodes.length && (
          <Button
            className={classnames(styles.bottomBtn, styles.primaryBtn)}
            onClick={() => handleReportNode(task.nodes[currentNodeIndex].id, task.nodes[currentNodeIndex].type)}
          >
            上报 {task.nodes[currentNodeIndex].name}
          </Button>
        )}
      </View>
    </View>
  )
}

export default TaskDetailPage
