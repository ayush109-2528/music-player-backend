const express = require('express')
const { supabase } = require('../lib/supabase')
const router = express.Router()

// GET /api/playlists
router.get('/', async (req, res) => {
  try {
    const userId = req.query.user_id
    const { data, error } = await supabase
      .from('playlists')
      .select(`
        *,
        playlist_tracks (
          cms_tracks (
            title, artist, thumbnail, duration
          )
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    res.json({ playlists: data || [] })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST /api/playlists
router.post('/', async (req, res) => {
  try {
    const { name, description, track_ids, user_id } = req.body
    
    const { data, error } = await supabase
      .from('playlists')
      .insert({
        name: name.trim(),
        description: description?.trim(),
        user_id,
        track_count: track_ids?.length || 0
      })
      .select()
      .single()
    
    if (error) throw error

    if (track_ids?.length > 0) {
      const playlistTracks = track_ids.map((track_id, index) => ({
        playlist_id: data.id,
        track_id,
        position: index
      }))
      await supabase.from('playlist_tracks').insert(playlistTracks)
    }

    res.status(201).json({ playlist: data })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
