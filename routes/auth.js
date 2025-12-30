const express = require('express')
const jwt = require('jsonwebtoken')
const { supabase } = require('../lib/supabase')
const router = express.Router()

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) throw error
    
    const token = jwt.sign(
      { user_id: data.user.id, email: data.user.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    )

    res.json({
      token,
      user: {
        id: data.user.id,
        email: data.user.email
      }
    })
  } catch (error) {
    res.status(401).json({ error: 'Invalid credentials' })
  }
})

module.exports = router
