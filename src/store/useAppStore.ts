import { create } from 'zustand'
import type { UserRole, Task, Notification, HandoverRecord } from '@/types'
import { mockTasks } from '@/data/tasks'
import { mockNotifications } from '@/data/notifications'
import { mockHandoverRecords } from '@/data/handover'

interface AppState {
  userRole: UserRole
  userName: string
  tasks: Task[]
  notifications: Notification[]
  handoverRecords: HandoverRecord[]
  setUserRole: (role: UserRole) => void
  updateTaskStatus: (taskId: string, status: Task['status']) => void
  acceptTask: (taskId: string, captainName: string) => void
  completeNode: (taskId: string, nodeId: string, data: Partial<Task['nodes'][0]>) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  addTask: (task: Task) => void
  getUnreadCount: () => number
  createHandover: (record: Omit<HandoverRecord, 'id' | 'handoverTime' | 'status'>) => void
  confirmHandover: (handoverId: string) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  userRole: 'captain',
  userName: '张船长',
  tasks: [...mockTasks],
  notifications: [...mockNotifications],
  handoverRecords: [...mockHandoverRecords],

  setUserRole: (role: UserRole) => {
    set({
      userRole: role,
      userName: role === 'captain' ? '张船长' : '王调度'
    })
  },

  updateTaskStatus: (taskId: string, status: Task['status']) => {
    const statusMap: Record<string, string> = {
      pending: '待接单',
      accepted: '已接单',
      inProgress: '进行中',
      completed: '已完成',
      cancelled: '已取消'
    }
    set(state => ({
      tasks: state.tasks.map(task =>
        task.id === taskId
          ? { ...task, status, statusName: statusMap[status], updatedAt: new Date().toISOString() }
          : task
      )
    }))
  },

  acceptTask: (taskId: string, captainName: string) => {
    set(state => ({
      tasks: state.tasks.map(task => {
        if (task.id === taskId) {
          return {
            ...task,
            status: 'accepted',
            statusName: '已接单',
            assignedTugboats: [
              ...task.assignedTugboats,
              { id: 't1', name: '港拖01', status: 'working', power: 3000, captainName }
            ],
            updatedAt: new Date().toISOString()
          }
        }
        return task
      })
    }))
  },

  completeNode: (taskId: string, nodeId: string, data: Partial<Task['nodes'][0]>) => {
    set(state => ({
      tasks: state.tasks.map(task => {
        if (task.id === taskId) {
          const nodes = task.nodes.map(node =>
            node.id === nodeId
              ? { ...node, ...data, completed: true, time: data.time || new Date().toLocaleString() }
              : node
          )
          const allCompleted = nodes.every(n => n.completed)
          const totalFuel = nodes.reduce((sum, n) => sum + (n.fuelConsumption || 0), 0)
          return {
            ...task,
            nodes,
            status: allCompleted ? 'completed' : 'inProgress',
            statusName: allCompleted ? '已完成' : '进行中',
            fuelConsumption: totalFuel,
            actualStartTime: task.actualStartTime || nodes[0]?.time,
            actualEndTime: allCompleted ? new Date().toLocaleString() : task.actualEndTime,
            updatedAt: new Date().toISOString()
          }
        }
        return task
      })
    }))
  },

  markNotificationRead: (id: string) => {
    set(state => ({
      notifications: state.notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      )
    }))
  },

  markAllNotificationsRead: () => {
    set(state => ({
      notifications: state.notifications.map(n => ({ ...n, read: true }))
    }))
  },

  addTask: (task: Task) => {
    set(state => ({
      tasks: [task, ...state.tasks]
    }))
  },

  getUnreadCount: () => {
    return get().notifications.filter(n => !n.read).length
  },

  createHandover: (record) => {
    const newRecord: HandoverRecord = {
      ...record,
      id: `h${Date.now()}`,
      handoverTime: new Date().toLocaleString(),
      status: 'pending'
    }
    set(state => ({
      handoverRecords: [newRecord, ...state.handoverRecords],
      notifications: [
        {
          id: `n${Date.now()}`,
          type: 'system',
          title: '新的交接记录',
          content: `${record.fromUserName} 向 ${record.toUserName} 发起了交接班，涉及 ${record.pendingTasks.length} 项任务`,
          read: false,
          createdAt: new Date().toLocaleString()
        },
        ...state.notifications
      ]
    }))
  },

  confirmHandover: (handoverId: string) => {
    set(state => ({
      handoverRecords: state.handoverRecords.map(record =>
        record.id === handoverId
          ? { ...record, status: 'confirmed', confirmTime: new Date().toLocaleString() }
          : record
      ),
      notifications: [
        {
          id: `n${Date.now()}`,
          type: 'system',
          title: '交接已确认',
          content: '交接班已确认完成',
          read: false,
          createdAt: new Date().toLocaleString()
        },
        ...state.notifications
      ]
    }))
  }
}))
