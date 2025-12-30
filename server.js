require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')

// Import routes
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

// ✅ ROUTES (MUST BE BEFORE 404)
app.use('/api/genres', genreRoutes)
app.use('/api/tracks', trackRoutes)
app.use('/api/playlists', playlistRoutes)
app.use('/api/auth', authRoutes)

// ✅ HEALTH CHECK
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  })
})

// ✅ ROOT ROUTE - THIS FIXES 404!
app.get('/', (req, res) => {
  const baseUrl = process.env.API_URL || `http://localhost:${PORT}`
  res.json({ 
    message: '🎵 Music CMS Backend API v1.0.0',
    baseUrl,
    endpoints: {
      health: `${baseUrl}/health`,
      genres: `${baseUrl}/api/genres`,
      tracks: `${baseUrl}/api/tracks`,
      playlists: `${baseUrl}/api/playlists`,
      auth: `${baseUrl}/api/auth/login`
    },
    status: '🟢 LIVE'
  })
})

// ✅ 404 HANDLER - LAST!
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found', 
    path: req.originalUrl,
    available: ['/', '/health', '/api/genres', '/api/tracks']
  })
})

const server = app.listen(PORT, () => {
  const baseUrl = process.env.API_URL || `http://localhost:${PORT}`
  console.log(`🎵 Music CMS Backend: ${baseUrl}`)
  console.log(`📊 Health: ${baseUrl}/health`)
  console.log(`🔗 Root: ${baseUrl}/`)
})
