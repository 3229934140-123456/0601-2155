export default defineAppConfig({
  pages: [
    'pages/task-hall/index',
    'pages/channel-map/index',
    'pages/execution/index',
    'pages/handover/index',
    'pages/notifications/index',
    'pages/task-detail/index',
    'pages/create-task/index',
    'pages/report-node/index',
    'pages/handover-detail/index',
    'pages/history/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#1E4D8C',
    navigationBarTitleText: '拖轮调派系统',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F5F7FA'
  },
  tabBar: {
    color: '#86909C',
    selectedColor: '#1E4D8C',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/task-hall/index',
        text: '任务大厅'
      },
      {
        pagePath: 'pages/channel-map/index',
        text: '航道地图'
      },
      {
        pagePath: 'pages/execution/index',
        text: '执行记录'
      },
      {
        pagePath: 'pages/handover/index',
        text: '交接班'
      },
      {
        pagePath: 'pages/notifications/index',
        text: '消息通知'
      }
    ]
  }
})
