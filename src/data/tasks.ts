import type { Task, Tugboat, Ship, Berth } from '@/types'

export const mockShips: Ship[] = [
  { id: 's1', name: '中远之星', imo: 'IMO9876543', tonnage: 50000, length: 250, width: 32, flag: '中国' },
  { id: 's2', name: '太平洋号', imo: 'IMO9876544', tonnage: 35000, length: 200, width: 28, flag: '巴拿马' },
  { id: 's3', name: '大西洋轮', imo: 'IMO9876545', tonnage: 75000, length: 280, width: 38, flag: '利比里亚' },
  { id: 's4', name: '东方明珠', imo: 'IMO9876546', tonnage: 45000, length: 230, width: 30, flag: '中国香港' },
  { id: 's5', name: '丝绸之路', imo: 'IMO9876547', tonnage: 60000, length: 260, width: 35, flag: '新加坡' }
]

export const mockBerths: Berth[] = [
  { id: 'b1', name: '1号泊位', code: 'B001', location: '东港区', coordinates: { latitude: 31.2304, longitude: 121.4737 } },
  { id: 'b2', name: '2号泊位', code: 'B002', location: '东港区', coordinates: { latitude: 31.2310, longitude: 121.4740 } },
  { id: 'b3', name: '3号泊位', code: 'B003', location: '西港区', coordinates: { latitude: 31.2320, longitude: 121.4750 } },
  { id: 'b4', name: '4号泊位', code: 'B004', location: '西港区', coordinates: { latitude: 31.2330, longitude: 121.4760 } },
  { id: 'b5', name: '5号泊位', code: 'B005', location: '南港区', coordinates: { latitude: 31.2340, longitude: 121.4770 } }
]

export const mockTugboats: Tugboat[] = [
  { id: 't1', name: '港拖01', status: 'idle', power: 3000, captainName: '张船长' },
  { id: 't2', name: '港拖02', status: 'working', power: 3200, captainName: '李船长' },
  { id: 't3', name: '港拖03', status: 'idle', power: 2800, captainName: '王船长' },
  { id: 't4', name: '港拖04', status: 'maintenance', power: 3500, captainName: '赵船长' },
  { id: 't5', name: '港拖05', status: 'idle', power: 3200, captainName: '刘船长' }
]

export const mockTasks: Task[] = [
  {
    id: 'task001',
    taskNo: 'TK20260612001',
    type: 'arrival',
    typeName: '进港靠泊',
    status: 'pending',
    statusName: '待接单',
    ship: mockShips[0],
    berthTo: mockBerths[0],
    tugboatCount: 2,
    assignedTugboats: [],
    scheduledTime: '2026-06-12 14:30:00',
    dispatcherId: 'd1',
    dispatcherName: '王调度',
    description: '中远之星进港靠泊1号泊位，请安排2艘拖轮协助',
    nodes: [
      { id: 'n1', type: 'departure', name: '拖轮出发', completed: false },
      { id: 'n2', type: 'arrival', name: '到达现场', completed: false },
      { id: 'n3', type: 'berthing', name: '开始带缆', completed: false },
      { id: 'n4', type: 'completed', name: '靠泊完成', completed: false }
    ],
    createdAt: '2026-06-12 10:00:00',
    updatedAt: '2026-06-12 10:00:00'
  },
  {
    id: 'task002',
    taskNo: 'TK20260612002',
    type: 'departure',
    typeName: '离泊出港',
    status: 'accepted',
    statusName: '已接单',
    ship: mockShips[1],
    berthFrom: mockBerths[1],
    berthTo: mockBerths[1],
    tugboatCount: 1,
    assignedTugboats: [mockTugboats[1]],
    scheduledTime: '2026-06-12 15:00:00',
    dispatcherId: 'd1',
    dispatcherName: '王调度',
    description: '太平洋号离泊出港，需要1艘拖轮协助解缆',
    nodes: [
      { id: 'n1', type: 'departure', name: '拖轮出发', completed: true, time: '2026-06-12 14:50:00' },
      { id: 'n2', type: 'arrival', name: '到达现场', completed: false },
      { id: 'n3', type: 'berthing', name: '开始解缆', completed: false },
      { id: 'n4', type: 'completed', name: '离港完成', completed: false }
    ],
    createdAt: '2026-06-12 09:30:00',
    updatedAt: '2026-06-12 14:50:00'
  },
  {
    id: 'task003',
    taskNo: 'TK20260612003',
    type: 'shifting',
    typeName: '移泊作业',
    status: 'inProgress',
    statusName: '进行中',
    ship: mockShips[2],
    berthFrom: mockBerths[2],
    berthTo: mockBerths[3],
    tugboatCount: 3,
    assignedTugboats: [mockTugboats[0], mockTugboats[2], mockTugboats[4]],
    scheduledTime: '2026-06-12 10:00:00',
    actualStartTime: '2026-06-12 09:45:00',
    dispatcherId: 'd2',
    dispatcherName: '李调度',
    description: '大西洋轮从3号泊位移至4号泊位，需要3艘拖轮',
    nodes: [
      { id: 'n1', type: 'departure', name: '拖轮出发', completed: true, time: '2026-06-12 09:30:00' },
      { id: 'n2', type: 'arrival', name: '到达现场', completed: true, time: '2026-06-12 09:45:00', remark: '准时到达' },
      { id: 'n3', type: 'berthing', name: '移泊作业中', completed: false },
      { id: 'n4', type: 'completed', name: '移泊完成', completed: false }
    ],
    fuelConsumption: 150,
    createdAt: '2026-06-12 08:00:00',
    updatedAt: '2026-06-12 09:45:00'
  },
  {
    id: 'task004',
    taskNo: 'TK20260612004',
    type: 'arrival',
    typeName: '进港靠泊',
    status: 'completed',
    statusName: '已完成',
    ship: mockShips[3],
    berthTo: mockBerths[4],
    tugboatCount: 2,
    assignedTugboats: [mockTugboats[0], mockTugboats[2]],
    scheduledTime: '2026-06-12 08:00:00',
    actualStartTime: '2026-06-12 07:50:00',
    actualEndTime: '2026-06-12 08:45:00',
    dispatcherId: 'd1',
    dispatcherName: '王调度',
    description: '东方明珠进港靠泊5号泊位',
    nodes: [
      { id: 'n1', type: 'departure', name: '拖轮出发', completed: true, time: '2026-06-12 07:30:00' },
      { id: 'n2', type: 'arrival', name: '到达现场', completed: true, time: '2026-06-12 07:50:00' },
      { id: 'n3', type: 'berthing', name: '开始带缆', completed: true, time: '2026-06-12 08:00:00' },
      { id: 'n4', type: 'completed', name: '靠泊完成', completed: true, time: '2026-06-12 08:45:00', fuelConsumption: 200 }
    ],
    fuelConsumption: 200,
    createdAt: '2026-06-11 20:00:00',
    updatedAt: '2026-06-12 08:45:00'
  },
  {
    id: 'task005',
    taskNo: 'TK20260612005',
    type: 'departure',
    typeName: '离泊出港',
    status: 'cancelled',
    statusName: '已取消',
    ship: mockShips[4],
    berthFrom: mockBerths[0],
    berthTo: mockBerths[0],
    tugboatCount: 2,
    assignedTugboats: [],
    scheduledTime: '2026-06-12 16:00:00',
    dispatcherId: 'd2',
    dispatcherName: '李调度',
    description: '丝绸之路离泊出港，由于天气原因取消',
    nodes: [
      { id: 'n1', type: 'departure', name: '拖轮出发', completed: false },
      { id: 'n2', type: 'arrival', name: '到达现场', completed: false },
      { id: 'n3', type: 'berthing', name: '开始解缆', completed: false },
      { id: 'n4', type: 'completed', name: '离港完成', completed: false }
    ],
    createdAt: '2026-06-12 07:00:00',
    updatedAt: '2026-06-12 12:00:00'
  },
  {
    id: 'task006',
    taskNo: 'TK20260611001',
    type: 'arrival',
    typeName: '进港靠泊',
    status: 'completed',
    statusName: '已完成',
    ship: mockShips[0],
    berthTo: mockBerths[1],
    tugboatCount: 2,
    assignedTugboats: [mockTugboats[1], mockTugboats[3]],
    scheduledTime: '2026-06-11 10:00:00',
    actualStartTime: '2026-06-11 09:55:00',
    actualEndTime: '2026-06-11 10:50:00',
    dispatcherId: 'd1',
    dispatcherName: '王调度',
    description: '中远之星进港靠泊2号泊位',
    nodes: [
      { id: 'n1', type: 'departure', name: '拖轮出发', completed: true, time: '2026-06-11 09:35:00' },
      { id: 'n2', type: 'arrival', name: '到达现场', completed: true, time: '2026-06-11 09:55:00' },
      { id: 'n3', type: 'berthing', name: '开始带缆', completed: true, time: '2026-06-11 10:00:00' },
      { id: 'n4', type: 'completed', name: '靠泊完成', completed: true, time: '2026-06-11 10:50:00', fuelConsumption: 180 }
    ],
    fuelConsumption: 180,
    createdAt: '2026-06-11 08:00:00',
    updatedAt: '2026-06-11 10:50:00'
  },
  {
    id: 'task007',
    taskNo: 'TK20260611002',
    type: 'shifting',
    typeName: '移泊作业',
    status: 'completed',
    statusName: '已完成',
    ship: mockShips[1],
    berthFrom: mockBerths[3],
    berthTo: mockBerths[2],
    tugboatCount: 2,
    assignedTugboats: [mockTugboats[0], mockTugboats[4]],
    scheduledTime: '2026-06-11 14:00:00',
    actualStartTime: '2026-06-11 13:55:00',
    actualEndTime: '2026-06-11 14:40:00',
    dispatcherId: 'd2',
    dispatcherName: '李调度',
    description: '太平洋号从4号泊位移至3号泊位',
    nodes: [
      { id: 'n1', type: 'departure', name: '拖轮出发', completed: true, time: '2026-06-11 13:35:00' },
      { id: 'n2', type: 'arrival', name: '到达现场', completed: true, time: '2026-06-11 13:55:00' },
      { id: 'n3', type: 'berthing', name: '移泊作业中', completed: true, time: '2026-06-11 14:00:00' },
      { id: 'n4', type: 'completed', name: '移泊完成', completed: true, time: '2026-06-11 14:40:00', fuelConsumption: 160 }
    ],
    fuelConsumption: 160,
    abnormalDescription: '作业过程中遇到轻微水流，需加大马力',
    createdAt: '2026-06-11 10:00:00',
    updatedAt: '2026-06-11 14:40:00'
  },
  {
    id: 'task008',
    taskNo: 'TK20260610001',
    type: 'departure',
    typeName: '离泊出港',
    status: 'completed',
    statusName: '已完成',
    ship: mockShips[2],
    berthFrom: mockBerths[4],
    berthTo: mockBerths[4],
    tugboatCount: 3,
    assignedTugboats: [mockTugboats[1], mockTugboats[2], mockTugboats[3]],
    scheduledTime: '2026-06-10 09:00:00',
    actualStartTime: '2026-06-10 08:50:00',
    actualEndTime: '2026-06-10 09:55:00',
    dispatcherId: 'd1',
    dispatcherName: '王调度',
    description: '大西洋轮离泊出港',
    nodes: [
      { id: 'n1', type: 'departure', name: '拖轮出发', completed: true, time: '2026-06-10 08:30:00' },
      { id: 'n2', type: 'arrival', name: '到达现场', completed: true, time: '2026-06-10 08:50:00' },
      { id: 'n3', type: 'berthing', name: '开始解缆', completed: true, time: '2026-06-10 09:00:00' },
      { id: 'n4', type: 'completed', name: '离港完成', completed: true, time: '2026-06-10 09:55:00', fuelConsumption: 280 }
    ],
    fuelConsumption: 280,
    createdAt: '2026-06-09 18:00:00',
    updatedAt: '2026-06-10 09:55:00'
  }
]

export const getTaskById = (id: string): Task | undefined => {
  return mockTasks.find(task => task.id === id)
}

export const getTasksByStatus = (status?: string): Task[] => {
  if (!status || status === 'all') return mockTasks
  return mockTasks.filter(task => task.status === status)
}
