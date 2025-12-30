const express = require('express')
const multer = require('multer')
const supabase = require('../lib/supabase')
const router = express.Router()

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB
})

// GET /api/tracks - List tracks with genre join
router.get('/', async (req, res) => {
  try {
    const { genre_id, search } = req.query
    
    let query = supabase
      .from('tracks')
      .select('*, genres(name, color)')
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (genre_id) query = query.eq('genre_id', genre_id)
    if (search) query = query.ilike('title', `%${search}%`)

    const { data, error } = await query
    if (error) return res.status(400).json({ error: error.message })
    res.json(data || [])
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST /api/tracks - Upload track + thumbnail
router.post('/', upload.fields([
  { name: 'audio', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title, artist, genre_id } = req.body
    const audioFile = req.files.audio?.[0]
    const thumbnailFile = req.files.thumbnail?.[0]

    if (!audioFile) return res.status(400).json({ error: 'Audio file required' })

    // Upload audio file
    const audioPath = `${Date.now()}-${audioFile.originalname}`
    const { error: audioError } = await supabase.storage
      .from('audio-files')
      .upload(audioPath, Buffer.from(audioFile.buffer), { upsert: true })
    
    if (audioError) throw audioError

    // Upload thumbnail (optional)
    let thumbnailPath = null
    if (thumbnailFile) {
      thumbnailPath = `${Date.now()}-${thumbnailFile.originalname}`
      await supabase.storage
        .from('audio-files')
        .upload(thumbnailPath, Buffer.from(thumbnailFile.buffer))
    }

    // Save track metadata
    const { data, error } = await supabase
      .from('tracks')
      .insert({
        title: title || audioFile.originalname.replace(/\.[^/.]+$/, ''),
        artist: artist || 'Unknown Artist',
        audio_path: audioPath,
        thumbnail: thumbnailPath,
        genre_id: genre_id || null,
        duration: 180, // Updated by frontend player
        is_active: true
      })
      .select()
      .single()

    if (error) throw error
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// DELETE /api/tracks/:id - Soft delete
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    
    const { data, error } = await supabase
      .from('tracks')
      .update({ is_active: false })
      .eq('id', id)
      .select()
      .single()
    
    if (error) return res.status(400).json({ error: error.message })
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
