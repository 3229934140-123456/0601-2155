import React, { useState, useMemo } from 'react'
import { View, Text, Input, Button, Picker } from '@tarojs/components'
import Taro, { usePullDownRefresh } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import { formatTime, calculateDuration } from '@/utils'
import { mockStatistics, getMonthlyStatistics } from '@/data/handover'
import type { Task, HandoverRecord } from '@/types'

const tabs = [
  { key: 'tasks', label: '任务历史' },
  { key: 'handover', label: '交接记录' }
]

const statusOptions = ['全部状态', '待接单', '已接单', '进行中', '已完成', '已取消']
const typeOptions = ['全部类型', '靠泊', '离泊', '移泊']
const dateOptions = ['全部时间', '今日', '本周', '本月', '上月']

const HistoryPage: React.FC = () => {
  const { tasks, handoverRecords, userRole } = useAppStore()
  const [activeTab, setActiveTab] = useState('tasks')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [statusIndex, setStatusIndex] = useState(0)
  const [typeIndex, setTypeIndex] = useState(0)
  const [dateIndex, setDateIndex] = useState(0)
  const [refreshing, setRefreshing] = useState(false)

  usePullDownRefresh(() => {
    setRefreshing(true)
    setTimeout(() => {
      setRefreshing(false)
      Taro.stopPullDownRefresh()
    }, 1000)
  })

  const chartData = getMonthlyStatistics()
  const maxTasks = Math.max(...chartData.map(d => d.tasks))
  const maxFuel = Math.max(...chartData.map(d => d.fuel))

  const filteredTasks = useMemo(() => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)

    return tasks.filter(task => {
      const taskDate = new Date(task.createdAt)

      if (searchKeyword) {
        const keyword = searchKeyword.toLowerCase()
        if (!task.taskNo.toLowerCase().includes(keyword) &&
            !task.ship.name.toLowerCase().includes(keyword)) {
          return false
        }
      }

      if (statusIndex > 0) {
        const statusMap: Record<string, string> = {
          '1': 'pending', '2': 'accepted', '3': 'inProgress', '4': 'completed', '5': 'cancelled'
        }
        if (task.status !== statusMap[String(statusIndex)]) {
          return false
        }
      }

      if (typeIndex > 0) {
        const typeMap: Record<string, string> = {
          '1': 'arrival', '2': 'departure', '3': 'shifting'
        }
        if (task.type !== typeMap[String(typeIndex)]) {
          return false
        }
      }

      switch (dateIndex) {
        case 1:
          return taskDate >= today
        case 2:
          return taskDate >= weekAgo
        case 3:
          return taskDate >= monthAgo
        case 4:
          return taskDate >= lastMonthStart && taskDate <= lastMonthEnd
        default:
          return true
      }
    })
  }, [tasks, searchKeyword, statusIndex, typeIndex, dateIndex])

  const handleViewTaskDetail = (taskId: string) => {
    Taro.navigateTo({
      url: `/pages/task-detail/index?id=${taskId}`
    })
  }

  const handleViewHandoverDetail = (id: string, status: string) => {
    if (status === 'pending' && userRole === 'captain') {
      Taro.navigateTo({
        url: `/pages/handover-detail/index?id=${id}&type=confirm`
      })
    }
  }

  const handleReset = () => {
    setSearchKeyword('')
    setStatusIndex(0)
    setTypeIndex(0)
    setDateIndex(0)
  }

  const renderTaskItem = (task: Task) => (
    <View
      key={task.id}
      className={styles.taskItem}
      onClick={() => handleViewTaskDetail(task.id)}
    >
      <View className={styles.taskHeader}>
        <Text className={styles.taskNo}>{task.taskNo}</Text>
        <Text className={styles.taskType}>{task.typeName}</Text>
      </View>
      <Text className={styles.taskInfo}>
        🚢 {task.ship.name} · {task.berthFrom ? `${task.berthFrom.name} → ` : ''}{task.berthTo.name}
      </Text>
      <Text className={styles.taskInfo}>
        📅 计划：{formatTime(task.scheduledTime)}
      </Text>
      {task.actualStartTime && task.actualEndTime && (
        <Text className={styles.taskInfo}>
          ⏱️ 作业时长：{calculateDuration(task.actualStartTime, task.actualEndTime)}
        </Text>
      )}
      <View className={styles.taskMeta}>
        <Text className={classnames(styles.statusBadge, styles[task.status])}>
          {task.statusName}
        </Text>
        {task.fuelConsumption !== undefined && (
          <Text>⛽ {task.fuelConsumption} 升</Text>
        )}
      </View>
    </View>
  )

  const renderHandoverItem = (record: HandoverRecord) => (
    <View
      key={record.id}
      className={styles.handoverItem}
      onClick={() => handleViewHandoverDetail(record.id, record.status)}
    >
      <View className={styles.handoverHeader}>
        <Text className={styles.handoverUsers}>
          {record.fromUserName} → {record.toUserName}
        </Text>
        <Text className={classnames(styles.handoverStatus, styles[record.status])}>
          {record.status === 'confirmed' ? '已确认' : '待确认'}
        </Text>
      </View>
      <Text className={styles.handoverInfo}>
        交接任务：{record.pendingTasks.length} 项
      </Text>
      {record.remarks && (
        <Text className={styles.handoverInfo}>
          备注：{record.remarks}
        </Text>
      )}
      <Text className={styles.handoverTime}>
        交接时间：{formatTime(record.handoverTime)}
      </Text>
    </View>
  )

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>历史查询</Text>
        <Text className={styles.headerSubtitle}>
          查询历史任务和交接记录，进行数据统计分析
        </Text>
      </View>

      <View className={styles.section}>
        <View className={styles.filterSection}>
          <View className={styles.filterRow}>
            <Input
              className={styles.searchInput}
              placeholder='搜索任务编号、船名...'
              value={searchKeyword}
              onInput={(e) => setSearchKeyword(e.detail.value)}
            />
            <Button className={styles.searchBtn} onClick={handleReset}>
              重置
            </Button>
          </View>
          <View className={styles.filterRow}>
            <Picker
              mode='selector'
              range={statusOptions}
              value={statusIndex}
              onChange={(e) => setStatusIndex(e.detail.value)}
            >
              <View className={styles.filterItem}>
                <Text>{statusOptions[statusIndex]}</Text>
                <Text className={styles.filterArrow}>›</Text>
              </View>
            </Picker>
            <Picker
              mode='selector'
              range={typeOptions}
              value={typeIndex}
              onChange={(e) => setTypeIndex(e.detail.value)}
            >
              <View className={styles.filterItem}>
                <Text>{typeOptions[typeIndex]}</Text>
                <Text className={styles.filterArrow}>›</Text>
              </View>
            </Picker>
          </View>
          <View className={styles.filterRow}>
            <Picker
              mode='selector'
              range={dateOptions}
              value={dateIndex}
              onChange={(e) => setDateIndex(e.detail.value)}
            >
              <View className={styles.filterItem} style={{ flex: 1 }}>
                <Text>{dateOptions[dateIndex]}</Text>
                <Text className={styles.filterArrow}>›</Text>
              </View>
            </Picker>
          </View>
        </View>

        <View className={styles.statsGrid}>
          <View className={styles.statsCard}>
            <Text className={styles.statsValue}>{mockStatistics.totalTasks}</Text>
            <Text className={styles.statsLabel}>总任务数</Text>
          </View>
          <View className={styles.statsCard}>
            <Text className={styles.statsValue}>{mockStatistics.completedTasks}</Text>
            <Text className={styles.statsLabel}>已完成</Text>
          </View>
          <View className={styles.statsCard}>
            <Text className={styles.statsValue}>{mockStatistics.totalWorkingHours}</Text>
            <Text className={styles.statsLabel}>总工时（小时）</Text>
          </View>
          <View className={styles.statsCard}>
            <Text className={styles.statsValue}>{mockStatistics.totalFuelConsumption}</Text>
            <Text className={styles.statsLabel}>总油耗（升）</Text>
          </View>
        </View>

        <View className={styles.chartSection}>
          <Text className={styles.chartTitle}>近7天任务与油耗趋势</Text>
          <View className={styles.chartLegend}>
            <View className={styles.legendItem}>
              <View className={styles.legendDot} style={{ background: '#1E4D8C' }} />
              <Text>任务数</Text>
            </View>
            <View className={styles.legendItem}>
              <View className={styles.legendDot} style={{ background: '#F39C12' }} />
              <Text>油耗</Text>
            </View>
          </View>
          <View className={styles.chartBars}>
            {chartData.map((item) => (
              <View key={item.date} className={styles.chartBarGroup}>
                <View
                  className={styles.chartBar}
                  style={{
                    height: `${(item.tasks / maxTasks) * 80}%`,
                    background: '#1E4D8C'
                  }}
                />
                <View
                  className={styles.chartBar}
                  style={{
                    height: `${(item.fuel / maxFuel) * 80}%`,
                    background: '#F39C12'
                  }}
                />
                <Text className={styles.barLabel}>{item.date.split('-')[1]}日</Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.tabBar}>
          {tabs.map(tab => (
            <View
              key={tab.key}
              className={classnames(styles.tabItem, activeTab === tab.key && styles.active)}
              onClick={() => setActiveTab(tab.key)}
            >
              <Text>{tab.label}</Text>
            </View>
          ))}
        </View>

        {activeTab === 'tasks' ? (
          <View className={styles.listSection}>
            <View className={styles.listHeader}>
              <Text className={styles.listTitle}>任务列表</Text>
              <Text className={styles.listCount}>共 {filteredTasks.length} 条</Text>
            </View>
            {filteredTasks.length > 0 ? (
              filteredTasks.slice(0, 20).map(task => renderTaskItem(task))
            ) : (
              <View className={styles.emptyState}>
                <Text className={styles.emptyIcon}>📋</Text>
                <Text className={styles.emptyTitle}>暂无匹配的任务</Text>
                <Text className={styles.emptyDesc}>
                  请调整筛选条件或清除搜索关键词
                </Text>
              </View>
            )}
            {filteredTasks.length > 20 && (
              <View className={styles.loadMore}>
                <Text>上拉加载更多</Text>
              </View>
            )}
          </View>
        ) : (
          <View className={styles.listSection}>
            <View className={styles.listHeader}>
              <Text className={styles.listTitle}>交接记录</Text>
              <Text className={styles.listCount}>共 {handoverRecords.length} 条</Text>
            </View>
            {handoverRecords.length > 0 ? (
              handoverRecords.map(record => renderHandoverItem(record))
            ) : (
              <View className={styles.emptyState}>
                <Text className={styles.emptyIcon}>📝</Text>
                <Text className={styles.emptyTitle}>暂无交接记录</Text>
                <Text className={styles.emptyDesc}>
                  您目前还没有历史交接记录
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  )
}

export default HistoryPage
