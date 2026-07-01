import { RATIO_SIZES, STYLES } from './constants'

const DEFAULT_PROVIDER = 'agnes'

let lastRequestTime = 0
const MIN_REQUEST_INTERVAL = 30000

async function waitForRateLimit() {
  const now = Date.now()
  const elapsed = now - lastRequestTime
  if (elapsed < MIN_REQUEST_INTERVAL) {
    const waitTime = MIN_REQUEST_INTERVAL - elapsed
    console.log(`[限流] 等待 ${Math.round(waitTime / 1000)} 秒后再请求`)
    await new Promise(resolve => setTimeout(resolve, waitTime))
  }
  lastRequestTime = Date.now()
}

const CAMERA_MOVEMENTS = [
  'slow dolly forward',
  'tracking shot from left',
  'crane shot rising upward',
  'gentle pan right',
  'subtle zoom in',
  'steadicam walkthrough',
  'parallax scrolling layers',
  'slow push-in towards center'
]

const ATMOSPHERE_TAGS = [
  'ethereal mist floating',
  'soft golden hour light',
  'volumetric god rays',
  'floating dust particles',
  'glowing ambient light',
  'bokeh light particles',
  'atmospheric haze layer'
]

const QUALITY_TAGS = [
  'cinematic composition',
  'film grain texture',
  'anamorphic lens flare',
  'ultra detailed 8K',
  'award winning cinematography',
  'director photography style'
]

function enhancePrompt(prompt, type = 'image') {
  const cameraMovement = CAMERA_MOVEMENTS[Math.floor(Math.random() * CAMERA_MOVEMENTS.length)]
  const atmospheres = ATMOSPHERE_TAGS.slice(0, 2).sort(() => Math.random() - 0.5)
  const qualities = QUALITY_TAGS.slice(0, 2).sort(() => Math.random() - 0.5)
  
  let enhanced = prompt.trim()
  
  if (type === 'video') {
    enhanced = `${prompt}, cinematic video scene, ${cameraMovement}, ${atmospheres.join(', ')}, ${qualities.join(', ')}, smooth motion blur, 24fps film look`
  } else {
    enhanced = `${prompt}, ${atmospheres.join(', ')}, ${qualities.join(', ')}, cinematic lighting, highly detailed`
  }
  
  return enhanced
}

function generateMockVideoUrl(prompt, duration, ratio) {
  const size = RATIO_SIZES[ratio] || RATIO_SIZES['16:9']
  const seed = Math.floor(Math.random() * 1e9)
  const safePrompt = prompt.substring(0, 50)
  const encodedPrompt = encodeURIComponent(safePrompt)
  const coverUrl = `/api/image/prompt/${encodedPrompt}?width=${size.w}&height=${size.h}&seed=${seed}&model=flux&enhance=true&nologo=true`
  const videoUrl = `/api/video/video/${encodedPrompt}?model=seedance&width=${size.w}&height=${size.h}&seed=${seed}`
  
  return {
    url: videoUrl,
    coverUrl,
    duration,
    success: true,
    provider: 'doubao',
    type: 'video',
    isMock: false
  }
}

async function tryVideoProviders(prompt, duration, ratio, onProgress) {
  const size = RATIO_SIZES[ratio] || RATIO_SIZES['16:9']
  const seed = Math.floor(Math.random() * 1e9)
  const safePrompt = prompt.substring(0, 50)
  const encodedPrompt = encodeURIComponent(safePrompt)
  
  const providers = [
    async () => {
      const videoUrl = `/api/video/video/${encodedPrompt}?model=seedance&width=${size.w}&height=${size.h}&seed=${seed}`
      const coverUrl = `/api/image/prompt/${encodedPrompt}?width=${size.w}&height=${size.h}&seed=${seed}&model=flux&enhance=true&nologo=true`
      
      if (onProgress) {
        for (let i = 0; i < 30; i++) {
          await new Promise(resolve => setTimeout(resolve, 500))
          onProgress(Math.min(40 + (i / 30) * 45, 85))
        }
      }
      
      return { url: videoUrl, coverUrl, duration, success: true, provider: 'pollinations', type: 'video', isMock: false }
    },
    async () => {
      const videoUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${size.w}&height=${size.h}&seed=${seed}&model=flux&video=true&motion=true`
      const coverUrl = `/api/image/prompt/${encodedPrompt}?width=${size.w}&height=${size.h}&seed=${seed}&model=flux&enhance=true&nologo=true`
      
      if (onProgress) {
        for (let i = 0; i < 25; i++) {
          await new Promise(resolve => setTimeout(resolve, 400))
          onProgress(Math.min(40 + (i / 25) * 40, 80))
        }
      }
      
      return { url: videoUrl, coverUrl, duration, success: true, provider: 'pollinations-video', type: 'video', isMock: false }
    },
    async () => {
      const coverUrl = `/api/image/prompt/${encodedPrompt}?width=${size.w}&height=${size.h}&seed=${seed}&model=flux&enhance=true&nologo=true`
      
      if (onProgress) {
        for (let i = 0; i < 20; i++) {
          await new Promise(resolve => setTimeout(resolve, 400))
          onProgress(Math.min(40 + (i / 20) * 40, 80))
        }
      }
      
      return { url: coverUrl, coverUrl, duration, success: true, provider: 'image-mock', type: 'video', isMock: true }
    },
  ]
  
  for (let i = 0; i < providers.length; i++) {
    try {
      console.log(`[备用方案] 尝试第${i+1}个视频生成方案`)
      const result = await providers[i]()
      if (result && result.success && result.url) {
        return result
      }
    } catch (error) {
      console.warn(`[备用方案] 第${i+1}个方案失败:`, error.message)
    }
  }
  
  throw new Error('所有视频生成服务均不可用，请稍后重试')
}

const providers = {
  agnes: {
    name: 'Agnes AI',
    type: 'all',
    generate: async (prompt, options) => {
      const { type = 'image', ratio = '16:9', style = 'realistic', duration = 5, onProgress } = options
      
      const size = RATIO_SIZES[ratio] || RATIO_SIZES['16:9']
      const selectedStyle = STYLES.find(s => s.id === style)
      const stylePrompt = selectedStyle ? selectedStyle.prompt : ''
      const fullPrompt = `${prompt}, ${stylePrompt}`
      
      const seed = Math.floor(Math.random() * 1e9)
      const encodedPrompt = encodeURIComponent(fullPrompt)
      
      const AGNES_API_KEY = 'YOUR_API_KEY'
      const BASE_URL = '/api/agnes'
      
      if (type === 'image') {
        try {
          const response = await fetch(`${BASE_URL}/images/generations`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${AGNES_API_KEY}`
            },
            body: JSON.stringify({
              model: 'agnes-image-2.1-flash',
              prompt: fullPrompt,
              size: `${size.w}x${size.h}`
            })
          })
          
          if (response.status === 429) {
            console.warn('[Agnes AI] 请求频率过高(429)，切换到备用方案')
          } else if (response.ok) {
            const data = await response.json()
            if (data.data && data.data[0] && data.data[0].url) {
              return { url: data.data[0].url, success: true, provider: 'agnes', seed, type: 'image' }
            }
          }
        } catch (error) {
          console.warn('Agnes AI图像生成失败，使用备用方案:', error.message)
        }
        
        const fallbackUrl = `/api/image/prompt/${encodedPrompt}?width=${size.w}&height=${size.h}&seed=${seed}&model=flux&enhance=true&nologo=true`
        return { url: fallbackUrl, success: true, provider: 'agnes', seed, type: 'image', isFallback: true }
      } else if (type === 'video') {
        try {
          await waitForRateLimit()
          
          const numFrames = duration === 10 ? 241 : 121
          
          console.log('[Agnes AI] 开始创建视频任务...')
          const createResponse = await fetch(`${BASE_URL}/videos`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${AGNES_API_KEY}`
            },
            body: JSON.stringify({
              model: 'agnes-video-v2.0',
              prompt: fullPrompt,
              width: size.w,
              height: size.h,
              num_frames: numFrames,
              frame_rate: 24
            })
          })
          
          console.log('[Agnes AI] 创建任务响应状态:', createResponse.status)
          
          if (createResponse.status === 503) {
            console.warn('[Agnes AI] 服务器繁忙(503)，立即切换到备用方案')
            return tryVideoProviders(prompt, duration, ratio, onProgress)
          }
          
          if (createResponse.status === 429) {
            console.warn('[Agnes AI] 请求频率过高(429)，立即切换到备用方案')
            return tryVideoProviders(prompt, duration, ratio, onProgress)
          }
          
          if (createResponse.ok) {
            const createData = await createResponse.json()
            console.log('[Agnes AI] 创建任务响应:', JSON.stringify(createData))
            
            const taskId = createData.task_id || createData.id
            
            if (!taskId) {
              console.warn('[Agnes AI] 未获取到task_id:', createData)
            } else {
              let status = 'pending'
              let videoUrl = null
              let coverUrl = null
              let attempts = 0
              const maxAttempts = 120
              const pollInterval = 8000
              
              console.log('[Agnes AI] 开始轮询任务状态，taskId:', taskId)
              
              while (status !== 'completed' && attempts < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, pollInterval))
                
                const checkResponse = await fetch(`${BASE_URL}/videos/${taskId}`, {
                  headers: {
                    'Authorization': `Bearer ${AGNES_API_KEY}`
                  }
                })
                
                if (checkResponse.ok) {
                  const checkData = await checkResponse.json()
                  console.log(`[Agnes AI] 轮询第${attempts+1}次，状态:`, checkData.status)
                  
                  status = checkData.status
                  videoUrl = checkData.video_url || checkData.remixed_from_video_id
                  coverUrl = checkData.cover_url
                  
                  if (onProgress && checkData.progress !== undefined) {
                    onProgress(Math.min(checkData.progress * 0.6 + 40, 90))
                  } else if (onProgress && status === 'processing') {
                    const estimatedProgress = Math.min(40 + (attempts / maxAttempts) * 40, 85)
                    onProgress(estimatedProgress)
                  } else if (onProgress && status === 'completed') {
                    onProgress(90)
                  }
                  
                  if (status === 'failed') {
                    console.error('[Agnes AI] 视频生成失败:', checkData)
                    break
                  }
                } else {
                  console.warn(`[Agnes AI] 轮询第${attempts+1}次失败，状态码:`, checkResponse.status)
                  if (onProgress) {
                    const estimatedProgress = Math.min(40 + (attempts / maxAttempts) * 30, 70)
                    onProgress(estimatedProgress)
                  }
                }
                attempts++
              }
              
              if (videoUrl) {
                console.log('[Agnes AI] 视频生成成功:', videoUrl)
                return {
                  url: videoUrl,
                  coverUrl: coverUrl || `/api/image/prompt/${encodedPrompt}?width=${size.w}&height=${size.h}&seed=${seed}&model=flux&enhance=true&nologo=true`,
                  duration,
                  success: true,
                  provider: 'agnes',
                  type: 'video',
                  isMock: false
                }
              } else {
                console.warn('[Agnes AI] 轮询结束但未获取到视频URL')
              }
            }
          } else {
            const errorData = await createResponse.json().catch(() => null)
            console.error('[Agnes AI] 创建任务失败:', createResponse.status, errorData)
          }
        } catch (error) {
          console.error('Agnes AI视频生成失败，使用备用方案:', error.message, error)
        }
        
        return tryVideoProviders(prompt, duration, ratio, onProgress)
      }
      
      throw new Error('Unsupported generation type')
    }
  },
  
  pollinations: {
    name: 'Pollinations',
    type: 'all',
    generate: async (prompt, options) => {
      const { type = 'image', ratio = '16:9', style = 'realistic', duration = 5 } = options
      
      if (type === 'video') {
        try {
          const size = RATIO_SIZES[ratio] || RATIO_SIZES['16:9']
          const seed = Math.floor(Math.random() * 1e9)
          const safePrompt = prompt.substring(0, 50)
          const encodedPrompt = encodeURIComponent(safePrompt)
          const coverUrl = `/api/image/prompt/${encodedPrompt}?width=${size.w}&height=${size.h}&seed=${seed}&model=flux&enhance=true&nologo=true`
          const videoUrl = `/api/video/video/${encodedPrompt}?model=seedance&width=${size.w}&height=${size.h}&seed=${seed}`
          
          return {
            url: videoUrl,
            coverUrl,
            duration,
            success: true,
            provider: 'pollinations',
            type: 'video',
            isMock: false
          }
        } catch (error) {
          console.warn('Pollinations视频生成失败，使用备用方案:', error.message)
          return generateMockVideoUrl(prompt, duration, ratio)
        }
      } else if (type === 'image') {
        const size = RATIO_SIZES[ratio] || RATIO_SIZES['16:9']
        const selectedStyle = STYLES.find(s => s.id === style)
        const stylePrompt = selectedStyle ? selectedStyle.prompt : ''
        const fullPrompt = `${prompt}, ${stylePrompt}`
        
        const seed = Math.floor(Math.random() * 1e9)
        const encodedPrompt = encodeURIComponent(fullPrompt)
        
        const url = `/api/image/prompt/${encodedPrompt}?width=${size.w}&height=${size.h}&seed=${seed}&model=flux&enhance=true&nologo=true`
        
        return { url, success: true, provider: 'pollinations', seed, type: 'image' }
      }
      
      throw new Error('Unsupported generation type')
    }
  },
  
  zimage: {
    name: 'Z-Image',
    type: 'image',
    generate: async (prompt, options) => {
      const { type = 'image', ratio = '16:9', style = 'realistic' } = options
      
      if (type === 'image') {
        const size = RATIO_SIZES[ratio] || RATIO_SIZES['16:9']
        const selectedStyle = STYLES.find(s => s.id === style)
        const stylePrompt = selectedStyle ? selectedStyle.prompt : ''
        const fullPrompt = `${prompt}, ${stylePrompt}`
        
        const encodedPrompt = encodeURIComponent(fullPrompt)
        
        const url = `https://z-image.me/api/generate?prompt=${encodedPrompt}&width=${size.w}&height=${size.h}&style=${style}`
        
        return { url, success: true, provider: 'zimage', type: 'image' }
      }
      
      throw new Error('Z-Image仅支持图像生成')
    }
  },
  
  doubao: {
    name: '豆包',
    type: 'all',
    generate: async (prompt, options) => {
      const { type = 'image', ratio = '16:9', style = 'realistic', duration = 5 } = options
      
      if (type === 'video') {
        return generateMockVideoUrl(prompt, duration, ratio)
      } else if (type === 'image') {
        const size = RATIO_SIZES[ratio] || RATIO_SIZES['16:9']
        const selectedStyle = STYLES.find(s => s.id === style)
        const stylePrompt = selectedStyle ? selectedStyle.prompt : ''
        const fullPrompt = `${prompt}, ${stylePrompt}`
        
        const seed = Math.floor(Math.random() * 1e9)
        const encodedPrompt = encodeURIComponent(fullPrompt)
        
        const url = `/api/image/prompt/${encodedPrompt}?width=${size.w}&height=${size.h}&seed=${seed}&model=flux&enhance=true&nologo=true`
        
        return { url, success: true, provider: 'doubao', seed, type: 'image' }
      }
      
      throw new Error('Unsupported generation type')
    }
  }
}

export async function generateContent(prompt, options = {}) {
  const { 
    provider = DEFAULT_PROVIDER, 
    type = 'image', 
    ratio = '16:9', 
    style = 'realistic',
    duration = 5,
    history = [],
    onProgress
  } = options
  
  const enhancedPrompt = enhancePrompt(prompt, type)
  console.log('[Prompt增强] 原提示词:', prompt)
  console.log('[Prompt增强] 增强后:', enhancedPrompt)
  
  let providerConfig = providers[provider]
  
  if (!providerConfig) {
    throw new Error(`Unknown provider: ${provider}`)
  }
  
  const supportsType = providerConfig.type === 'all' || 
    (providerConfig.type === 'image' && type === 'image') ||
    (providerConfig.type === 'video' && (type === 'image' || type === 'video'))
  
  if (!supportsType) {
    providerConfig = providers.doubao
  }
  
  return await providerConfig.generate(enhancedPrompt, { type, ratio, style, duration, history, onProgress, originalPrompt: prompt })
}

export async function generateImage(prompt, ratio = '16:9', style = 'realistic') {
  return await generateContent(prompt, { type: 'image', ratio, style })
}

export async function generateVideo(prompt, options = {}) {
  return await generateContent(prompt, { type: 'video', ...options })
}

export async function preloadImage(url, onProgress) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    
    let loaded = false
    let timeoutId = null
    
    const clearTimeouts = () => {
      if (timeoutId) {
        clearTimeout(timeoutId)
        timeoutId = null
      }
    }
    
    img.onload = () => {
      clearTimeouts()
      loaded = true
      if (onProgress) onProgress(100)
      resolve({ url, loaded: true })
    }
    
    img.onerror = () => {
      clearTimeouts()
      reject(new Error('Image load failed'))
    }
    
    timeoutId = setTimeout(() => {
      if (!loaded) {
        clearTimeouts()
        reject(new Error('Image load timeout'))
      }
    }, 120000)
    
    img.src = url
    
    if (onProgress) {
      let progress = 0
      const progressInterval = setInterval(() => {
        if (loaded) {
          clearInterval(progressInterval)
          return
        }
        progress += Math.random() * 5
        if (progress > 90) progress = 90
        onProgress(progress)
      }, 500)
      
      setTimeout(() => {
        clearInterval(progressInterval)
      }, 120000)
    }
  })
}

export function proxyImageUrl(url) {
  if (!url) return ''
  if (url.startsWith('/api/image/')) return url
  if (url.startsWith('/api/video/')) return url
  if (url.startsWith('http://localhost') || url.startsWith('http://127.0.0.1')) return url
  
  try {
    const parsed = new URL(url)
    if (parsed.hostname === 'image.pollinations.ai') {
      return '/api/image' + parsed.pathname + parsed.search
    }
    if (parsed.hostname === 'gen.pollinations.ai') {
      return '/api/video' + parsed.pathname + parsed.search
    }
  } catch (e) {
    console.warn('[URL解析] 无法解析URL:', url)
  }
  
  return url
}

export function saveToLocalStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function loadFromLocalStorage(key, defaultValue = null) {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : defaultValue
  } catch {
    return defaultValue
  }
}

export function formatDate(date) {
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

export function getAvailableProviders(type = 'all') {
  if (type === 'all') {
    return Object.keys(providers).map(key => ({
      id: key,
      ...providers[key]
    }))
  }
  
  return Object.keys(providers)
    .filter(key => providers[key].type === 'all' || providers[key].type === type)
    .map(key => ({
      id: key,
      ...providers[key]
    }))
}
