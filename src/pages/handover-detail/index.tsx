import React, { useState, useMemo } from 'react'
import { View, Text, Textarea, Button, Picker } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import { formatTime } from '@/utils'
import type { Task } from '@/types'

const availableUsers = [
  { id: 'u2', name: '李船长', role: 'captain' },
  { id: 'u4', name: '赵调度', role: 'dispatcher' },
  { id: 'u5', name: '王船长', role: 'captain' },
  { id: 'u6', name: '刘调度', role: 'dispatcher' }
]

const HandoverDetailPage: React.FC = () => {
  const router = useRouter()
  const { userName, userRole, tasks, handoverRecords, createHandover, confirmHandover } = useAppStore()
  const type = router.params.type as 'create' | 'confirm'
  const handoverId = router.params.id as string

  const [selectedUserId, setSelectedUserId] = useState('')
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([])
  const [remarks, setRemarks] = useState('')

  const handoverRecord = useMemo(() => {
    return handoverRecords.find(h => h.id === handoverId)
  }, [handoverRecords, handoverId])

  const pendingTasks = useMemo(() => {
    return tasks.filter(t => t.status === 'inProgress' || t.status === 'accepted' || t.status === 'pending')
  }, [tasks])

  const selectedUser = useMemo(() => {
    return availableUsers.find(u => u.id === selectedUserId)
  }, [selectedUserId])

  const selectedTasks = useMemo(() => {
    return pendingTasks.filter(t => selectedTaskIds.includes(t.id))
  }, [pendingTasks, selectedTaskIds])

  const handoverTasks = useMemo(() => {
    if (!handoverRecord) return []
    return tasks.filter(t => handoverRecord.pendingTasks.includes(t.id))
  }, [handoverRecord, tasks])

  const handleTaskToggle = (taskId: string) => {
    setSelectedTaskIds(prev =>
      prev.includes(taskId)
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    )
  }

  const handleSubmit = () => {
    if (type === 'create') {
      if (!selectedUserId) {
        Taro.showToast({ title: '请选择交接对象', icon: 'none' })
        return
      }
      if (selectedTaskIds.length === 0) {
        Taro.showToast({ title: '请选择交接任务', icon: 'none' })
        return
      }
      createHandover({
        fromUserId: 'u1',
        fromUserName: userName,
        toUserId: selectedUserId,
        toUserName: selectedUser?.name || '',
        pendingTasks: selectedTaskIds,
        remarks: remarks
      })
      Taro.showToast({ title: '交接创建成功', icon: 'success' })
      setTimeout(() => Taro.navigateBack(), 1500)
    } else if (type === 'confirm') {
      Taro.showModal({
        title: '确认交接',
        content: '确认接收以上交接任务吗？',
        success: (res) => {
          if (res.confirm) {
            confirmHandover(handoverId)
            Taro.showToast({ title: '交接已确认', icon: 'success' })
            setTimeout(() => Taro.navigateBack(), 1500)
          }
        }
      })
    }
  }

  const handleCancel = () => {
    Taro.showModal({
      title: '取消交接',
      content: '确定要取消该交接吗？',
      confirmColor: '#E74C3C',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '已取消', icon: 'success' })
          setTimeout(() => Taro.navigateBack(), 1000)
        }
      }
    })
  }

  const renderTaskItem = (task: Task, isSelected: boolean, showCheckbox: boolean = true) => (
    <View
      key={task.id}
      className={classnames(styles.taskItem, showCheckbox && isSelected && styles.selected)}
      onClick={() => showCheckbox && handleTaskToggle(task.id)}
    >
      {showCheckbox && (
        <View className={classnames(styles.checkbox, isSelected && styles.checked)}>
          {isSelected && <Text>✓</Text>}
        </View>
      )}
      <View className={styles.taskContent}>
        <Text className={styles.taskTitle}>{task.taskNo} · {task.typeName}</Text>
        <Text className={styles.taskDesc}>
          {task.ship.name} · {task.statusName} · {formatTime(task.scheduledTime)}
        </Text>
      </View>
    </View>
  )

  if (type === 'confirm' && !handoverRecord) {
    return (
      <View className={styles.page}>
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>📋</Text>
          <Text className={styles.emptyText}>交接记录不存在</Text>
        </View>
      </View>
    )
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>
          {type === 'create' ? '创建交接' : '交接确认'}
        </Text>
        <Text className={styles.headerSubtitle}>
          {type === 'create'
            ? `交班人：${userName} (${userRole === 'captain' ? '船长' : '调度员'})`
            : `交接时间：${formatTime(handoverRecord?.handoverTime || '')}`}
        </Text>
      </View>

      <View className={styles.section}>
        {type === 'create' ? (
          <>
            <View className={styles.card}>
              <Text className={styles.cardTitle}>
                交接对象<Text className={styles.required}>*</Text>
              </Text>
              <Picker
                mode='selector'
                range={availableUsers.map(u => `${u.name} (${u.role === 'captain' ? '船长' : '调度员'})`)}
                onChange={(e) => setSelectedUserId(availableUsers[e.detail.value].id)}
              >
                <View className={styles.pickerRow}>
                  <Text className={styles.pickerLabel}>选择接收人</Text>
                  <View className={styles.pickerValue}>
                    <Text>{selectedUser ? `${selectedUser.name} (${selectedUser.role === 'captain' ? '船长' : '调度员'})` : '请选择'}</Text>
                    <Text className={styles.pickerArrow}>›</Text>
                  </View>
                </View>
              </Picker>
            </View>

            <View className={styles.card}>
              <Text className={styles.cardTitle}>
                交接任务<Text className={styles.required}>*</Text>
                <Text style={{ fontSize: '24rpx', fontWeight: 'normal', color: '#86909C' }}>
                  已选 {selectedTaskIds.length} 项
                </Text>
              </Text>
              {pendingTasks.length > 0 ? (
                <View className={styles.taskList}>
                  {pendingTasks.map(task =>
                    renderTaskItem(task, selectedTaskIds.includes(task.id))
                  )}
                </View>
              ) : (
                <View className={styles.emptyState}>
                  <Text className={styles.emptyIcon}>✅</Text>
                  <Text className={styles.emptyText}>暂无待办任务</Text>
                </View>
              )}
            </View>

            <View className={styles.card}>
              <Text className={styles.cardTitle}>
                交接备注
              </Text>
              <Textarea
                className={styles.textarea}
                placeholder='请输入交接说明、注意事项等...'
                value={remarks}
                onInput={(e) => setRemarks(e.detail.value)}
                maxlength={500}
              />
              <Text className={styles.textareaCount}>{remarks.length}/500</Text>
            </View>
          </>
        ) : (
          <>
            <View className={styles.card}>
              <Text className={styles.cardTitle}>
                交接信息
                <Text
                  className={classnames(
                    styles.badge,
                    handoverRecord?.status === 'confirmed' ? styles.confirmed : styles.pending
                  )}
                >
                  {handoverRecord?.status === 'confirmed' ? '已确认' : '待确认'}
                </Text>
              </Text>
              <View className={styles.userCard}>
                <View className={styles.avatar}>
                  <Text>{handoverRecord?.fromUserName.charAt(0)}</Text>
                </View>
                <View className={styles.userInfo}>
                  <Text className={styles.userName}>{handoverRecord?.fromUserName}</Text>
                  <Text className={styles.userRole}>交班人</Text>
                </View>
                <Text className={styles.arrow}>→</Text>
                <View className={styles.avatar}>
                  <Text>{handoverRecord?.toUserName.charAt(0)}</Text>
                </View>
                <View className={styles.userInfo}>
                  <Text className={styles.userName}>{handoverRecord?.toUserName}</Text>
                  <Text className={styles.userRole}>接班人</Text>
                </View>
              </View>
              <View className={styles.infoRow}>
                <Text className={styles.infoLabel}>交接时间</Text>
                <Text className={styles.infoValue}>{formatTime(handoverRecord?.handoverTime || '')}</Text>
              </View>
              {handoverRecord?.confirmTime && (
                <View className={styles.infoRow}>
                  <Text className={styles.infoLabel}>确认时间</Text>
                  <Text className={styles.infoValue}>{formatTime(handoverRecord.confirmTime)}</Text>
                </View>
              )}
            </View>

            <View className={styles.card}>
              <Text className={styles.cardTitle}>
                交接任务 ({handoverTasks.length}项)
              </Text>
              <View className={styles.taskList}>
                {handoverTasks.map(task => renderTaskItem(task, false, false))}
              </View>
            </View>

            {handoverRecord?.remarks && (
              <View className={styles.card}>
                <Text className={styles.cardTitle}>交接备注</Text>
                <View className={styles.remarkBox}>
                  <Text>{handoverRecord.remarks}</Text>
                </View>
              </View>
            )}
          </>
        )}
      </View>

      <View className={styles.bottomBar}>
        {type === 'confirm' && handoverRecord?.status === 'pending' ? (
          <>
            <Button className={classnames(styles.bottomBtn, styles.secondaryBtn)} onClick={handleCancel}>
              取消
            </Button>
            <Button className={classnames(styles.bottomBtn, styles.primaryBtn)} onClick={handleSubmit}>
              确认交接
            </Button>
          </>
        ) : type === 'create' ? (
          <>
            <Button className={classnames(styles.bottomBtn, styles.secondaryBtn)} onClick={() => Taro.navigateBack()}>
              取消
            </Button>
            <Button className={classnames(styles.bottomBtn, styles.primaryBtn)} onClick={handleSubmit}>
              创建交接
            </Button>
          </>
        ) : null}
      </View>
    </View>
  )
}

export default HandoverDetailPage
