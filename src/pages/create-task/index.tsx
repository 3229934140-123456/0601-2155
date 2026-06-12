import React, { useState } from 'react'
import { View, Text, Button, Textarea, Picker } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { mockShips, mockBerths } from '@/data/tasks'
import { useAppStore } from '@/store/useAppStore'
import { generateTaskNo } from '@/utils'
import type { Task } from '@/types'

const taskTypes = [
  { key: 'arrival', label: '进港靠泊', desc: '船舶进港并停靠指定泊位' },
  { key: 'departure', label: '离泊出港', desc: '船舶解缆离港' },
  { key: 'shifting', label: '移泊作业', desc: '船舶在不同泊位间移动' }
]

const CreateTaskPage: React.FC = () => {
  const { addTask, userName } = useAppStore()

  const [taskType, setTaskType] = useState('arrival')
  const [shipIndex, setShipIndex] = useState(0)
  const [berthFromIndex, setBerthFromIndex] = useState(0)
  const [berthToIndex, setBerthToIndex] = useState(0)
  const [tugboatCount, setTugboatCount] = useState(2)
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')
  const [description, setDescription] = useState('')

  const selectedShip = mockShips[shipIndex]
  const selectedBerthFrom = mockBerths[berthFromIndex]
  const selectedBerthTo = mockBerths[berthToIndex]

  const handleSubmit = () => {
    if (!scheduledDate || !scheduledTime) {
      Taro.showToast({ title: '请选择计划时间', icon: 'none' })
      return
    }

    const scheduledTimeStr = `${scheduledDate} ${scheduledTime}:00`
    const typeInfo = taskTypes.find(t => t.key === taskType)!

    const nodes = [
      { id: 'n1', type: 'departure' as const, name: '拖轮出发', completed: false },
      { id: 'n2', type: 'arrival' as const, name: '到达现场', completed: false },
      { id: 'n3', type: 'berthing' as const, name: taskType === 'departure' ? '开始解缆' : taskType === 'shifting' ? '移泊作业中' : '开始带缆', completed: false },
      { id: 'n4', type: 'completed' as const, name: taskType === 'departure' ? '离港完成' : taskType === 'shifting' ? '移泊完成' : '靠泊完成', completed: false }
    ]

    const newTask: Task = {
      id: `task${Date.now()}`,
      taskNo: generateTaskNo(),
      type: taskType as Task['type'],
      typeName: typeInfo.label,
      status: 'pending',
      statusName: '待接单',
      ship: selectedShip,
      berthFrom: taskType === 'shifting' || taskType === 'departure' ? selectedBerthFrom : undefined,
      berthTo: selectedBerthTo,
      tugboatCount,
      assignedTugboats: [],
      scheduledTime: scheduledTimeStr,
      dispatcherId: 'd1',
      dispatcherName: userName,
      description: description || undefined,
      nodes,
      createdAt: new Date().toLocaleString(),
      updatedAt: new Date().toLocaleString()
    }

    console.log('[CreateTask] 创建任务:', newTask)
    addTask(newTask)
    Taro.showToast({ title: '创建成功', icon: 'success' })
    setTimeout(() => Taro.navigateBack(), 1000)
  }

  const handleReset = () => {
    Taro.showModal({
      title: '重置表单',
      content: '确定要重置所有填写的内容吗？',
      success: (res) => {
        if (res.confirm) {
          setTaskType('arrival')
          setShipIndex(0)
          setBerthFromIndex(0)
          setBerthToIndex(0)
          setTugboatCount(2)
          setScheduledDate('')
          setScheduledTime('')
          setDescription('')
          Taro.showToast({ title: '已重置', icon: 'success' })
        }
      }
    })
  }

  const getTodayDate = () => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  }

  return (
    <View className={styles.page}>
      <View className={styles.form}>
        <View className={styles.section}>
          <Text className={styles.sectionTitle}>
            <Text className={styles.sectionIcon}>📋</Text>
            任务类型
          </Text>
          <View className={styles.optionList}>
            {taskTypes.map(type => (
              <View
                key={type.key}
                className={classnames(styles.optionItem, taskType === type.key && styles.selected)}
                onClick={() => setTaskType(type.key)}
              >
                <View className={classnames(styles.optionRadio, taskType === type.key && styles.selected)}>
                  {taskType === type.key && <View className={styles.optionRadioInner} />}
                </View>
                <View className={styles.optionContent}>
                  <Text className={styles.optionTitle}>{type.label}</Text>
                  <Text className={styles.optionDesc}>{type.desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.section}>
          <Text className={styles.sectionTitle}>
            <Text className={styles.sectionIcon}>🚢</Text>
            选择船舶
          </Text>
          <View className={styles.formItem}>
            <Text className={styles.formLabel}>
              <Text className={styles.required}>*</Text>
              作业船舶
            </Text>
            <Picker
              mode='selector'
              range={mockShips.map(s => `${s.name} (${s.imo})`)}
              value={shipIndex}
              onChange={(e) => setShipIndex(Number(e.detail.value))}
            >
              <View className={styles.pickerBox}>
                <Text className={styles.pickerValue}>
                  {selectedShip.name} ({selectedShip.imo})
                </Text>
                <Text className={styles.pickerArrow}>›</Text>
              </View>
            </Picker>
            <View className={styles.shipInfo}>
              <Text className={styles.shipInfoItem}>吨位：{selectedShip.tonnage}吨</Text>
              <Text className={styles.shipInfoItem}>尺寸：{selectedShip.length}×{selectedShip.width}米</Text>
              <Text className={styles.shipInfoItem}>船旗：{selectedShip.flag}</Text>
            </View>
          </View>
        </View>

        <View className={styles.section}>
          <Text className={styles.sectionTitle}>
            <Text className={styles.sectionIcon}>⚓</Text>
            泊位信息
          </Text>
          {(taskType === 'shifting' || taskType === 'departure') && (
            <View className={styles.formItem}>
              <Text className={styles.formLabel}>
                <Text className={styles.required}>*</Text>
                当前泊位
              </Text>
              <Picker
                mode='selector'
                range={mockBerths.map(b => `${b.name} (${b.location})`)}
                value={berthFromIndex}
                onChange={(e) => setBerthFromIndex(Number(e.detail.value))}
              >
                <View className={styles.pickerBox}>
                  <Text className={styles.pickerValue}>
                    {selectedBerthFrom.name} ({selectedBerthFrom.location})
                  </Text>
                  <Text className={styles.pickerArrow}>›</Text>
                </View>
              </Picker>
            </View>
          )}
          <View className={styles.formItem}>
            <Text className={styles.formLabel}>
              <Text className={styles.required}>*</Text>
              {taskType === 'departure' ? '离泊泊位' : taskType === 'shifting' ? '目标泊位' : '靠泊泊位'}
            </Text>
            <Picker
              mode='selector'
              range={mockBerths.map(b => `${b.name} (${b.location})`)}
              value={berthToIndex}
              onChange={(e) => setBerthToIndex(Number(e.detail.value))}
            >
              <View className={styles.pickerBox}>
                <Text className={styles.pickerValue}>
                  {selectedBerthTo.name} ({selectedBerthTo.location})
                </Text>
                <Text className={styles.pickerArrow}>›</Text>
              </View>
            </Picker>
          </View>
        </View>

        <View className={styles.section}>
          <Text className={styles.sectionTitle}>
            <Text className={styles.sectionIcon}>🚤</Text>
            拖轮配置
          </Text>
          <View className={styles.formItem}>
            <Text className={styles.formLabel}>
              <Text className={styles.required}>*</Text>
              拖轮数量
            </Text>
            <View className={styles.stepperBox}>
              <View
                className={classnames(styles.stepperBtn, tugboatCount <= 1 && styles.disabled)}
                onClick={() => tugboatCount > 1 && setTugboatCount(tugboatCount - 1)}
              >
                <Text>−</Text>
              </View>
              <Text className={styles.stepperValue}>{tugboatCount}</Text>
              <View
                className={classnames(styles.stepperBtn, tugboatCount >= 5 && styles.disabled)}
                onClick={() => tugboatCount < 5 && setTugboatCount(tugboatCount + 1)}
              >
                <Text>+</Text>
              </View>
            </View>
          </View>
        </View>

        <View className={styles.section}>
          <Text className={styles.sectionTitle}>
            <Text className={styles.sectionIcon}>⏰</Text>
            计划时间
          </Text>
          <View className={styles.formItem}>
            <Text className={styles.formLabel}>
              <Text className={styles.required}>*</Text>
              作业日期
            </Text>
            <Picker
              mode='date'
              value={scheduledDate}
              start={getTodayDate()}
              onChange={(e) => setScheduledDate(e.detail.value)}
            >
              <View className={styles.pickerBox}>
                <Text className={classnames(styles.pickerValue, !scheduledDate && styles.pickerPlaceholder)}>
                  {scheduledDate || '请选择作业日期'}
                </Text>
                <Text className={styles.pickerArrow}>›</Text>
              </View>
            </Picker>
          </View>
          <View className={styles.formItem}>
            <Text className={styles.formLabel}>
              <Text className={styles.required}>*</Text>
              作业时间
            </Text>
            <Picker
              mode='time'
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.detail.value)}
            >
              <View className={styles.pickerBox}>
                <Text className={classnames(styles.pickerValue, !scheduledTime && styles.pickerPlaceholder)}>
                  {scheduledTime || '请选择作业时间'}
                </Text>
                <Text className={styles.pickerArrow}>›</Text>
              </View>
            </Picker>
          </View>
        </View>

        <View className={styles.section}>
          <Text className={styles.sectionTitle}>
            <Text className={styles.sectionIcon}>📝</Text>
            备注说明
          </Text>
          <View className={styles.formItem}>
            <Text className={styles.formLabel}>任务描述（选填）</Text>
            <View className={styles.textareaBox}>
              <Textarea
                className={styles.textarea}
                placeholder='请输入任务描述或特殊要求...'
                placeholderStyle='color: #C9CDD4'
                value={description}
                onInput={(e) => setDescription(e.detail.value)}
                maxlength={200}
                autoHeight
              />
              <Text className={styles.textareaCount}>{description.length}/200</Text>
            </View>
          </View>
        </View>
      </View>

      <View className={styles.bottomBar}>
        <Button className={classnames(styles.bottomBtn, styles.secondaryBtn)} onClick={handleReset}>
          重置
        </Button>
        <Button className={classnames(styles.bottomBtn, styles.primaryBtn)} onClick={handleSubmit}>
          创建任务
        </Button>
      </View>
    </View>
  )
}

export default CreateTaskPage
