const express = require('express')
const supabase = require('../lib/supabase')
const router = express.Router()

// GET /api/genres - List all active genres
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('genres')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true })
    
    if (error) return res.status(400).json({ error: error.message })
    res.json(data || [])
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST /api/genres - Create genre
router.post('/', async (req, res) => {
  try {
    const { name, color } = req.body
    
    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Name must be 2+ characters' })
    }

    const { data, error } = await supabase
      .from('genres')
      .insert({
        name: name.trim(),
        color: color || '#8b5cf6',
        is_active: true
      })
      .select()
      .single()
    
    if (error) return res.status(400).json({ error: error.message })
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// PUT /api/genres/:id - Update genre
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { name, color } = req.body
    
    const { data, error } = await supabase
      .from('genres')
      .update({ 
        name: name?.trim(),
        color: color || '#8b5cf6'
      })
      .eq('id', id)
      .eq('is_active', true)
      .select()
      .single()
    
    if (error) return res.status(400).json({ error: error.message })
    if (!data) return res.status(404).json({ error: 'Genre not found' })
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// DELETE /api/genres/:id - Soft delete
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    
    const { data, error } = await supabase
      .from('genres')
      .update({ is_active: false })
      .eq('id', id)
      .select()
      .single()
    
    if (error) return res.status(400).json({ error: error.message })
    if (!data) return res.status(404).json({ error: 'Genre not found' })
    res.json({ success: true, message: 'Genre soft deleted' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
