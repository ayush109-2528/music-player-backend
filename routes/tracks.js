const express = require('express')
const multer = require('multer')
const { supabase } = require('../lib/supabase')
const router = express.Router()

// ✅ 100% NATIVE UUID - NO DEPENDENCIES
const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }
})

// GET /api/tracks
router.get('/', async (req, res) => {
  try {
    const { genre, search, limit = 20, page = 1 } = req.query
    const offset = (page - 1) * parseInt(limit)

    let query = supabase
      .from('cms_tracks')
      .select(`
        *,
        genres!inner(name, color)
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (genre) query = query.eq('genre_id', genre)
    if (search) query = query.ilike('title', `%${search}%`)

    const { data, error, count } = await query.range(offset, offset + parseInt(limit) - 1)

    if (error) throw error
    
    res.json({
      tracks: data || [],
      total: count || 0,
      page: parseInt(page),
      limit: parseInt(limit)
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST /api/tracks
router.post('/', upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'audio', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title, artist, genre_id, duration } = req.body
    
    if (!title || !req.files?.audio?.[0]) {
      return res.status(400).json({ error: 'Title and audio file required' })
    }

    const audioFile = req.files.audio[0]
    const thumbFile = req.files.thumbnail?.[0] || null

    const timeStamp = Date.now()
    const audioId = generateId()  // ✅ NATIVE
    const thumbId = thumbFile ? generateId() : null  // ✅ NATIVE

    const ext = audioFile.originalname.split('.').pop()
    const audioPath = `audio/${timeStamp}_${audioId}.${ext}`
    const thumbPath = thumbFile ? `thumbnails/${timeStamp}_${thumbId}.${thumbFile.originalname.split('.').pop()}` : null

    // Upload audio
    const audioUpload = await supabase.storage
      .from('music-cms')
      .upload(audioPath, Buffer.from(audioFile.buffer), { upsert: true })

    if (audioUpload.error) throw audioUpload.error

    // Upload thumbnail (optional)
    if (thumbFile) {
      const thumbUpload = await supabase.storage
        .from('music-cms')
        .upload(thumbPath, Buffer.from(thumbFile.buffer), { upsert: true })
      if (thumbUpload.error) throw thumbUpload.error
    }

    // Save to database
    const { data, error } = await supabase.from('cms_tracks').insert({
      title: title.trim(),
      artist: artist?.trim() || 'Unknown Artist',
      thumbnail: thumbPath,
      audio_path: audioPath,
      genre_id: genre_id || null,
      duration: parseInt(duration) || 180,
      is_active: true
    }).select().single()

    if (error) throw error

    res.status(201).json({ track: data })
  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ error: error.message })
  }
})

// Stream endpoint
router.get('/:id/stream', async (req, res) => {
  try {
    const { id } = req.params
    const { data: track } = await supabase
      .from('cms_tracks')
      .select('audio_path')
      .eq('id', id)
      .eq('is_active', true)
      .single()

    if (!track) return res.status(404).json({ error: 'Track not found' })

    const { data: publicUrl } = supabase.storage
      .from('music-cms')
      .getPublicUrl(track.audio_path)

    res.redirect(publicUrl.data.publicUrl)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
