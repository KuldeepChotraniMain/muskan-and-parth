const path = require('node:path')
const fs = require('node:fs/promises')
const http = require('node:http')

const root = path.join(__dirname, '..')
const files = [
  'index.html',
  'style.css',
  'app.js',
  'heart.js',
  'opening.js',
  'storybook.js',
  'invitation.js',
  'assets',
]
const types = {
  js: 'text/javascript',
  css: 'text/css',
  html: 'text/html',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  mp3: 'audio/mpeg',
}
function server() {
  return http.createServer(async (req, res) => {
    try {
      const file = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html'
      const mime = types[path.extname(file).slice(1)]
      if (!mime || file.includes('..') || !(files.includes(file) || file.startsWith('assets/'))) {
        res.writeHead(404).end()
        return
      }
      const data = await fs.readFile(path.join(root, file))
      res.writeHead(200, { 'Content-Type': mime }).end(data)
    } catch {
      res.writeHead(404).end()
    }
  })
}
module.exports = { root, files, server }
