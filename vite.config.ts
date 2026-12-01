import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import fs from 'node:fs'
import path from 'node:path'

function localDbPlugin(): Plugin {
  const dbFile = path.resolve(process.cwd(), 'data_store.json')

  const readDb = () => {
    try {
      if (fs.existsSync(dbFile)) {
        return JSON.parse(fs.readFileSync(dbFile, 'utf-8'))
      }
    } catch (e) {
      console.error('Error reading data_store.json:', e)
    }
    return { profiles: [], sessions: [], records: [] }
  }

  const writeDb = (data: any) => {
    try {
      fs.writeFileSync(dbFile, JSON.stringify(data, null, 2), 'utf-8')
    } catch (e) {
      console.error('Error writing data_store.json:', e)
    }
  }

  return {
    name: 'local-db-sync',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/api/db') {
          if (req.method === 'GET') {
            const data = readDb()
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(data))
            return
          }
          if (req.method === 'POST') {
            let body = ''
            req.on('data', chunk => {
              body += chunk
            })
            req.on('end', () => {
              try {
                const parsed = JSON.parse(body)
                writeDb(parsed)
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ success: true }))
              } catch {
                res.statusCode = 400
                res.end(JSON.stringify({ error: 'Invalid JSON' }))
              }
            })
            return
          }
        }
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localDbPlugin()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
})
