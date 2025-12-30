require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')

const genreRoutes = require('./routes/genres')
const trackRoutes = require('./routes/tracks')
const playlistRoutes = require('./routes/playlists')
const authRoutes = require('./routes/auth')

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(helmet())
app.use(cors({ origin: '*' }))
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(morgan('combined'))

// Routes (ORDER MATTERS - before 404)
app.use('/api/genres', genreRoutes)
app.use('/api/tracks', trackRoutes)
app.use('/api/playlists', playlistRoutes)
app.use('/api/auth', authRoutes)

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  })
})

// ✅ FIXED 404 Handler - Use regex instead of '*'
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found', 
    path: req.originalUrl 
  })
})

app.get('/', (req, res) => {
  res.json({ 
    message: '🎵 Music CMS Backend API',
    version: '1.0.0',
    baseUrl: process.env.API_URL || `http://localhost:${PORT}`,
    endpoints: {
      health: '/health',
      genres: '/api/genres',
      tracks: '/api/tracks',
      playlists: '/api/playlists',
      auth: '/api/auth/login'
    }
  })
})
// ✅ 404 handler (LAST)
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found', 
    path: req.originalUrl 
  })
})

app.listen(PORT, () => {
  const baseUrl = process.env.API_URL || `http://localhost:${PORT}`
  console.log(`🎵 Music CMS Backend: ${baseUrl}`)
  console.log(`📊 Health: ${baseUrl}/health`)
})