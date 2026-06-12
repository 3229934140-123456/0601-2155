import React, { useState, useMemo } from 'react'
import { View, Text, Button, Input, Textarea } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import { formatTime } from '@/utils'
import type { TaskNode } from '@/types'

const nodeTypeNames: Record<string, string> = {
  departure: '拖轮出发',
  arrival: '到达现场',
  berthing: '作业中',
  completed: '作业完成'
}

const ReportNodePage: React.FC = () => {
  const router = useRouter()
  const { tasks, completeNode } = useAppStore()

  const taskId = router.params.taskId as string
  const nodeId = router.params.nodeId as string
  const nodeType = router.params.nodeType as string

  const task = useMemo(() => tasks.find(t => t.id === taskId), [tasks, taskId])
  const node = useMemo(() => task?.nodes.find(n => n.id === nodeId), [task, nodeId])

  const [reportTime, setReportTime] = useState(new Date().toLocaleString())
  const [fuelConsumption, setFuelConsumption] = useState('')
  const [remark, setRemark] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [isRecording, setIsRecording] = useState(false)
  const [voiceNote, setVoiceNote] = useState<string | null>(null)
  const [hasAbnormal, setHasAbnormal] = useState(false)
  const [abnormalDescription, setAbnormalDescription] = useState('')

  const handleAddPhoto = () => {
    if (photos.length >= 4) {
      Taro.showToast({ title: '最多上传4张照片', icon: 'none' })
      return
    }
    Taro.chooseImage({
      count: 4 - photos.length,
      success: (res) => {
        setPhotos([...photos, ...res.tempFilePaths])
      }
    })
  }

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index))
  }

  const handleVoiceRecord = () => {
    if (!isRecording) {
      setIsRecording(true)
      Taro.showLoading({ title: '录音中...' })
      setTimeout(() => {
        setIsRecording(false)
        setVoiceNote('语音备注 · 00:15')
        Taro.hideLoading()
        Taro.showToast({ title: '录音完成', icon: 'success' })
      }, 3000)
    } else {
      setIsRecording(false)
      setVoiceNote('语音备注 · 00:15')
      Taro.hideLoading()
      Taro.showToast({ title: '录音完成', icon: 'success' })
    }
  }

  const handleDeleteVoice = () => {
    setVoiceNote(null)
    Taro.showToast({ title: '已删除', icon: 'success' })
  }

  const handleSubmit = () => {
    if (nodeType === 'completed' && !fuelConsumption) {
      Taro.showToast({ title: '请填写本节点油耗', icon: 'none' })
      return
    }
    if (hasAbnormal && !abnormalDescription) {
      Taro.showToast({ title: '请填写异常说明', icon: 'none' })
      return
    }

    const nodeData: Partial<TaskNode> = {
      time: reportTime,
      remark: remark || undefined,
      fuelConsumption: fuelConsumption ? Number(fuelConsumption) : undefined,
      photos: photos.length > 0 ? photos : undefined,
      voiceNote: voiceNote || undefined
    }

    console.log('[ReportNode] 上报节点数据:', nodeData)
    completeNode(taskId, nodeId, nodeData)

    Taro.showToast({ title: '上报成功', icon: 'success' })
    setTimeout(() => Taro.navigateBack(), 1000)
  }

  const handleCancel = () => {
    Taro.showModal({
      title: '取消上报',
      content: '确定要取消本次上报吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.navigateBack()
        }
      }
    })
  }

  if (!task || !node) {
    return (
      <View className={styles.page}>
        <View style={{ padding: '100rpx', textAlign: 'center' }}>
          <Text>任务或节点不存在</Text>
        </View>
      </View>
    )
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.nodeTitle}>上报：{nodeTypeNames[nodeType] || node.name}</Text>
        <Text className={styles.taskInfo}>
          {task.taskNo} · {task.ship.name}
        </Text>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.sectionIcon}>⏰</Text>
          上报时间
        </Text>
        <View className={styles.inputBox}>
          <Text className={styles.inputIcon}>📅</Text>
          <Text className={styles.timeDisplay}>{formatTime(reportTime)}</Text>
          <Text className={styles.editBtn}>修改</Text>
        </View>
      </View>

      {(nodeType === 'completed' || nodeType === 'berthing') && (
        <View className={styles.section}>
          <Text className={styles.sectionTitle}>
            <Text className={styles.sectionIcon}>⛽</Text>
            油耗信息
          </Text>
          <View className={styles.formItem}>
            <Text className={styles.formLabel}>
              {nodeType === 'completed' && <Text className={styles.required}>*</Text>}
              本节点油耗（升）
            </Text>
            <View className={styles.inputBox}>
              <Text className={styles.inputIcon}>⛽</Text>
              <Input
                className={styles.input}
                type='digit'
                placeholder='请输入本节点耗油量'
                placeholderStyle='color: #C9CDD4'
                value={fuelConsumption}
                onInput={(e) => setFuelConsumption(e.detail.value)}
              />
              <Text style={{ color: '#86909C', fontSize: '24rpx' }}>升</Text>
            </View>
          </View>
        </View>
      )}

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.sectionIcon}>💬</Text>
          备注说明
        </Text>
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>文字备注（选填）</Text>
          <View className={styles.textareaBox}>
            <Textarea
              className={styles.textarea}
              placeholder='请输入节点备注信息...'
              placeholderStyle='color: #C9CDD4'
              value={remark}
              onInput={(e) => setRemark(e.detail.value)}
              maxlength={200}
              autoHeight
            />
            <Text className={styles.textareaCount}>{remark.length}/200</Text>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.sectionIcon}>🎤</Text>
          语音备注
        </Text>
        <View className={styles.voiceSection}>
          {!voiceNote ? (
            <Button
              className={classnames(styles.voiceBtn, isRecording && styles.recording)}
              onClick={handleVoiceRecord}
            >
              <Text className={styles.voiceIcon}>
                {isRecording ? '🔴' : '🎤'}
              </Text>
              <Text className={classnames(styles.voiceText, isRecording && styles.recording)}>
                {isRecording ? '录音中，点击停止' : '点击开始录音'}
              </Text>
            </Button>
          ) : (
            <View className={styles.voiceItem}>
              <View className={styles.voicePlayBtn}>
                <Text>▶</Text>
              </View>
              <View className={styles.voiceInfo}>
                <Text className={styles.voiceDuration}>{voiceNote}</Text>
                <View className={styles.voiceProgress}>
                  <View className={styles.voiceProgressFill} style={{ width: '0%' }} />
                </View>
              </View>
              <Text className={styles.voiceDelete} onClick={handleDeleteVoice}>
                删除
              </Text>
            </View>
          )}
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.sectionIcon}>📷</Text>
          现场照片
        </Text>
        <View className={styles.photoSection}>
          {photos.map((photo, index) => (
            <View key={index} className={styles.photoItem}>
              <Text>📷</Text>
              <View className={styles.photoRemove} onClick={() => handleRemovePhoto(index)}>
                <Text>×</Text>
              </View>
            </View>
          ))}
          {photos.length < 4 && (
            <View className={classnames(styles.photoItem, styles.photoAdd)} onClick={handleAddPhoto}>
              <Text>+</Text>
              <Text className={styles.photoAddText}>添加照片</Text>
            </View>
          )}
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.sectionIcon}>⚠️</Text>
          异常情况
        </Text>
        <View className={styles.switchRow}>
          <Text className={styles.switchLabel}>是否存在异常</Text>
          <View
            className={classnames(styles.switch, hasAbnormal && styles.active)}
            onClick={() => setHasAbnormal(!hasAbnormal)}
          >
            <View className={classnames(styles.switchHandle, hasAbnormal && styles.active)} />
          </View>
        </View>
        {hasAbnormal && (
          <View className={styles.abnormalSection}>
            <Text className={styles.abnormalTitle}>异常说明</Text>
            <View className={styles.textareaBox}>
              <Textarea
                className={styles.textarea}
                placeholder='请详细描述异常情况...'
                placeholderStyle='color: #C9CDD4'
                value={abnormalDescription}
                onInput={(e) => setAbnormalDescription(e.detail.value)}
                maxlength={300}
                autoHeight
              />
              <Text className={styles.textareaCount}>{abnormalDescription.length}/300</Text>
            </View>
          </View>
        )}
      </View>

      <View className={styles.bottomBar}>
        <Button className={classnames(styles.bottomBtn, styles.secondaryBtn)} onClick={handleCancel}>
          取消
        </Button>
        <Button className={classnames(styles.bottomBtn, styles.primaryBtn)} onClick={handleSubmit}>
          确认上报
        </Button>
      </View>
    </View>
  )
}

export default ReportNodePage
