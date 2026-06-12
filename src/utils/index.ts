export const formatTime = (timeStr: string): string => {
  if (!timeStr) return '--'
  const date = new Date(timeStr)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${month}-${day} ${hours}:${minutes}`
}

export const formatDateTime = (timeStr: string): string => {
  if (!timeStr) return '--'
  const date = new Date(timeStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    pending: '#F39C12',
    accepted: '#00A8E8',
    inProgress: '#3498DB',
    completed: '#2ECC71',
    cancelled: '#86909C'
  }
  return colors[status] || '#86909C'
}

export const getStatusBgColor = (status: string): string => {
  const colors: Record<string, string> = {
    pending: 'rgba(243, 156, 18, 0.1)',
    accepted: 'rgba(0, 168, 232, 0.1)',
    inProgress: 'rgba(52, 152, 219, 0.1)',
    completed: 'rgba(46, 204, 113, 0.1)',
    cancelled: 'rgba(134, 144, 156, 0.1)'
  }
  return colors[status] || 'rgba(134, 144, 156, 0.1)'
}

export const calculateDuration = (start?: string, end?: string): string => {
  if (!start || !end) return '--'
  const diff = new Date(end).getTime() - new Date(start).getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  if (hours > 0) {
    return `${hours}小时${minutes}分钟`
  }
  return `${minutes}分钟`
}

export const generateTaskNo = (): string => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  return `TK${year}${month}${day}${random}`
}
