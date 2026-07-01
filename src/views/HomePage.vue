<template>
  <div class="home-page">
    <div class="shooting-stars">
      <div class="shooting-star" style="top: 15%; animation-delay: 0s; animation-duration: 3s;"></div>
      <div class="shooting-star" style="top: 45%; animation-delay: 1.5s; animation-duration: 3s;"></div>
    </div>
    
    <div class="top-bar">
      <div class="brand" @click="goHome">
        <div class="brand-logo">✦</div>
        <div class="brand-text">
          <h1>拾梦笺</h1>
          <div class="brand-sub">梦境记录与创作</div>
        </div>
      </div>
      <div class="nav-right">
        <nav class="nav-tabs">
          <button 
            v-for="tab in tabs" 
            :key="tab.id"
            :class="['nav-tab', { active: currentTab === tab.id }]"
            @click="navigateToTab(tab.id)"
          >
            {{ tab.name }}
          </button>
        </nav>
      </div>
    </div>

    <main class="app-main">
      <div class="hero-big">
        <h1 class="hero-title-big">将想象转化为视觉</h1>
        <p class="hero-sub-big">{{ currentInspiration }}</p>
      </div>

      <div class="barrage-container">
        <div class="barrage-row barrage-row-1">
          <div class="barrage-track">
            <span 
              v-for="(insp, idx) in barrageItems1" 
              :key="idx" 
              class="barrage-item"
              @click="addInspiration(insp)"
            >
              {{ insp }}
            </span>
          </div>
        </div>
        <div class="barrage-row barrage-row-2">
          <div class="barrage-track barrage-track-reverse">
            <span 
              v-for="(insp, idx) in barrageItems2" 
              :key="idx" 
              class="barrage-item"
              @click="addInspiration(insp)"
            >
              {{ insp }}
            </span>
          </div>
        </div>
      </div>

      <div class="composer-card">
        <div class="type-switcher">
          <button
            v-for="type in displayContentTypes"
            :key="type.id"
            :class="['type-tab', { active: selectedContentType === type.id }]"
            @click="selectContentType(type.id)"
          >
            <span class="type-tab-icon">{{ type.icon }}</span>
            <span class="type-tab-name">{{ type.name }}</span>
          </button>
        </div>

        <div class="big-input-wrap">
            <textarea
              v-model="prompt"
              class="big-input"
              :placeholder="currentPlaceholder"
              maxlength="500"
            ></textarea>
            <div class="input-footer">
              <span class="counter">{{ prompt.length }}/500</span>
            </div>
          </div>

          <div class="settings-row" v-if="showStyleSetting || showMoodSetting || showRatioOrDurationSetting">
            <div class="setting-block" v-if="showStyleSetting">
              <button 
                class="setting-header"
                @click="toggleStyles"
              >
                <span class="setting-title">风格</span>
                <span class="setting-value">{{ selectedStyleName }}</span>
                <span class="setting-arrow" :class="{ open: showStyles }">▼</span>
              </button>
            </div>

            <div class="setting-block" v-if="showMoodSetting">
              <button 
                class="setting-header"
                @click="toggleMoods"
              >
                <span class="setting-title">氛围</span>
                <span class="setting-value">{{ selectedMoodsLabels }}</span>
                <span class="setting-arrow" :class="{ open: showMoods }">▼</span>
              </button>
            </div>

            <div class="setting-block" v-if="showRatioSetting">
              <button 
                class="setting-header"
                @click="toggleRatios"
              >
                <span class="setting-title">比例</span>
                <span class="setting-value">{{ selectedRatio }}</span>
                <span class="setting-arrow" :class="{ open: showRatios }">▼</span>
              </button>
            </div>

            <div class="setting-block" v-if="showDurationSetting">
              <button 
                class="setting-header"
                @click="toggleDurations"
              >
                <span class="setting-title">时长</span>
                <span class="setting-value">{{ selectedDurationLabel }}</span>
                <span class="setting-arrow" :class="{ open: showDurations }">▼</span>
              </button>
            </div>
          </div>

          <div class="action-bar">
            <div class="toggle">
              <input type="checkbox" id="publicToggle" v-model="isPublic" />
              <label for="publicToggle" class="toggle-slider"></label>
              <span class="toggle-label">公开分享</span>
            </div>

            <button 
              class="primary-btn big"
              :disabled="!canGenerate || isGenerating"
              @click="generate"
            >
              {{ isGenerating ? '生成中...' : generateButtonText }}
            </button>
          </div>
      </div>
    </main>

    <div v-if="showStyles" class="style-picker-overlay" @click.self="showStyles = false">
      <div class="style-picker-panel">
        <div class="style-picker-header">
          <span class="style-picker-title">选择风格</span>
          <button class="style-picker-close" @click="showStyles = false">×</button>
        </div>
        <div class="style-picker-grid">
          <button 
            v-for="style in styles" 
            :key="style.id"
            :class="['style-picker-item', { active: selectedStyle === style.id }]"
            @click="selectStyle(style.id)"
          >
            <span class="style-emoji" :style="{ background: getStyleColor(style.id) }">
              {{ style.icon }}
            </span>
            <span class="style-name">{{ style.name }}</span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="showRatios" class="style-picker-overlay" @click.self="showRatios = false">
      <div class="style-picker-panel">
        <div class="style-picker-header">
          <span class="style-picker-title">选择比例</span>
          <button class="style-picker-close" @click="showRatios = false">×</button>
        </div>
        <div class="ratio-picker-grid">
          <button 
            v-for="ratio in ratios" 
            :key="ratio.value"
            :class="['ratio-picker-item', { active: selectedRatio === ratio.value }]"
            @click="selectRatio(ratio.value)"
          >
            <span class="ratio-name">{{ ratio.label }}</span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="showMoods" class="style-picker-overlay" @click.self="showMoods = false">
      <div class="style-picker-panel">
        <div class="style-picker-header">
          <span class="style-picker-title">选择氛围</span>
          <button class="style-picker-close" @click="showMoods = false">×</button>
        </div>
        <div class="mood-picker-grid">
          <button 
            v-for="mood in moods" 
            :key="mood.value"
            :class="['mood-picker-item', { active: selectedMoods.includes(mood.value) }]"
            @click="toggleMood(mood.value)"
          >
            <span class="mood-name">{{ mood.label }}</span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="showDurations" class="style-picker-overlay" @click.self="showDurations = false">
      <div class="style-picker-panel">
        <div class="style-picker-header">
          <span class="style-picker-title">选择时长</span>
          <button class="style-picker-close" @click="showDurations = false">×</button>
        </div>
        <div class="duration-picker-grid">
          <button 
            v-for="dur in videoDurations" 
            :key="dur.value"
            :class="['duration-picker-item', { active: selectedDuration === dur.value }]"
            @click="selectDuration(dur.value)"
          >
            <span class="duration-icon">⏱️</span>
            <span class="duration-name">{{ dur.label }}</span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="showConfirm" class="modal-overlay" @click.self="showConfirm = false">
      <div class="modal-dialog">
        <div class="modal-header">
          <h3 class="modal-title">确认生成</h3>
        </div>
        <div class="modal-body" style="text-align: center;">
          <p>确定要生成{{ currentContentTypeLabel }}吗？这将使用您的生成额度。</p>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showConfirm = false">取消</button>
          <button class="btn btn-primary" @click="confirmGenerate">确认生成</button>
        </div>
      </div>
    </div>

    <div v-if="showTransition" class="transition-overlay-full">
      <FireflyParticles :count="30" :speed="0.8" />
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
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { MOODS, STYLES, RATIOS, INSPIRATIONS, CONTENT_TYPES, PROVIDERS, VIDEO_DURATIONS } from '../utils/constants'
import { generateContent, preloadImage } from '../utils/api'
import { useDreamStore } from '../store/dreamStore'
import FireflyParticles from '../components/FireflyParticles.vue'

const router = useRouter()
const { addDream, setIsGenerating, setShowTransition, setCurrentDream } = useDreamStore()

const tabs = [
  { id: 'welcome', name: '首页' },
  { id: 'create', name: '创建' },
  { id: 'gallery', name: '画廊' },
  { id: 'profile', name: '我的' }
]

const currentTab = ref('create')
const prompt = ref('')
const selectedContentType = ref('image')
const selectedProvider = ref('agnes')
const selectedMoods = ref(['dreamy'])
const selectedStyle = ref('realistic')
const selectedRatio = ref('16:9')
const selectedDuration = ref('5s')
const isPublic = ref(false)
const isGenerating = ref(false)
const showConfirm = ref(false)
const showTransition = ref(false)
const showMoods = ref(false)
const showStyles = ref(false)
const showRatios = ref(false)
const showDurations = ref(false)
const transitionText = ref('重塑梦境中...')
const toastMessage = ref('')
const progressWidth = ref(0)
const currentInspiration = ref('')

const moods = MOODS
const styles = STYLES
const ratios = RATIOS
const videoDurations = VIDEO_DURATIONS
const contentTypes = CONTENT_TYPES
const displayContentTypes = CONTENT_TYPES

const barrageItems1 = ref([])
const barrageItems2 = ref([])

onMounted(() => {
  refreshInspiration()
  initBarrage()
})

onUnmounted(() => {
  stopProgress()
})

function initBarrage() {
  const shuffled = [...INSPIRATIONS].sort(() => Math.random() - 0.5)
  barrageItems1.value = shuffled.slice(0, 12)
  barrageItems2.value = shuffled.slice(12, 24)
}

function refreshInspiration() {
  const randomIndex = Math.floor(Math.random() * INSPIRATIONS.length)
  currentInspiration.value = INSPIRATIONS[randomIndex]
}

function addInspiration(text) {
  if (prompt.value.length + text.length < 500) {
    prompt.value += prompt.value ? `，${text}` : text
  }
  showToast('已添加灵感')
}

const canGenerate = computed(() => prompt.value.trim().length > 0)

const selectedMoodsLabels = computed(() => {
  if (selectedMoods.value.length === 0) return '选择氛围'
  return selectedMoods.value.map(m => {
    const mood = MOODS.find(x => x.value === m)
    return mood ? mood.label : m
  }).join(', ')
})

const selectedStyleName = computed(() => {
  const style = STYLES.find(s => s.id === selectedStyle.value)
  return style ? style.name : '选择风格'
})

const showStyleSetting = computed(() => selectedContentType.value === 'image' || selectedContentType.value === 'video')

const showMoodSetting = computed(() => selectedContentType.value === 'image' || selectedContentType.value === 'video')

const showRatioSetting = computed(() => selectedContentType.value === 'image' || selectedContentType.value === 'video')

const showDurationSetting = computed(() => selectedContentType.value === 'video')

const showRatioOrDurationSetting = computed(() => showRatioSetting.value || showDurationSetting.value)

const selectedDurationLabel = computed(() => {
  const dur = VIDEO_DURATIONS.find(d => d.value === selectedDuration.value)
  return dur ? dur.label : '选择时长'
})

const availableProviders = computed(() => {
  return PROVIDERS.filter(p => p.supportedTypes.includes(selectedContentType.value))
})

const currentContentTypeLabel = computed(() => {
  const type = CONTENT_TYPES.find(t => t.id === selectedContentType.value)
  return type ? type.name : '内容'
})

const generateButtonText = computed(() => {
  const type = CONTENT_TYPES.find(t => t.id === selectedContentType.value)
  return `生成${type ? type.name : '内容'}`
})

const currentPlaceholder = computed(() => {
  const placeholders = {
    image: '描述你梦想中的画面，越详细越好...\n\n例如：在一座会呼吸的图书馆里读书，书页上的文字像萤火虫一样飞出窗口',
    video: '描述你想生成的视频内容，越详细越好...\n\n例如：一只蝴蝶在花海中飞舞，阳光透过树叶洒下斑驳的光影'
  }
  return placeholders[selectedContentType.value] || placeholders.image
})

function goHome() {
  router.push('/welcome')
}

function navigateToTab(tabId) {
  currentTab.value = tabId
  switch (tabId) {
    case 'welcome':
      router.push('/welcome')
      break
    case 'create':
      router.push('/create')
      break
    case 'gallery':
      router.push('/gallery')
      break
    case 'profile':
      router.push('/profile')
      break
  }
}

function selectContentType(type) {
  selectedContentType.value = type
  const provider = PROVIDERS.find(p => p.supportedTypes.includes(type))
  if (provider && !PROVIDERS.find(p => p.id === selectedProvider.value)?.supportedTypes.includes(type)) {
    selectedProvider.value = provider.id
  }
}

function toggleStyles() {
  showStyles.value = !showStyles.value
  showMoods.value = false
  showRatios.value = false
  showDurations.value = false
}

function toggleMoods() {
  showMoods.value = !showMoods.value
  showStyles.value = false
  showRatios.value = false
  showDurations.value = false
}

function toggleRatios() {
  showRatios.value = !showRatios.value
  showStyles.value = false
  showMoods.value = false
  showDurations.value = false
}

function toggleDurations() {
  showDurations.value = !showDurations.value
  showStyles.value = false
  showMoods.value = false
  showRatios.value = false
}

function selectStyle(styleId) {
  selectedStyle.value = styleId
  showStyles.value = false
}

function selectRatio(ratioValue) {
  selectedRatio.value = ratioValue
  showRatios.value = false
}

function selectDuration(durationValue) {
  selectedDuration.value = durationValue
  showDurations.value = false
}

function toggleMood(mood) {
  const index = selectedMoods.value.indexOf(mood)
  if (index === -1) {
    if (selectedMoods.value.length < 3) {
      selectedMoods.value.push(mood)
    } else {
      showToast('最多选择3个氛围标签')
    }
  } else {
    selectedMoods.value.splice(index, 1)
  }
}

function getStyleColor(styleId) {
  const colors = {
    realistic: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    anime: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    watercolor: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    oil: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    digital: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    sketch: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
    fantasy: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
    surreal: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    vintage: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    minimalist: 'linear-gradient(135deg, #e0e5ec 0%, #ccd5dd 100%)',
    pixel: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    cyberpunk: 'linear-gradient(135deg, #667eea 0%, #f093fb 100%)',
    steampunk: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    nature: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    abstract: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    horror: 'linear-gradient(135deg, #4a5568 0%, #2d3748 100%)'
  }
  return colors[styleId] || colors.realistic
}

function showToast(message) {
  toastMessage.value = message
  setTimeout(() => {
    toastMessage.value = ''
  }, 3000)
}

function generate() {
  if (!canGenerate.value) {
    showToast('请输入描述')
    return
  }
  showConfirm.value = true
}

function startProgress() {
  progressWidth.value = 0
  if (progressInterval) clearInterval(progressInterval)
  
  progressInterval = setInterval(() => {
    if (progressWidth.value < 30) {
      progressWidth.value += Math.random() * 3 + 1
      if (progressWidth.value > 30) progressWidth.value = 30
    } else if (progressWidth.value < 60) {
      progressWidth.value += Math.random() * 2 + 0.5
      if (progressWidth.value > 60) progressWidth.value = 60
    } else if (progressWidth.value < 80) {
      progressWidth.value += Math.random() * 1 + 0.3
      if (progressWidth.value > 80) progressWidth.value = 80
    } else if (progressWidth.value < 92) {
      progressWidth.value += Math.random() * 0.5 + 0.1
      if (progressWidth.value > 92) progressWidth.value = 92
    } else if (progressWidth.value < 96) {
      progressWidth.value += Math.random() * 0.3 + 0.05
      if (progressWidth.value > 96) progressWidth.value = 96
    }
  }, 800)
}

let progressInterval = null

function stopProgress() {
  if (progressInterval) {
    clearInterval(progressInterval)
    progressInterval = null
  }
}

function completeProgress() {
  stopProgress()
  let currentWidth = progressWidth.value
  const steps = 40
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

async function confirmGenerate() {
  showConfirm.value = false
  showTransition.value = true
  transitionText.value = '正在编织梦境...'
  isGenerating.value = true
  setIsGenerating(true)
  setShowTransition(true, '正在编织梦境...')
  startProgress()
  
  try {
    const duration = selectedDuration.value === '10s' ? 10 : 5
    const isVideo = selectedContentType.value === 'video'
    
    const progressCallback = (p) => {
      if (p > progressWidth.value) {
        progressWidth.value = Math.min(p, 90)
      }
    }
    
    const result = await generateContent(prompt.value, {
      provider: selectedProvider.value,
      type: selectedContentType.value,
      ratio: selectedRatio.value,
      style: selectedStyle.value,
      duration,
      onProgress: isVideo ? progressCallback : undefined
    })
    
    if (result.type === 'image' && result.url) {
      transitionText.value = '正在加载梦境画面...'
      await preloadImage(result.url, (p) => {
        if (p > progressWidth.value && progressWidth.value < 85) {
          progressWidth.value = 85 + (p - 85) * 0.3
        }
      })
    } else if (result.type === 'video') {
      transitionText.value = '正在渲染梦境视频...'
      await new Promise(resolve => setTimeout(resolve, 2000))
    }
    
    completeProgress()
    transitionText.value = '梦境即将呈现...'
    
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const dream = {
      prompt: prompt.value,
      imageUrl: result.type === 'image' ? result.url : (result.coverUrl || null),
      videoUrl: result.type === 'video' ? result.url : null,
      coverUrl: result.coverUrl || null,
      duration: result.duration || null,
      text: result.text,
      style: selectedStyle.value,
      ratio: selectedRatio.value,
      moods: [...selectedMoods.value],
      isPublic: isPublic.value,
      type: selectedContentType.value,
      provider: selectedProvider.value,
      messages: []
    }
    
    const savedDream = addDream(dream)
    setCurrentDream(savedDream)
    
    showTransition.value = false
    setShowTransition(false)
    isGenerating.value = false
    setIsGenerating(false)
    stopProgress()
    progressWidth.value = 0
    
    router.push('/result')
  } catch (error) {
    stopProgress()
    progressWidth.value = 0
    showTransition.value = false
    setShowTransition(false)
    isGenerating.value = false
    setIsGenerating(false)
    showToast('生成失败，请重试')
    console.error('Generation error:', error)
  }
}

currentTab.value = 'create'
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  position: relative;
  z-index: 2;
}

.shooting-stars {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.shooting-star {
  position: absolute;
  right: 0;
  width: 180px;
  height: 1.5px;
  background: linear-gradient(90deg, 
    transparent 0%, 
    rgba(255,255,255,0.15) 25%, 
    rgba(200,168,255,0.7) 65%, 
    rgba(255,255,255,1) 100%
  );
  transform: rotate(-18deg);
  transform-origin: right center;
  animation: shoot 3.8s ease-in infinite;
  opacity: 0;
  filter: drop-shadow(0 0 8px rgba(200,168,255,0.7));
}

.shooting-star::before {
  content: '';
  position: absolute;
  width: 6px;
  height: 6px;
  background: #fff;
  border-radius: 50%;
  box-shadow: 
    0 0 10px 3px rgba(255,255,255,1), 
    0 0 20px 6px rgba(200,168,255,0.7),
    0 0 30px 10px rgba(140,200,255,0.35);
  top: -2.25px;
  right: 0;
}

@keyframes shoot {
  0% {
    transform: translateX(60vw) rotate(-18deg);
    opacity: 0;
  }
  8% {
    opacity: 1;
  }
  35% {
    opacity: 1;
  }
  45% {
    opacity: 0;
  }
  100% {
    transform: translateX(-80vw) rotate(-18deg);
    opacity: 0;
  }
}

.top-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 32px;
  background: linear-gradient(180deg, rgba(10,6,24,0.94), rgba(10,6,24,0.5));
  backdrop-filter: blur(20px) saturate(140%);
  -webkit-backdrop-filter: blur(20px) saturate(140%);
  border-bottom: 1px solid rgba(200,168,255,0.08);
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  user-select: none;
  transition: transform .35s var(--ease-out-quart);
}

.brand:hover {
  transform: translateY(-1px);
}

.brand-logo {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-size: 18px;
  color: #fff;
  background: linear-gradient(135deg, #e8d5ff 0%, #c8a8ff 30%, #9b7dff 65%, #6d4fd4 100%);
  box-shadow:
    0 0 24px rgba(200,168,255,0.5),
    0 6px 20px rgba(109,79,212,0.35),
    inset 0 1px 0 rgba(255,255,255,0.55),
    inset 0 -2px 6px rgba(109,79,212,0.35);
  position: relative;
  overflow: hidden;
}

.brand-logo::after {
  content: '';
  position: absolute;
  top: 0;
  left: -50%;
  width: 40%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
  transform: skewX(-15deg);
  animation: logoShine 4.5s ease-in-out infinite;
}

@keyframes logoShine {
  0%, 70%, 100% { left: -50%; }
  85% { left: 120%; }
}

.brand-text h1 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 500;
  letter-spacing: 0.08em;
  font-variation-settings: "opsz" 144;
}

.brand-sub {
  font-size: 10px;
  color: var(--ink-2);
  letter-spacing: 0.28em;
  text-transform: uppercase;
  font-weight: 500;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.nav-tabs {
  display: flex;
  gap: 4px;
}

.nav-tab {
  background: transparent;
  border: 1px solid transparent;
  color: var(--ink-2);
  padding: 9px 20px;
  border-radius: 999px;
  font-size: 13px;
  cursor: pointer;
  letter-spacing: 0.04em;
  font-weight: 500;
  transition: all .35s var(--ease-out-quart);
  position: relative;
}

.nav-tab:hover {
  color: var(--ink-0);
  background: rgba(200,168,255,0.07);
}

.nav-tab.active {
  color: var(--ink-0);
  background: rgba(200,168,255,0.12);
  border-color: var(--card-border-strong);
  box-shadow: 0 0 18px rgba(200,168,255,0.18), inset 0 1px 0 rgba(255,255,255,0.05);
}

.app-main {
  padding-top: 90px;
  position: relative;
  z-index: 2;
}

.barrage-container {
  margin: 8px auto 24px;
  max-width: 900px;
  overflow: hidden;
  position: relative;
  mask-image: linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%);
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%);
}

.barrage-row {
  margin: 6px 0;
  overflow: hidden;
  white-space: nowrap;
}

.barrage-track {
  display: inline-flex;
  animation: barrageScroll 35s linear infinite;
}

.barrage-track-reverse {
  animation: barrageScrollReverse 35s linear infinite;
}

.barrage-item {
  display: inline-block;
  padding: 7px 16px;
  margin: 0 10px;
  background: rgba(200,168,255,0.08);
  border: 1px solid rgba(200,168,255,0.18);
  border-radius: 999px;
  color: var(--ink-1);
  font-size: 12.5px;
  cursor: pointer;
  transition: all .35s var(--ease-out-quart);
  white-space: nowrap;
  font-weight: 500;
  letter-spacing: 0.02em;
}

.barrage-item:hover {
  background: rgba(200,168,255,0.18);
  border-color: rgba(200,168,255,0.45);
  color: var(--ink-0);
  transform: translateY(-2px);
  box-shadow: 0 4px 14px rgba(200,168,255,0.15);
}

@keyframes barrageScroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

@keyframes barrageScrollReverse {
  0% { transform: translateX(-50%); }
  100% { transform: translateX(0); }
}

.big-input-wrap {
  position: relative;
}

.input-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  gap: 12px;
}

.settings-row {
  display: flex;
  justify-content: space-between;
  gap: 28px;
  margin-top: 32px;
}

.settings-row .setting-block {
  flex: 1;
}

.setting-block {
  min-width: 0;
  position: relative;
}

.setting-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  background: rgba(200,168,255,0.06);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-md);
  padding: 15px 18px;
  cursor: pointer;
  transition: all .35s var(--ease-out-quart);
  text-align: left;
}

.setting-header:hover {
  background: rgba(200,168,255,0.1);
  border-color: var(--card-border-strong);
}

.setting-title {
  color: var(--ink-2);
  font-size: 11px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-weight: 600;
}

.setting-value {
  color: var(--ink-0);
  font-size: 12.5px;
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
  flex: 1;
  text-align: right;
  margin: 0 10px;
}

.setting-arrow {
  font-size: 10px;
  color: var(--ink-3);
  transition: transform .35s var(--ease-out-quart);
  opacity: 0.7;
}

.setting-arrow.open {
  transform: rotate(180deg);
  opacity: 1;
}

.setting-content {
  position: absolute;
  top: calc(100% + 10px);
  left: 0;
  right: 0;
  background: var(--card-bg-strong);
  border: 1px solid var(--card-border-strong);
  border-radius: var(--radius-lg);
  overflow: hidden;
  z-index: 100;
  box-shadow: var(--shadow-2xl);
  backdrop-filter: blur(20px);
  animation: dropdownIn .3s var(--ease-out-expo);
}

@keyframes dropdownIn {
  from { opacity: 0; transform: translateY(-8px) scale(.98); }
  to { opacity: 1; transform: none; }
}

.style-picker-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(4, 2, 16, 0.7);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn .2s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.style-picker-panel {
  background: linear-gradient(145deg, rgba(32, 20, 62, 0.98), rgba(22, 14, 46, 0.99));
  border: 1px solid rgba(200, 168, 255, 0.25);
  border-radius: 20px;
  padding: 24px;
  min-width: 360px;
  max-width: 480px;
  box-shadow: 
    0 0 60px rgba(200, 168, 255, 0.2),
    0 30px 80px rgba(0, 0, 0, 0.7),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  animation: panelIn .3s var(--ease-out-expo);
}

@keyframes panelIn {
  from { opacity: 0; transform: scale(0.92) translateY(20px); }
  to { opacity: 1; transform: none; }
}

.style-picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(200, 168, 255, 0.12);
}

.style-picker-title {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 500;
  color: var(--ink-0);
  letter-spacing: 0.06em;
}

.style-picker-close {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(200, 168, 255, 0.08);
  border: 1px solid rgba(200, 168, 255, 0.15);
  color: var(--ink-2);
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all .25s;
}

.style-picker-close:hover {
  background: rgba(200, 168, 255, 0.15);
  color: var(--ink-0);
}

.style-picker-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.style-picker-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 12px;
  background: rgba(200, 168, 255, 0.06);
  border: 1px solid rgba(200, 168, 255, 0.12);
  border-radius: 14px;
  cursor: pointer;
  transition: all .3s var(--ease-out-quart);
}

.style-picker-item:hover {
  background: rgba(200, 168, 255, 0.12);
  border-color: rgba(200, 168, 255, 0.35);
  transform: translateY(-3px);
}

.style-picker-item.active {
  background: rgba(200, 168, 255, 0.18);
  border-color: rgba(200, 168, 255, 0.55);
  box-shadow: 0 0 24px rgba(200, 168, 255, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.style-picker-item .style-emoji {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.style-picker-item .style-name {
  color: var(--ink-1);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.02em;
  text-align: center;
}

.style-picker-item.active .style-name {
  color: var(--ink-0);
}

.mood-content {
  max-height: 240px;
}

.mood-scroll {
  display: flex;
  flex-wrap: wrap;
  overflow-y: auto;
  max-height: 240px;
  padding: 12px;
  gap: 6px;
}

.mood-scroll::-webkit-scrollbar {
  width: 6px;
}

.mood-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.mood-scroll::-webkit-scrollbar-thumb {
  background: rgba(200,168,255,0.2);
  border-radius: 3px;
}

.mood-tag {
  text-align: center;
  padding: 7px 14px;
  background: rgba(200,168,255,0.06);
  border: 1px solid rgba(200,168,255,0.15);
  border-radius: 999px;
  color: var(--ink-1);
  font-size: 12.5px;
  cursor: pointer;
  transition: all .3s var(--ease-out-quart);
  font-weight: 500;
  letter-spacing: 0.02em;
}

.mood-tag:hover {
  background: rgba(200,168,255,0.12);
  border-color: rgba(200,168,255,0.35);
  color: var(--ink-0);
  transform: translateY(-1px);
}

.mood-tag.active {
  background: linear-gradient(135deg, rgba(200,168,255,0.3), rgba(140,200,255,0.2));
  border-color: rgba(200,168,255,0.55);
  color: #fff;
  box-shadow: 0 0 14px rgba(200,168,255,0.25), inset 0 1px 0 rgba(255,255,255,0.1);
}

.style-content {
  max-height: 280px;
  width: 220px;
}

.style-scroll {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  overflow-y: auto;
  max-height: 280px;
  padding: 10px;
  gap: 6px;
}

.style-scroll::-webkit-scrollbar {
  width: 6px;
}

.style-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.style-scroll::-webkit-scrollbar-thumb {
  background: rgba(200,168,255,0.2);
  border-radius: 3px;
}

.style-card-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 8px;
  background: rgba(200,168,255,0.06);
  border: 1px solid rgba(200,168,255,0.12);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all .3s var(--ease-out-quart);
}

.style-card-item:hover {
  background: rgba(200,168,255,0.1);
  border-color: rgba(200,168,255,0.3);
  transform: translateY(-2px);
}

.style-card-item.active {
  background: rgba(200,168,255,0.14);
  border-color: rgba(200,168,255,0.5);
  box-shadow: 0 0 18px rgba(200,168,255,0.2);
}

.style-card-item .style-emoji {
  width: 24px;
  height: 24px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.style-card-item .style-name {
  color: var(--ink-1);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.02em;
}

.style-card-item.active .style-name {
  color: var(--ink-0);
}

.ratio-picker-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.ratio-picker-item {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 14px;
  background: rgba(200, 168, 255, 0.06);
  border: 1px solid rgba(200, 168, 255, 0.12);
  border-radius: 14px;
  cursor: pointer;
  transition: all .3s var(--ease-out-quart);
}

.ratio-picker-item:hover {
  background: rgba(200, 168, 255, 0.12);
  border-color: rgba(200, 168, 255, 0.35);
  transform: translateY(-3px);
}

.ratio-picker-item.active {
  background: rgba(200, 168, 255, 0.18);
  border-color: rgba(200, 168, 255, 0.55);
  box-shadow: 0 0 24px rgba(200, 168, 255, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.ratio-name {
  color: var(--ink-1);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.02em;
}

.ratio-picker-item.active .ratio-name {
  color: var(--ink-0);
}

.mood-picker-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.mood-picker-item {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px 12px;
  background: rgba(200, 168, 255, 0.06);
  border: 1px solid rgba(200, 168, 255, 0.12);
  border-radius: 12px;
  cursor: pointer;
  transition: all .3s var(--ease-out-quart);
}

.mood-picker-item:hover {
  background: rgba(200, 168, 255, 0.12);
  border-color: rgba(200, 168, 255, 0.35);
  transform: translateY(-2px);
}

.mood-picker-item.active {
  background: linear-gradient(135deg, rgba(200,168,255,0.3), rgba(140,200,255,0.2));
  border-color: rgba(200, 168, 255, 0.55);
  color: #fff;
  box-shadow: 0 0 14px rgba(200, 168, 255, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.mood-name {
  color: var(--ink-1);
  font-size: 12.5px;
  font-weight: 500;
  letter-spacing: 0.02em;
}

.mood-picker-item.active .mood-name {
  color: var(--ink-0);
}

.duration-picker-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.duration-picker-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 18px 14px;
  background: rgba(200, 168, 255, 0.06);
  border: 1px solid rgba(200, 168, 255, 0.12);
  border-radius: 14px;
  cursor: pointer;
  transition: all .3s var(--ease-out-quart);
}

.duration-picker-item:hover {
  background: rgba(200, 168, 255, 0.12);
  border-color: rgba(200, 168, 255, 0.35);
  transform: translateY(-3px);
}

.duration-picker-item.active {
  background: rgba(200, 168, 255, 0.18);
  border-color: rgba(200, 168, 255, 0.55);
  box-shadow: 0 0 24px rgba(200, 168, 255, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.duration-icon {
  font-size: 24px;
}

.duration-name {
  color: var(--ink-1);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.02em;
}

.duration-picker-item.active .duration-name {
  color: var(--ink-0);
}

.transition-overlay-full {
  position: fixed;
  inset: 0;
  background: rgba(4,2,16,0.92);
  backdrop-filter: blur(20px) saturate(120%);
  -webkit-backdrop-filter: blur(20px) saturate(120%);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: overlayIn .45s var(--ease-out-quart);
}

.transition-content {
  text-align: center;
  position: relative;
}

.transition-text {
  font-family: var(--font-display);
  font-size: 22px;
  background: linear-gradient(135deg, var(--accent-sky), var(--accent-lavender), var(--accent-rose));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  letter-spacing: 0.12em;
  margin-bottom: 28px;
  position: relative;
  z-index: 1;
  font-variation-settings: "opsz" 96;
  font-weight: 500;
}

.transition-progress-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  position: relative;
  z-index: 1;
}

.transition-progress {
  width: 280px;
  height: 5px;
  background: rgba(200,168,255,0.1);
  border-radius: 999px;
  overflow: hidden;
  position: relative;
}

.transition-progress-bar {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-rose), var(--accent-lavender), var(--accent-sky));
  border-radius: 999px;
  transition: width 0.1s ease-out;
  box-shadow: 0 0 14px rgba(200,168,255,0.5);
  position: relative;
}

.transition-progress-bar::after {
  content: '';
  position: absolute;
  right: 0;
  top: 0;
  width: 20px;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.8));
  border-radius: 0 999px 999px 0;
}

.transition-percentage {
  font-size: 15px;
  font-weight: 600;
  color: var(--ink-2);
  letter-spacing: 0.08em;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 900px) {
  .top-bar {
    padding: 12px 20px;
  }

  .brand-logo {
    width: 38px;
    height: 38px;
    font-size: 16px;
    border-radius: 12px;
  }

  .brand-text h1 {
    font-size: 16px;
  }

  .brand-sub {
    font-size: 9px;
    letter-spacing: 0.2em;
  }

  .nav-tab {
    padding: 7px 14px;
    font-size: 12px;
  }

  .app-main {
    padding: 76px 16px 80px;
  }

  .settings-row {
    flex-direction: column;
    gap: 12px;
  }

  .setting-content {
    position: relative;
    top: auto;
    margin-top: 10px;
  }

  .style-scroll {
    grid-template-columns: repeat(3, 1fr);
  }
}

.type-switcher {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 28px;
  padding: 6px;
  background: rgba(200,168,255,0.06);
  border: 1px solid rgba(200,168,255,0.12);
  border-radius: 999px;
  width: fit-content;
  margin-left: auto;
  margin-right: auto;
}

.type-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 22px;
  background: transparent;
  border: none;
  border-radius: 999px;
  color: var(--ink-2);
  font-size: 13.5px;
  cursor: pointer;
  transition: all .35s var(--ease-out-quart);
  font-weight: 500;
  letter-spacing: 0.02em;
}

.type-tab:hover {
  color: var(--ink-0);
  background: rgba(200,168,255,0.08);
}

.type-tab.active {
  background: linear-gradient(135deg, rgba(200,168,255,0.25), rgba(140,200,255,0.18));
  color: #fff;
  box-shadow: 0 0 18px rgba(200,168,255,0.2), inset 0 1px 0 rgba(255,255,255,0.08);
}

.type-tab-icon {
  font-size: 16px;
}

@media (max-width: 900px) {
  .top-bar {
    padding: 12px 20px;
  }

  .brand-logo {
    width: 38px;
    height: 38px;
    font-size: 16px;
    border-radius: 12px;
  }

  .brand-text h1 {
    font-size: 16px;
  }

  .brand-sub {
    font-size: 9px;
    letter-spacing: 0.2em;
  }

  .nav-tab {
    padding: 7px 14px;
    font-size: 12px;
  }

  .app-main {
    padding: 76px 16px 80px;
  }

  .settings-row {
    flex-direction: column;
    gap: 12px;
  }

  .setting-content {
    position: relative;
    top: auto;
    margin-top: 10px;
  }

  .style-scroll {
    grid-template-columns: repeat(3, 1fr);
  }

  .chat-container {
    height: 480px;
  }

  .type-tab {
    padding: 8px 16px;
    font-size: 12.5px;
  }
}

@media (max-width: 500px) {
  .style-scroll {
    grid-template-columns: repeat(2, 1fr);
  }

  .transition-progress {
    width: 220px;
  }

  .chat-container {
    height: 420px;
  }

  .message-bubble {
    max-width: 85%;
    font-size: 13px;
    padding: 10px 14px;
  }

  .avatar {
    width: 34px;
    height: 34px;
  }

  .type-switcher {
    width: 100%;
  }

  .type-tab {
    flex: 1;
    justify-content: center;
    padding: 8px 10px;
  }

  .type-tab-name {
    display: none;
  }

  .chat-hint span {
    font-size: 11.5px;
    padding: 5px 12px;
  }
}
</style>
