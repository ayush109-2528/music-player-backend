const path = require('path')
const fs = require('fs')

// Supported audio formats
const AUDIO_FORMATS = ['mp3', 'wav', 'flac', 'm4a', 'ogg', 'aac']
const IMAGE_FORMATS = ['jpg', 'jpeg', 'png', 'webp', 'gif']

/**
 * Validate file type and size
 */
const validateFile = (file, type = 'audio') => {
  if (!file) throw new Error('No file provided')

  const ext = path.extname(file.originalname).toLowerCase().slice(1)
  
  // Check format
  if (type === 'audio' && !AUDIO_FORMATS.includes(ext)) {
    throw new Error(`Invalid audio format. Supported: ${AUDIO_FORMATS.join(', ')}`)
  }
  
  if (type === 'image' && !IMAGE_FORMATS.includes(ext)) {
    throw new Error(`Invalid image format. Supported: ${IMAGE_FORMATS.join(', ')}`)
  }

  // Check size (100MB max)
  if (file.size > 100 * 1024 * 1024) {
    throw new Error('File too large. Max 100MB')
  }

  return {
    name: file.originalname,
    ext,
    size: file.size,
    mimetype: file.mimetype
  }
}

/**
 * Generate safe filename
 */
const generateFilename = (file, prefix = '') => {
  const timestamp = Date.now()
  const ext = path.extname(file.originalname)
  const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')
  
  return `${prefix}${timestamp}_${safeName}`
}

/**
 * Get file duration (requires ffprobe - optional)
 */
const getAudioDuration = async (filePath) => {
  try {
    const { exec } = require('child_process')
    return new Promise((resolve) => {
      exec(`ffprobe -v quiet -show_entries format=duration -of csv=p=0 "${filePath}"`, 
        (error, stdout) => {
          if (error) return resolve(180) // Default 3min
          resolve(Math.round(parseFloat(stdout)))
        }
      )
    })
  } catch {
    return 180 // Default
  }
}

module.exports = {
  validateFile,
  generateFilename,
  getAudioDuration,
  AUDIO_FORMATS,
  IMAGE_FORMATS
}
