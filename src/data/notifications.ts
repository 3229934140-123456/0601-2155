import type { Notification } from '@/types'

export const mockNotifications: Notification[] = [
  {
    id: 'notif001',
    type: 'task',
    title: '新任务指派',
    content: '您被指派执行任务 TK20260612001（中远之星进港靠泊）',
    taskId: 'task001',
    read: false,
    createdAt: '2026-06-12 10:05:00'
  },
  {
    id: 'notif002',
    type: 'task',
    title: '任务状态变更',
    content: '任务 TK20260612002 已接单，船长：李船长',
    taskId: 'task002',
    read: false,
    createdAt: '2026-06-12 14:50:00'
  },
  {
    id: 'notif003',
    type: 'alert',
    title: '天气预警',
    content: '预计今天17:00-20:00港区有6-7级东南风，请作业船舶注意安全',
    read: false,
    createdAt: '2026-06-12 14:00:00'
  },
  {
    id: 'notif004',
    type: 'task',
    title: '节点完成',
    content: '任务 TK20260612003 已完成拖轮出发节点',
    taskId: 'task003',
    read: true,
    createdAt: '2026-06-12 09:30:00'
  },
  {
    id: 'notif005',
    type: 'system',
    title: '系统更新通知',
    content: '拖轮调派系统已更新至V2.1.0版本，新增语音备注功能',
    read: true,
    createdAt: '2026-06-11 20:00:00'
  },
  {
    id: 'notif006',
    type: 'task',
    title: '任务完成',
    content: '任务 TK20260612004 已全部完成，油耗200升',
    taskId: 'task004',
    read: true,
    createdAt: '2026-06-12 08:45:00'
  },
  {
    id: 'notif007',
    type: 'task',
    title: '任务取消',
    content: '任务 TK20260612005 已取消，原因：天气原因',
    taskId: 'task005',
    read: true,
    createdAt: '2026-06-12 12:00:00'
  },
  {
    id: 'notif008',
    type: 'system',
    title: '交接班提醒',
    content: '距离您的交接班还有30分钟，请确认待办事项',
    read: true,
    createdAt: '2026-06-12 07:30:00'
  }
]

export const getUnreadCount = (): number => {
  return mockNotifications.filter(n => !n.read).length
}

export const markAsRead = (id: string): void => {
  const notif = mockNotifications.find(n => n.id === id)
  if (notif) notif.read = true
}

export const markAllAsRead = (): void => {
  mockNotifications.forEach(n => { n.read = true })
}
