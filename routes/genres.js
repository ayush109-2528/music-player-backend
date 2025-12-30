const express = require('express')
const { supabase } = require('../lib/supabase')
const router = express.Router()

// GET /api/genres
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('genres')
      .select('*')
      .eq('is_active', true)
      .order('name')
    
    if (error) throw error
    res.json({ genres: data || [] })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST /api/genres
router.post('/', async (req, res) => {
  try {
    const { name, color } = req.body
    
    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Name required (min 2 chars)' })
    }

    const { data, error } = await supabase
      .from('genres')
      .insert({ name: name.trim(), color: color || '#3B82F6', is_active: true })
      .select()
      .single()
    
    if (error) throw error
    res.status(201).json({ genre: data })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// DELETE /api/genres/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { error } = await supabase
      .from('genres')
      .update({ is_active: false })
      .eq('id', id)
    
    if (error) throw error
    res.json({ message: 'Genre soft-deleted' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
