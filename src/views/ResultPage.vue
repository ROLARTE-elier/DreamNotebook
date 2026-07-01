<template>
  <div class="result-page">
    <button class="back-btn" @click="goBack">
      ← 返回
    </button>

    <div class="result-preview-wrap">
      <div class="result-preview" :data-ratio="dream?.ratio || '16:9'">
        <template v-if="dream?.type === 'image'">
          <img 
            v-if="dream?.imageUrl" 
            :src="proxyImageUrl(dream.imageUrl)" 
            alt="生成的梦境" 
            class="gen-image"
            :class="{ 'loading': isLoading }"
            @load="onImageLoad"
          />
        </template>
        
        <template v-else-if="dream?.type === 'video'">
          <div class="video-player">
            <video
              ref="videoRef"
              :src="videoSource"
              :poster="dream.coverUrl"
              preload="none"
              class="gen-video"
              :class="{ 'loading': isVideoLoading }"
              @loadedmetadata="onVideoLoad"
              @timeupdate="onVideoTimeUpdate"
              @ended="onVideoEnded"
              @waiting="onVideoWaiting"
              @canplay="onVideoCanPlay"
              @click="toggleVideoPlay"
              controls
            />
            <div 
              v-if="!isVideoReady && dream?.coverUrl" 
              class="video-cover-overlay"
              @click="handleVideoPlayClick"
            >
              <img 
                :src="proxyImageUrl(dream.coverUrl)" 
                alt="视频封面" 
                class="gen-image"
                :class="{ 'loading': isLoading }"
                @load="onCoverLoad"
              />
              <div v-if="isVideoReady && !isVideoPlaying && !isBuffering" class="video-play-overlay">
                <div class="play-button">
                  <span class="play-icon">▶</span>
                </div>
              </div>
              <div v-if="isBuffering" class="video-buffering-overlay">
                <div class="loading-spinner"></div>
                <div class="loading-text">加载中...</div>
              </div>
              <div v-if="isVideoPlaying && !videoRef?.src" class="video-progress-bar">
                <div class="video-progress-fill" :style="{ width: videoProgress + '%' }"></div>
              </div>
            </div>
            <div v-if="dream?.duration" class="video-duration-badge">
              {{ dream.duration }}s
            </div>
          </div>
        </template>
        
        <template v-else-if="dream?.type === 'conversation'">
          <div class="conversation-preview">
            <div class="conversation-icon">💬</div>
            <div class="conversation-title">梦境对话</div>
            <div class="conversation-count">{{ dream.messages?.length || 0 }} 条消息</div>
          </div>
        </template>
        
        <div v-if="isLoading && dream?.type !== 'conversation'" class="loading-overlay">
          <div class="loading-spinner"></div>
          <div class="loading-text">正在加载...</div>
        </div>
      </div>

      <div class="result-controls">
        <template v-if="dream?.type === 'image'">
          <button class="ctrl-btn" @click="downloadImage">
            <span>📥</span> 下载
          </button>
          <button class="ctrl-btn" @click="shareImage">
            <span>🔗</span> 分享
          </button>
        </template>
        
        <template v-else-if="dream?.type === 'video'">
          <button class="ctrl-btn" @click="downloadVideo">
            <span>📥</span> 下载
          </button>
          <button class="ctrl-btn" @click="shareVideo">
            <span>🔗</span> 分享
          </button>
        </template>
        
        <template v-else-if="dream?.type === 'conversation'">
          <button class="ctrl-btn" @click="continueConversation">
            <span>💬</span> 继续对话
          </button>
        </template>
        
        <div class="ctrl-spacer"></div>
        
        <template v-if="dream?.type === 'image' || dream?.type === 'video'">
          <div class="style-dropdown" v-if="dream?.type === 'image'">
            <button 
              class="style-dropdown-btn"
              @click="showStyleDropdown = !showStyleDropdown"
            >
              <span>🎨</span> 换个风格
              <span class="dropdown-arrow">{{ showStyleDropdown ? '▲' : '▼' }}</span>
            </button>
            <div v-show="showStyleDropdown" class="style-dropdown-content">
              <button 
                v-for="style in styles" 
                :key="style.id"
                :class="['style-dropdown-item', { active: dream?.style === style.id }]"
                @click="changeStyle(style.id)"
              >
                <span class="sdi-icon">{{ style.icon }}</span>
                <span class="sdi-name">{{ style.name }}</span>
              </button>
            </div>
          </div>
          <button class="ctrl-btn" @click="regenerate">
            <span>🔄</span> 重新生成
          </button>
        </template>
        
        <button class="ctrl-btn danger" @click="showDeleteConfirm = true">
          <span>🗑️</span> 删除
        </button>
      </div>
    </div>

    <div class="result-info" v-if="dream">
      <div class="result-meta">
        <span>{{ formatDate(new Date(dream.createdAt)) }}</span>
        <span class="meta-sep">·</span>
        <span>{{ getStyleName(dream.style) }}</span>
        <span class="meta-sep">·</span>
        <span>{{ dream.ratio }}</span>
        <span class="meta-sep">·</span>
        <span :class="['privacy-badge', { public: dream.isPublic }]">
          {{ dream.isPublic ? '公开' : '私密' }}
        </span>
      </div>

      <h2 class="result-title">{{ dream.prompt.substring(0, 50) }}{{ dream.prompt.length > 50 ? '...' : '' }}</h2>

      <div class="result-moods">
        <span 
          v-for="mood in dream.moods" 
          :key="mood" 
          class="dc-tag"
        >
          {{ getMoodLabel(mood) }}
        </span>
      </div>

      <div class="result-section">
        <div class="result-section-title">梦境描述</div>
        <p class="result-dream">{{ dream.prompt }}</p>
      </div>

      <div class="result-section" v-if="dream.type === 'conversation'">
        <div class="result-section-title">对话记录</div>
        <div class="conversation-messages">
          <div 
            v-for="msg in dream.messages" 
            :key="msg.id || msg.timestamp"
            :class="['msg-row', { 'user-msg-row': msg.role === 'user', 'ai-msg-row': msg.role === 'ai' }]"
          >
            <div v-if="msg.role === 'ai'" class="msg-avatar ai-msg-avatar">🌙</div>
            <div :class="['msg-bubble', msg.role === 'user' ? 'user-msg-bubble' : 'ai-msg-bubble']">
              {{ msg.content }}
            </div>
            <div v-if="msg.role === 'user'" class="msg-avatar user-msg-avatar">👤</div>
          </div>
        </div>
      </div>

      <div class="result-section" v-else>
        <div class="result-section-title">作品分析</div>
        <ul class="result-analysis">
          <li><strong>风格</strong>: {{ getStyleName(dream.style) }}</li>
          <li><strong>{{ dream.type === 'video' ? '时长' : '比例' }}</strong>: {{ dream.type === 'video' ? (dream.duration + '秒') : dream.ratio }}</li>
          <li><strong>氛围</strong>: {{ dream.moods?.map(m => getMoodLabel(m)).join(', ') || '无' }}</li>
          <li><strong>类型</strong>: {{ dream.type === 'image' ? '图像' : (dream.type === 'video' ? '视频' : '对话') }}</li>
        </ul>
      </div>
    </div>

    <div v-if="showConfirm" class="modal-overlay" @click.self="showConfirm = false">
      <div class="modal-dialog">
        <div class="modal-header">
          <h3 class="modal-title">确认重新生成</h3>
        </div>
        <div class="modal-body" style="text-align: center;">
          <p>确定要重新生成吗？当前作品将被新作品替换。</p>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showConfirm = false">取消</button>
          <button class="btn btn-primary" @click="confirmRegenerate">确认重新生成</button>
        </div>
      </div>
    </div>

    <div v-if="showDeleteConfirm" class="modal-overlay" @click.self="showDeleteConfirm = false">
      <div class="modal-dialog">
        <div class="modal-header">
          <h3 class="modal-title">确认删除</h3>
        </div>
        <div class="modal-body" style="text-align: center;">
          <p>确定要删除这个梦境吗？删除后无法恢复。</p>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showDeleteConfirm = false">取消</button>
          <button class="btn btn-danger" @click="confirmDelete">确认删除</button>
        </div>
      </div>
    </div>

    

    <!-- 过场动画 -->
    <div v-if="showTransition" class="transition-overlay-full">
      <div class="transition-content">
        <div class="transition-text">{{ transitionText }}</div>
        
        <div class="transition-progress-wrap">
          <div class="transition-progress">
            <div class="transition-progress-bar" :style="{ width: progressWidth + '%' }"></div>
          </div>
          <div class="transition-percentage">{{ Math.round(progressWidth) }}%</div>
        </div>
      </div>
    </div>

    <div v-if="toastMessage" class="toast">{{ toastMessage }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useDreamStore } from '../store/dreamStore'
import { MOODS, STYLES } from '../utils/constants'
import { generateContent, generateImage, preloadImage, formatDate, proxyImageUrl } from '../utils/api'

const router = useRouter()
const { state, updateDream, setCurrentDream, deleteDream } = useDreamStore()

const dream = computed(() => state.currentDream)
const showConfirm = ref(false)
const showDeleteConfirm = ref(false)
const showStyleDropdown = ref(false)
const showTransition = ref(false)
const transitionText = ref('重塑梦境中...')
const toastMessage = ref('')
const isLoading = ref(true)
const isVideoReady = ref(false)
const isVideoLoading = ref(false)
const isBuffering = ref(false)
const videoSource = ref('')
const styles = STYLES
const progressWidth = ref(0)
const isVideoPlaying = ref(false)
const videoProgress = ref(0)
const videoRef = ref(null)

let progressInterval = null
let videoInterval = null

onMounted(() => {
  if (!dream.value) {
    router.push('/')
  }
})

onUnmounted(() => {
  stopProgress()
  stopVideoSimulation()
})

watch(dream, (newDream) => {
  if (newDream && (newDream.type === 'image' || newDream.type === 'video')) {
    isLoading.value = true
    isVideoReady.value = false
    videoSource.value = ''
  } else if (newDream?.type === 'conversation') {
    isLoading.value = false
  }
}, { immediate: true })

function onImageLoad() {
  isLoading.value = false
}

function onCoverLoad() {
  isLoading.value = false
}

function goBack() {
  router.push('/create')
}

function getStyleName(styleId) {
  const style = STYLES.find(s => s.id === styleId)
  return style ? style.name : '未知'
}

function getMoodLabel(moodValue) {
  const mood = MOODS.find(m => m.value === moodValue)
  return mood ? mood.label : moodValue
}

function downloadImage() {
  if (!dream.value?.imageUrl) return
  
  const link = document.createElement('a')
  link.href = dream.value.imageUrl
  link.download = `dream_${Date.now()}.png`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  showToast('图片已下载')
}

function shareImage() {
  if (!dream.value?.imageUrl) return
  
  const shareData = {
    title: '梦境生成器 - ' + dream.value.prompt.substring(0, 30),
    text: dream.value.prompt,
    url: dream.value.imageUrl
  }
  
  if (navigator.share) {
    navigator.share(shareData).then(() => {
      showToast('分享成功')
    }).catch(() => {
      copyToClipboard(dream.value.imageUrl)
    })
  } else {
    copyToClipboard(dream.value.imageUrl)
  }
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    showToast('链接已复制到剪贴板')
  })
}

function downloadVideo() {
  if (!dream.value?.videoUrl && !dream.value?.coverUrl) return
  
  const url = dream.value.videoUrl || dream.value.coverUrl
  const link = document.createElement('a')
  link.href = url
  link.download = `dream_video_${Date.now()}.png`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  showToast('视频封面已下载')
}

function shareVideo() {
  if (!dream.value?.videoUrl && !dream.value?.coverUrl) return
  
  const url = dream.value.videoUrl || dream.value.coverUrl
  const shareData = {
    title: '梦境视频 - ' + dream.value.prompt.substring(0, 30),
    text: dream.value.prompt,
    url
  }
  
  if (navigator.share) {
    navigator.share(shareData).then(() => {
      showToast('分享成功')
    }).catch(() => {
      copyToClipboard(url)
    })
  } else {
    copyToClipboard(url)
  }
}

function handleVideoPlayClick() {
  if (isBuffering.value) return
  
  if (!videoSource.value && dream.value?.videoUrl) {
    isBuffering.value = true
    videoSource.value = proxyImageUrl(dream.value.videoUrl)
    
    setTimeout(() => {
      if (videoRef.value) {
        videoRef.value.load()
        videoRef.value.play().then(() => {
          isVideoPlaying.value = true
        }).catch(() => {
          isVideoPlaying.value = false
          isBuffering.value = false
        })
      }
    }, 100)
  } else if (videoRef.value) {
    toggleVideoPlay()
  } else {
    if (isVideoPlaying.value) {
      stopVideoSimulation()
      isVideoPlaying.value = false
    } else {
      isVideoPlaying.value = true
      startVideoSimulation()
    }
  }
}

function toggleVideoPlay() {
  if (videoRef.value) {
    if (videoRef.value.paused) {
      if (videoRef.value.currentTime >= videoRef.value.duration) {
        videoRef.value.currentTime = 0
      }
      videoRef.value.play().then(() => {
        isVideoPlaying.value = true
      }).catch(() => {
        isVideoPlaying.value = false
      })
    } else {
      videoRef.value.pause()
      isVideoPlaying.value = false
    }
  }
}

function onVideoLoad() {
  isVideoLoading.value = false
}

function onVideoWaiting() {
  isBuffering.value = true
}

function onVideoCanPlay() {
  isBuffering.value = false
  isVideoReady.value = true
}

function onVideoTimeUpdate() {
  if (videoRef.value) {
    const duration = videoRef.value.duration || 1
    videoProgress.value = (videoRef.value.currentTime / duration) * 100
  }
}

function onVideoEnded() {
  isVideoPlaying.value = false
  videoProgress.value = 0
  isVideoReady.value = false
  videoSource.value = ''
}

function startVideoSimulation() {
  stopVideoSimulation()
  videoProgress.value = 0
  const duration = dream.value?.duration || 5
  const totalSteps = duration * 20
  const increment = 100 / totalSteps
  
  videoInterval = setInterval(() => {
    videoProgress.value += increment
    if (videoProgress.value >= 100) {
      videoProgress.value = 100
      stopVideoSimulation()
      isVideoPlaying.value = false
      setTimeout(() => {
        videoProgress.value = 0
      }, 500)
    }
  }, 50)
}

function stopVideoSimulation() {
  if (videoInterval) {
    clearInterval(videoInterval)
    videoInterval = null
  }
}

function continueConversation() {
  router.push('/create')
}

function regenerate() {
  showConfirm.value = true
}

function startProgress() {
  progressWidth.value = 0
  if (progressInterval) clearInterval(progressInterval)
  
  progressInterval = setInterval(() => {
    if (progressWidth.value < 60) {
      progressWidth.value += Math.random() * 2 + 0.5
      if (progressWidth.value > 60) progressWidth.value = 60
    } else if (progressWidth.value < 80) {
      progressWidth.value += Math.random() * 1 + 0.2
      if (progressWidth.value > 80) progressWidth.value = 80
    }
  }, 200)
}

function stopProgress() {
  if (progressInterval) {
    clearInterval(progressInterval)
    progressInterval = null
  }
}

function completeProgress() {
  stopProgress()
  let currentWidth = progressWidth.value
  const steps = 30
  const increment = (100 - currentWidth) / steps
  let stepCount = 0
  
  const completeInterval = setInterval(() => {
    stepCount++
    currentWidth += increment
    if (stepCount >= steps) {
      currentWidth = 100
      clearInterval(completeInterval)
    }
    progressWidth.value = currentWidth
  }, 50)
}

async function confirmRegenerate() {
  showConfirm.value = false
  if (!dream.value) return
  
  showTransition.value = true
  transitionText.value = '正在重新编织梦境...'
  isLoading.value = true
  startProgress()
  
  try {
    const isVideo = dream.value.type === 'video'
    
    const result = await generateContent(dream.value.prompt, {
      type: dream.value.type,
      ratio: dream.value.ratio,
      style: dream.value.style,
      duration: dream.value.duration || 5
    })
    
    transitionText.value = isVideo ? '正在渲染梦境视频...' : '正在加载梦境画面...'
    
    if (result.url) {
      if (!isVideo) {
        await preloadImage(result.url)
      } else if (result.coverUrl) {
        await preloadImage(result.coverUrl)
      }
    }
    
    if (isVideo) {
      await new Promise(resolve => setTimeout(resolve, 800))
    }
    
    completeProgress()
    transitionText.value = '梦境即将呈现...'
    
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const updates = isVideo ? {
      videoUrl: result.url,
      coverUrl: result.coverUrl || result.url,
      duration: result.duration
    } : {
      imageUrl: result.url
    }
    
    updateDream(dream.value.id, updates)
    setCurrentDream({ ...dream.value, ...updates })
    
    showTransition.value = false
    stopProgress()
    progressWidth.value = 0
    showToast('重新生成成功')
  } catch (error) {
    stopProgress()
    progressWidth.value = 0
    showTransition.value = false
    isLoading.value = false
    showToast('生成失败，请重试')
    console.error('Regeneration error:', error)
  }
}

async function changeStyle(newStyle) {
  if (!dream.value || dream.value.style === newStyle) {
    showStyleDropdown.value = false
    return
  }
  
  showStyleDropdown.value = false
  showTransition.value = true
  transitionText.value = '正在转换风格...'
  isLoading.value = true
  startProgress()
  
  try {
    const result = await generateImage(
      dream.value.prompt,
      dream.value.ratio,
      newStyle
    )
    
    transitionText.value = '正在加载新风格画面...'
    
    await preloadImage(result.url)
    
    completeProgress()
    transitionText.value = '风格转换完成...'
    
    await new Promise(resolve => setTimeout(resolve, 500))
    
    updateDream(dream.value.id, { 
      imageUrl: result.url, 
      style: newStyle 
    })
    setCurrentDream({ ...dream.value, imageUrl: result.url, style: newStyle })
    
    showTransition.value = false
    stopProgress()
    progressWidth.value = 0
    showToast(`已切换到「${getStyleName(newStyle)}」风格`)
  } catch (error) {
    stopProgress()
    progressWidth.value = 0
    showTransition.value = false
    isLoading.value = false
    showToast('风格转换失败，请重试')
    console.error('Style change error:', error)
  }
}

function confirmDelete() {
  if (!dream.value) return
  
  deleteDream(dream.value.id)
  showDeleteConfirm.value = false
  showToast('已删除')
  router.push('/profile')
}

function showToast(message) {
  toastMessage.value = message
  setTimeout(() => {
    toastMessage.value = ''
  }, 3000)
}

</script>

<style scoped>
.loading-overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(4, 2, 16, 0.7);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-radius: var(--radius-lg);
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 3px solid rgba(200,168,255,0.15);
  border-top-color: var(--accent-lavender);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  box-shadow: 0 0 20px rgba(200,168,255,0.2);
}

.loading-text {
  margin-top: 14px;
  color: var(--ink-2);
  font-size: 13px;
  letter-spacing: 0.08em;
  font-weight: 500;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.gen-image.loading {
  opacity: 0;
}

.ctrl-btn.danger {
  color: #ff7878;
}

.ctrl-btn.danger:hover {
  background: rgba(255, 107, 107, 0.15);
  border-color: rgba(255, 107, 107, 0.4);
}

.btn-danger {
  background: linear-gradient(135deg, #ff7878 0%, #ee5253 100%);
  color: #fff;
  box-shadow: 0 6px 20px rgba(255,82,82,0.35), inset 0 1px 0 rgba(255,255,255,0.25);
}

.btn-danger:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(255,82,82,0.5);
  filter: brightness(1.08);
}

.privacy-badge {
  font-size: 11px;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(200,168,255,0.1);
  color: var(--ink-2);
  border: 1px solid rgba(200,168,255,0.2);
  letter-spacing: 0.06em;
  font-weight: 500;
}

.privacy-badge.public {
  background: rgba(168, 240, 208, 0.12);
  color: var(--accent-mint);
  border-color: rgba(168, 240, 208, 0.35);
}

.style-dropdown {
  position: relative;
}

.style-dropdown-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(200,168,255,0.08);
  border: 1px solid rgba(200,168,255,0.2);
  color: var(--ink-1);
  padding: 12px 18px;
  border-radius: var(--radius-md);
  font-size: 13px;
  cursor: pointer;
  transition: all .35s var(--ease-out-quart);
  font-weight: 500;
}

.style-dropdown-btn:hover {
  background: rgba(200,168,255,0.16);
  border-color: rgba(200,168,255,0.4);
  color: var(--ink-0);
  transform: translateY(-1px);
}

.dropdown-arrow {
  font-size: 10px;
  color: var(--ink-3);
  transition: transform .35s var(--ease-out-quart);
}

.style-dropdown-content {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  background: linear-gradient(145deg, rgba(32,20,62,0.97), rgba(22,14,46,0.98));
  border: 1px solid rgba(200,168,255,0.3);
  border-radius: var(--radius-lg);
  min-width: 200px;
  max-height: 320px;
  overflow-y: auto;
  z-index: 100;
  box-shadow: var(--shadow-xl);
  padding: 6px;
  animation: dropdownIn .3s var(--ease-out-quart);
}

@keyframes dropdownIn {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
}

.style-dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: transparent;
  border: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: all .25s var(--ease-out-quart);
  border-radius: var(--radius-sm);
}

.style-dropdown-item:hover {
  background: rgba(200,168,255,0.12);
}

.style-dropdown-item.active {
  background: rgba(200,168,255,0.2);
  box-shadow: inset 0 0 0 1px rgba(200,168,255,0.25);
}

.sdi-icon {
  font-size: 18px;
  filter: drop-shadow(0 1px 3px rgba(0,0,0,0.2));
}

.sdi-name {
  color: var(--ink-1);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.02em;
}

.style-dropdown-item.active .sdi-name {
  color: #fff;
}

.transition-overlay-full {
  position: fixed;
  inset: 0;
  background: radial-gradient(ellipse at center, var(--bg-1) 0%, var(--bg-0) 100%);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
}

.transition-content {
  text-align: center;
  position: relative;
  max-width: 400px;
  padding: 40px;
}

.transition-text {
  font-family: var(--font-display);
  font-size: 22px;
  letter-spacing: 0.08em;
  margin-bottom: 32px;
  position: relative;
  z-index: 1;
  background: linear-gradient(135deg, #fff, var(--accent-lavender), var(--accent-sky));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-weight: 500;
  font-variation-settings: "opsz" 120;
  line-height: 1.4;
}

.transition-progress-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  position: relative;
  z-index: 1;
}

.transition-progress {
  width: 240px;
  height: 6px;
  background: rgba(200,168,255,0.12);
  border-radius: 999px;
  overflow: hidden;
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.3);
}

.transition-progress-bar {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-rose), var(--accent-lavender), var(--accent-sky));
  border-radius: 999px;
  transition: width 0.15s var(--ease-out-quart);
  box-shadow: 0 0 12px rgba(200,168,255,0.5);
}

.transition-percentage {
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 500;
  color: var(--ink-0);
  letter-spacing: 0.05em;
  font-variation-settings: "opsz" 96;
}

.result-preview-wrap {
  display: flex;
  flex-direction: column;
  gap: 28px;
  max-width: 860px;
  margin: 0 auto;
}

.result-preview {
  width: 100%;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-xl);
  overflow: hidden;
  position: relative;
  box-shadow: var(--shadow-xl);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.result-preview::before {
  content: '';
  position: absolute;
  top: 0;
  left: 15%;
  right: 15%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
  z-index: 2;
  pointer-events: none;
}

.result-preview[data-ratio="16:9"] {
  aspect-ratio: 16/9;
}

.result-preview[data-ratio="9:16"] {
  aspect-ratio: 9/16;
}

.result-preview[data-ratio="1:1"] {
  aspect-ratio: 1/1;
}

.result-preview[data-ratio="4:5"] {
  aspect-ratio: 4/5;
}

.result-preview .gen-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.result-controls {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  align-items: center;
}

.ctrl-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(200,168,255,0.08);
  border: 1px solid rgba(200,168,255,0.2);
  color: var(--ink-1);
  padding: 12px 20px;
  border-radius: var(--radius-lg);
  font-size: 13px;
  cursor: pointer;
  transition: all .35s var(--ease-out-quart);
  font-weight: 500;
  letter-spacing: 0.02em;
}

.ctrl-btn:hover {
  background: rgba(200,168,255,0.16);
  border-color: rgba(200,168,255,0.4);
  color: var(--ink-0);
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(200,168,255,0.15);
}

.ctrl-spacer {
  flex: 1;
}

.back-btn {
  position: fixed;
  top: 100px;
  left: 32px;
  background: rgba(200,168,255,0.08);
  border: 1px solid rgba(200,168,255,0.2);
  color: var(--ink-1);
  padding: 10px 22px;
  border-radius: 999px;
  font-size: 13px;
  cursor: pointer;
  transition: all .35s var(--ease-out-quart);
  z-index: 50;
  font-weight: 500;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.back-btn:hover {
  background: rgba(200,168,255,0.16);
  border-color: rgba(200,168,255,0.4);
  color: var(--ink-0);
  transform: translateX(-2px);
}

.result-page {
  padding: 100px 32px 60px;
  max-width: 900px;
  margin: 0 auto;
  position: relative;
  z-index: 2;
}

.result-info {
  margin-top: 28px;
  padding: 32px;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  backdrop-filter: blur(16px) saturate(130%);
  -webkit-backdrop-filter: blur(16px) saturate(130%);
  position: relative;
  overflow: hidden;
}

.result-info::before {
  content: '';
  position: absolute;
  top: 0;
  left: 15%;
  right: 15%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
  pointer-events: none;
}

.result-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: var(--ink-3);
  margin-bottom: 18px;
  letter-spacing: 0.04em;
}

.meta-sep {
  color: var(--card-border);
  opacity: 0.6;
}

.result-title {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 500;
  color: var(--ink-0);
  margin: 0 0 14px;
  letter-spacing: 0.02em;
  background: linear-gradient(135deg, #fff, var(--accent-lavender));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-variation-settings: "opsz" 120;
  line-height: 1.3;
}

.result-moods {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.result-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid rgba(200,168,255,0.12);
}

.result-section-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-0);
  margin-bottom: 14px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.9;
}

.result-dream {
  font-size: 14px;
  color: var(--ink-1);
  line-height: 1.85;
  margin: 0;
  letter-spacing: 0.01em;
}

.result-analysis {
  list-style: none;
  padding: 0;
  margin: 0;
}

.result-analysis li {
  font-size: 14px;
  color: var(--ink-1);
  padding: 10px 0;
  border-bottom: 1px solid rgba(200,168,255,0.08);
  line-height: 1.7;
}

.result-analysis li:last-child {
  border-bottom: none;
}

.result-analysis strong {
  color: var(--accent-lavender);
  font-weight: 600;
  letter-spacing: 0.02em;
}

.toast {
  position: fixed;
  bottom: 32px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(145deg, rgba(32,20,62,0.97), rgba(22,14,46,0.98));
  border: 1px solid rgba(200,168,255,0.35);
  color: var(--ink-0);
  padding: 12px 28px;
  border-radius: 999px;
  font-size: 13px;
  z-index: 1000;
  box-shadow: var(--shadow-2xl);
  animation: toastSlide 0.4s var(--ease-out-expo);
  font-weight: 500;
  letter-spacing: 0.02em;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}

@keyframes toastSlide {
  0% {
    opacity: 0;
    transform: translateX(-50%) translateY(20px) scale(0.96);
  }
  100% {
    opacity: 1;
    transform: translateX(-50%) translateY(0) scale(1);
  }
}

@media (max-width: 900px) {
  .result-page {
    padding: 80px 16px 40px;
  }

  .back-btn {
    top: 76px;
    left: 16px;
    padding: 8px 16px;
    font-size: 12.5px;
  }

  .result-info {
    padding: 24px;
  }

  .result-title {
    font-size: 20px;
  }
}

.video-cover-overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  cursor: pointer;
}

.video-cover-overlay .gen-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.video-buffering-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.5);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 3;
}

.video-buffering-overlay .loading-spinner {
  width: 48px;
  height: 48px;
  border: 3px solid rgba(200,168,255,0.2);
  border-top-color: var(--accent-lavender);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.video-buffering-overlay .loading-text {
  margin-top: 12px;
  color: var(--ink-1);
  font-size: 13px;
}

.video-player {
  width: 100%;
  height: 100%;
  position: relative;
  cursor: pointer;
  overflow: hidden;
}

.gen-video {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.gen-video.loading {
  opacity: 0;
}

.video-player .gen-image {
  transition: transform 0.3s ease;
}

.video-player:hover .gen-image {
  transform: scale(1.02);
}

.video-fallback {
  width: 100%;
  height: 100%;
  position: relative;
  cursor: pointer;
  overflow: hidden;
}

.gen-image.playing {
  filter: brightness(0.85) saturate(1.1);
}

.video-play-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.3);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  transition: all 0.3s ease;
}

.video-player:hover .video-play-overlay {
  background: rgba(0,0,0,0.4);
}

.play-button {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(200,168,255,0.9), rgba(140,200,255,0.85));
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 32px rgba(200,168,255,0.5), inset 0 2px 0 rgba(255,255,255,0.3);
  transition: all 0.3s ease;
  animation: playPulse 2s ease-in-out infinite;
}

@keyframes playPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.video-player:hover .play-button {
  transform: scale(1.1);
  box-shadow: 0 12px 40px rgba(200,168,255,0.6), inset 0 2px 0 rgba(255,255,255,0.3);
}

.play-icon {
  color: #fff;
  font-size: 28px;
  margin-left: 6px;
  text-shadow: 0 2px 8px rgba(0,0,0,0.3);
}

.video-progress-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: rgba(0,0,0,0.5);
}

.video-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-rose), var(--accent-lavender), var(--accent-sky));
  transition: width 0.05s linear;
  box-shadow: 0 0 8px rgba(200,168,255,0.6);
}

.video-duration-badge {
  position: absolute;
  top: 16px;
  right: 16px;
  padding: 6px 14px;
  background: rgba(0,0,0,0.6);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-radius: 999px;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  border: 1px solid rgba(255,255,255,0.15);
}

.conversation-preview {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background: linear-gradient(135deg, rgba(200,168,255,0.1), rgba(140,200,255,0.08));
}

.conversation-icon {
  font-size: 72px;
  filter: drop-shadow(0 8px 24px rgba(200,168,255,0.4));
  animation: floatConversation 3s ease-in-out infinite;
}

@keyframes floatConversation {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.conversation-title {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 500;
  color: var(--ink-0);
  letter-spacing: 0.08em;
  background: linear-gradient(135deg, #fff, var(--accent-lavender));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.conversation-count {
  font-size: 14px;
  color: var(--ink-2);
  letter-spacing: 0.04em;
}

.conversation-messages {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 400px;
  overflow-y: auto;
  padding: 8px 4px;
}

.conversation-messages::-webkit-scrollbar {
  width: 6px;
}

.conversation-messages::-webkit-scrollbar-track {
  background: transparent;
}

.conversation-messages::-webkit-scrollbar-thumb {
  background: rgba(200,168,255,0.2);
  border-radius: 3px;
}

.msg-row {
  display: flex;
  gap: 10px;
  align-items: flex-end;
}

.user-msg-row {
  justify-content: flex-end;
}

.ai-msg-row {
  justify-content: flex-start;
}

.msg-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.ai-msg-avatar {
  background: linear-gradient(135deg, rgba(200,168,255,0.3), rgba(140,200,255,0.2));
  border: 1px solid rgba(200,168,255,0.35);
}

.user-msg-avatar {
  background: linear-gradient(135deg, rgba(168, 240, 208, 0.25), rgba(140,200,255,0.18));
  border: 1px solid rgba(168, 240, 208, 0.35);
}

.msg-bubble {
  max-width: 75%;
  padding: 10px 16px;
  border-radius: 16px;
  line-height: 1.7;
  font-size: 13.5px;
}

.ai-msg-bubble {
  background: rgba(200,168,255,0.1);
  border: 1px solid rgba(200,168,255,0.2);
  color: var(--ink-0);
  border-bottom-left-radius: 4px;
}

.user-msg-bubble {
  background: linear-gradient(135deg, rgba(140,200,255,0.25), rgba(200,168,255,0.2));
  border: 1px solid rgba(140,200,255,0.35);
  color: #fff;
  border-bottom-right-radius: 4px;
}

@media (max-width: 600px) {
  .result-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .ctrl-btn {
    justify-content: center;
  }

  .ctrl-spacer {
    display: none;
  }

  .result-title {
    font-size: 18px;
  }

  .result-info {
    padding: 20px;
  }

  .msg-bubble {
    max-width: 85%;
    font-size: 13px;
  }

  .play-button {
    width: 64px;
    height: 64px;
  }

  .play-icon {
    font-size: 22px;
  }
}
</style>