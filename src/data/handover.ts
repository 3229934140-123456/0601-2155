import type { HandoverRecord, Statistics } from '@/types'

export const mockHandoverRecords: HandoverRecord[] = [
  {
    id: 'h001',
    fromUserId: 'u1',
    fromUserName: '张船长',
    toUserId: 'u2',
    toUserName: '李船长',
    pendingTasks: ['task002', 'task003'],
    remarks: 'task002预计15:00开始，task003进行中请注意油耗',
    status: 'confirmed',
    handoverTime: '2026-06-12 08:00:00',
    confirmTime: '2026-06-12 08:05:00'
  },
  {
    id: 'h002',
    fromUserId: 'u2',
    fromUserName: '李船长',
    toUserId: 'u1',
    toUserName: '张船长',
    pendingTasks: ['task006', 'task007'],
    remarks: 'task007有异常说明，请注意查看',
    status: 'confirmed',
    handoverTime: '2026-06-11 20:00:00',
    confirmTime: '2026-06-11 20:10:00'
  },
  {
    id: 'h003',
    fromUserId: 'u3',
    fromUserName: '王调度',
    toUserId: 'u4',
    toUserName: '赵调度',
    pendingTasks: ['task001', 'task005'],
    remarks: 'task005已取消，task001待接单请跟进',
    status: 'pending',
    handoverTime: '2026-06-12 16:00:00'
  }
]

export const mockStatistics: Statistics = {
  totalTasks: 28,
  completedTasks: 23,
  inProgressTasks: 3,
  totalWorkingHours: 126.5,
  totalFuelConsumption: 4580
}

export const getMonthlyStatistics = (): { date: string; tasks: number; fuel: number }[] => {
  return [
    { date: '06-06', tasks: 4, fuel: 620 },
    { date: '06-07', tasks: 5, fuel: 780 },
    { date: '06-08', tasks: 3, fuel: 450 },
    { date: '06-09', tasks: 6, fuel: 920 },
    { date: '06-10', tasks: 4, fuel: 680 },
    { date: '06-11', tasks: 3, fuel: 520 },
    { date: '06-12', tasks: 3, fuel: 610 }
  ]
}
