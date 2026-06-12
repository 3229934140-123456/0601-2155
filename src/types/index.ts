export type UserRole = 'dispatcher' | 'captain'

export type TaskStatus = 'pending' | 'accepted' | 'inProgress' | 'completed' | 'cancelled'

export type TaskNodeType = 'departure' | 'arrival' | 'berthing' | 'completed'

export interface User {
  id: string
  name: string
  role: UserRole
  phone: string
  avatar?: string
}

export interface Ship {
  id: string
  name: string
  imo: string
  tonnage: number
  length: number
  width: number
  flag: string
}

export interface Berth {
  id: string
  name: string
  code: string
  location: string
  coordinates: {
    latitude: number
    longitude: number
  }
}

export interface Tugboat {
  id: string
  name: string
  status: 'idle' | 'working' | 'maintenance'
  power: number
  captainId?: string
  captainName?: string
}

export interface TaskNode {
  id: string
  type: TaskNodeType
  name: string
  time?: string
  remark?: string
  fuelConsumption?: number
  photos?: string[]
  voiceNote?: string
  completed: boolean
}

export interface Task {
  id: string
  taskNo: string
  type: 'arrival' | 'departure' | 'shifting'
  typeName: string
  status: TaskStatus
  statusName: string
  ship: Ship
  berthFrom?: Berth
  berthTo: Berth
  tugboatCount: number
  assignedTugboats: Tugboat[]
  scheduledTime: string
  actualStartTime?: string
  actualEndTime?: string
  dispatcherId: string
  dispatcherName: string
  description?: string
  nodes: TaskNode[]
  fuelConsumption?: number
  abnormalDescription?: string
  createdAt: string
  updatedAt: string
}

export interface Notification {
  id: string
  type: 'task' | 'system' | 'alert'
  title: string
  content: string
  taskId?: string
  read: boolean
  createdAt: string
}

export interface HandoverRecord {
  id: string
  fromUserId: string
  fromUserName: string
  toUserId: string
  toUserName: string
  pendingTasks: string[]
  remarks: string
  status: 'pending' | 'confirmed'
  handoverTime: string
  confirmTime?: string
}

export interface Statistics {
  totalTasks: number
  completedTasks: number
  inProgressTasks: number
  totalWorkingHours: number
  totalFuelConsumption: number
}
