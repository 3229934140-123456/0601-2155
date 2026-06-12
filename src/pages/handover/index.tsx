import React, { useMemo } from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import { mockHandoverRecords, mockStatistics, getMonthlyStatistics } from '@/data/handover'
import { formatTime } from '@/utils'

const HandoverPage: React.FC = () => {
  const { userName, userRole, tasks } = useAppStore()

  const pendingTasks = useMemo(() => {
    return tasks.filter(t => t.status === 'inProgress' || t.status === 'accepted' || t.status === 'pending')
  }, [tasks])

  const chartData = getMonthlyStatistics()
  const maxFuel = Math.max(...chartData.map(d => d.fuel))

  const handleCreateHandover = () => {
    Taro.navigateTo({
      url: '/pages/handover-detail/index?type=create'
    })
  }

  const handleViewHistory = () => {
    Taro.navigateTo({
      url: '/pages/history/index'
    })
  }

  const handleHandoverClick = (id: string, status: string) => {
    if (status === 'pending') {
      Taro.navigateTo({
        url: `/pages/handover-detail/index?id=${id}&type=confirm`
      })
    }
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <View className={styles.avatar}>
            <Text>{userName.charAt(0)}</Text>
          </View>
          <View className={styles.userText}>
            <Text className={styles.userName}>{userName}</Text>
            <Text className={styles.userRole}>
              {userRole === 'captain' ? '🚢 船长' : '📋 调度员'} · 白班
            </Text>
          </View>
        </View>
        <View className={styles.shiftInfo}>
          <View className={styles.shiftRow}>
            <Text className={styles.shiftLabel}>当前班次</Text>
            <Text className={styles.shiftValue}>白班 08:00 - 20:00</Text>
          </View>
          <View className={styles.shiftRow}>
            <Text className={styles.shiftLabel}>距交班还有</Text>
            <Text className={styles.countdown}>05小时32分钟</Text>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.card}>
          <View className={styles.cardHeader}>
            <Text className={styles.cardTitle}>我的统计</Text>
          </View>
          <View className={styles.statsGrid}>
            <View className={styles.statItem}>
              <Text className={styles.statValue}>{mockStatistics.totalTasks}</Text>
              <Text className={styles.statLabel}>总任务</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statValue}>{mockStatistics.completedTasks}</Text>
              <Text className={styles.statLabel}>已完成</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statValue}>{mockStatistics.totalWorkingHours}</Text>
              <Text className={styles.statLabel}>工时(小时)</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statValue}>{mockStatistics.totalFuelConsumption}</Text>
              <Text className={styles.statLabel}>油耗(升)</Text>
            </View>
          </View>
        </View>

        <View className={styles.card}>
          <View className={styles.cardHeader}>
            <Text className={styles.cardTitle}>交班待办 ({pendingTasks.length})</Text>
          </View>
          {pendingTasks.length > 0 ? (
            <View className={styles.pendingList}>
              {pendingTasks.slice(0, 5).map(task => (
                <View key={task.id} className={styles.pendingItem}>
                  <View className={styles.pendingIcon}>
                    <Text>📋</Text>
                  </View>
                  <View className={styles.pendingContent}>
                    <Text className={styles.pendingTitle}>{task.taskNo} · {task.typeName}</Text>
                    <Text className={styles.pendingDesc}>
                      {task.ship.name} · {task.statusName} · {formatTime(task.scheduledTime)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>✅</Text>
              <Text className={styles.emptyText}>暂无待办任务</Text>
            </View>
          )}
        </View>

        <View className={styles.chartSection}>
          <Text className={styles.chartTitle}>近7天油耗趋势</Text>
          <View className={styles.chartBars}>
            {chartData.map(item => (
              <View key={item.date} className={styles.chartBar}>
                <View
                  className={styles.barFill}
                  style={{ height: `${(item.fuel / maxFuel) * 100}%` }}
                />
                <Text className={styles.barLabel}>{item.date.split('-')[1]}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.card}>
          <View className={styles.cardHeader}>
            <Text className={styles.cardTitle}>交接记录</Text>
            <Text className={styles.cardAction} onClick={handleViewHistory}>
              查看全部
            </Text>
          </View>
          {mockHandoverRecords.length > 0 ? (
            <View className={styles.handoverList}>
              {mockHandoverRecords.slice(0, 3).map(record => (
                <View
                  key={record.id}
                  className={styles.handoverItem}
                  onClick={() => handleHandoverClick(record.id, record.status)}
                >
                  <View className={styles.handoverHeader}>
                    <Text className={styles.handoverUsers}>
                      {record.fromUserName} → {record.toUserName}
                    </Text>
                    <Text
                      className={classnames(
                        styles.handoverStatus,
                        record.status === 'confirmed' ? styles.confirmed : styles.pending
                      )}
                    >
                      {record.status === 'confirmed' ? '已确认' : '待确认'}
                    </Text>
                  </View>
                  <Text className={styles.handoverTime}>
                    交接时间：{formatTime(record.handoverTime)}
                  </Text>
                  <Text className={styles.handoverTasks}>
                    交接任务：{record.pendingTasks.length}项
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>📝</Text>
              <Text className={styles.emptyText}>暂无交接记录</Text>
            </View>
          )}
        </View>
      </View>

      <View className={styles.actionRow}>
        <Button className={classnames(styles.actionBtn, styles.secondaryBtn)} onClick={handleViewHistory}>
          历史查询
        </Button>
        <Button className={classnames(styles.actionBtn, styles.primaryBtn)} onClick={handleCreateHandover}>
          创建交接
        </Button>
      </View>
    </View>
  )
}

export default HandoverPage
