import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const mime = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  js: 'application/javascript',
  json: 'application/json',
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
  woff2: 'font/woff2',
  mp4: 'video/mp4',
  xml: 'application/xml',
  txt: 'text/plain',
}
export function serve(port = 4173) {
  return http
    .createServer((req, res) => {
      const name = new URL(req.url, 'http://localhost').pathname
        .replace(/^\/nar-portfolio\//, '/')
        .replace(/\/$/, '/index.html')
        .slice(1)
      const ext = path.extname(name).slice(1)
      const ok =
        mime[ext] &&
        /^[a-z0-9_./-]+$/i.test(name) &&
        !name.includes('..') &&
        fs.statSync(name, { throwIfNoEntry: false })?.isFile()
      res.writeHead(ok ? 200 : 404, {
        'Content-Type': ok ? mime[ext] : 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      })
      fs.createReadStream(ok ? name : '404.html').pipe(res)
    })
    .listen(port, '127.0.0.1')
}
if (import.meta.main) {
  serve()
  console.log('http://127.0.0.1:4173/')
}
