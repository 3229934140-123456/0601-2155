import React, { useState, useMemo } from 'react'
import { View, Text, Button, ScrollView } from '@tarojs/components'
import Taro, { useDidShow, usePullDownRefresh, useReachBottom } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import TaskCard from '@/components/TaskCard'
import StatsCard from '@/components/StatsCard'
import type { Task } from '@/types'
import { useAppStore } from '@/store/useAppStore'
import { mockStatistics } from '@/data/handover'

const tabs = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待接单' },
  { key: 'accepted', label: '已接单' },
  { key: 'inProgress', label: '进行中' },
  { key: 'completed', label: '已完成' }
]

const TaskHallPage: React.FC = () => {
  const { tasks, userRole, userName, setUserRole } = useAppStore()
  const [activeTab, setActiveTab] = useState<string>('all')
  const [refreshing, setRefreshing] = useState(false)

  useDidShow(() => {
    console.log('[TaskHall] 页面显示')
  })

  usePullDownRefresh(() => {
    setRefreshing(true)
    setTimeout(() => {
      setRefreshing(false)
      Taro.stopPullDownRefresh()
      Taro.showToast({ title: '刷新成功', icon: 'success' })
    }, 1000)
  })

  useReachBottom(() => {
    console.log('[TaskHall] 触底加载更多')
  })

  const filteredTasks = useMemo(() => {
    if (activeTab === 'all') return tasks
    return tasks.filter((task: Task) => task.status === activeTab)
  }, [tasks, activeTab])

  const handleSwitchRole = () => {
    const newRole = userRole === 'captain' ? 'dispatcher' : 'captain'
    setUserRole(newRole)
    Taro.showToast({
      title: `已切换为${newRole === 'captain' ? '船长' : '调度员'}`,
      icon: 'success'
    })
  }

  const handleCreateTask = () => {
    if (userRole !== 'dispatcher') {
      Taro.showToast({ title: '仅调度员可创建任务', icon: 'none' })
      return
    }
    Taro.navigateTo({ url: '/pages/create-task/index' })
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <View className={styles.userInfoLeft}>
            <View className={styles.avatar}>
              <Text>{userName.charAt(0)}</Text>
            </View>
            <View className={styles.userText}>
              <Text className={styles.userName}>{userName}</Text>
              <Text className={styles.userRole}>
                {userRole === 'captain' ? '🚢 船长' : '📋 调度员'}
              </Text>
            </View>
          </View>
          <Button className={styles.roleSwitch} onClick={handleSwitchRole}>
            切换角色
          </Button>
        </View>
        <View className={styles.statsRow}>
          <StatsCard
            title='今日任务'
            value={mockStatistics.totalTasks}
            color='#1E4D8C'
          />
          <StatsCard
            title='进行中'
            value={mockStatistics.inProgressTasks}
            color='#3498DB'
          />
          <StatsCard
            title='已完成'
            value={mockStatistics.completedTasks}
            color='#2ECC71'
          />
        </View>
      </View>

      <ScrollView
        scrollX
        className={styles.filterTabs}
        showsHorizontalScrollIndicator={false}
      >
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

      <ScrollView
        className={styles.taskList}
      >
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task: Task) => (
            <TaskCard key={task.id} task={task} />
          ))
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📭</Text>
            <Text className={styles.emptyText}>暂无任务</Text>
          </View>
        )}
      </ScrollView>

      {userRole === 'dispatcher' && (
        <View className={styles.fab} onClick={handleCreateTask}>
          <Text className={styles.fabText}>+</Text>
        </View>
      )}
    </View>
  )
}

export default TaskHallPage
