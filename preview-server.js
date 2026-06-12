const http = require('http')
const fs = require('fs')
const path = require('path')
const url = require('url')

const PORT = process.env.PORT || 10086
const DIST_DIR = path.join(__dirname, 'dist')

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'application/font-woff',
  '.woff2': 'application/font-woff2',
  '.ttf': 'application/font-ttf',
  '.eot': 'application/vnd.ms-fontobject'
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url)
  let pathname = parsedUrl.pathname

  if (pathname === '/') {
    pathname = '/index.html'
  }

  const filePath = path.join(DIST_DIR, pathname)
  const extname = String(path.extname(filePath)).toLowerCase()
  const contentType = MIME_TYPES[extname] || 'application/octet-stream'

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        fs.readFile(path.join(DIST_DIR, 'index.html'), (err, fallbackContent) => {
          if (err) {
            res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
            res.end('<h1>404 Not Found</h1><p>请先执行 npm run build:h5 构建项目</p>')
          } else {
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
            res.end(fallbackContent, 'utf-8')
          }
        })
      } else {
        res.writeHead(500)
        res.end(`Server Error: ${error.code}`)
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType })
      res.end(content, 'utf-8')
    }
  })
})

server.listen(PORT, () => {
  console.log(`\n🚀 预览服务器已启动`)
  console.log(`📱 本地预览: http://localhost:${PORT}`)
  console.log(`🌐 网络预览: http://127.0.0.1:${PORT}`)
  console.log(`\n📦 如需构建项目，请执行: npm run build:h5`)
  console.log(`\n`)
})
