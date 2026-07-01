<template>
  <div class="gallery-page">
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
            @click="navigateTo(tab.id)"
          >
            {{ tab.name }}
          </button>
        </nav>
      </div>
    </div>

    <main class="gallery-main">
      <div class="gallery-hero">
        <h1 class="gallery-title">梦境画廊</h1>
        <p class="gallery-subtitle">探索他人的梦境世界，与同频的灵魂共鸣</p>
      </div>

      <div class="filter-bar">
        <div class="filter-row">
          <div class="filter-item">
            <span class="filter-label">风格</span>
            <n-select
              v-model:value="selectedStyle"
              class="filter-select"
              :options="styleOptions"
              placeholder="选择风格"
              :clearable="false"
            />
          </div>
          
          <div class="filter-item">
            <span class="filter-label">心情</span>
            <n-select
              v-model:value="selectedMood"
              class="filter-select"
              :options="moodOptions"
              placeholder="选择心情"
              :clearable="false"
            />
          </div>

          <div class="filter-item sort-item">
            <span class="filter-label">排序</span>
            <div class="sort-buttons">
              <button 
                :class="['sort-btn', { active: sortBy === 'latest' }]"
                @click="sortBy = 'latest'"
              >
                ✨ 最新
              </button>
              <button 
                :class="['sort-btn', { active: sortBy === 'hottest' }]"
                @click="sortBy = 'hottest'"
              >
                🔥 最热
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="filteredDreams.length === 0" class="empty-state">
        <div class="empty-icon">🌙</div>
        <h3 class="empty-title">暂无相关梦境</h3>
        <p class="empty-sub">换个筛选条件试试看吧</p>
      </div>

      <div v-else class="gallery-masonry">
        <div class="masonry-column">
          <div 
            v-for="(dream, index) in column1Dreams" 
            :key="dream.id"
            class="gallery-card"
            @click="openDetail(dream)"
          >
            <div class="card-image-wrap" :data-ratio="dream.ratio || '16:9'" :class="{ loading: !imageLoaded[dream.id] }">
              <img :src="proxyImageUrl(dream.imageUrl)" :alt="getDreamTitle(dream)" class="card-image" loading="lazy" @load="onImageLoad(dream.id)" @error="onImageError(dream.id)" />
              <div class="card-overlay">
                <div class="card-overlay-info">
                  <p class="card-prompt">{{ dream.prompt }}</p>
                </div>
              </div>
              <div class="card-badge">
                <span class="badge-icon">{{ getStyleInfo(dream.style).icon }}</span>
                <span class="badge-text">{{ getStyleInfo(dream.style).name }}</span>
              </div>
            </div>
            <div class="card-body">
              <h3 class="card-title">{{ getDreamTitle(dream) }}</h3>
              <div class="card-meta">
                <div class="author-info">
                  <span class="author-avatar">👤</span>
                  <span class="author-name">梦境创作者</span>
                </div>
                <div class="likes-info">
                  <span class="likes-icon">{{ likedDreams.includes(dream.id) ? '❤️' : '🤍' }}</span>
                  <span class="likes-count">{{ getLikesCount(dream) }}</span>
                </div>
              </div>
              <div class="card-tags">
                <span :class="['mood-tag', getMoodInfo(dream).color]">
                  {{ getMoodInfo(dream).label }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="masonry-column">
          <div 
            v-for="(dream, index) in column2Dreams" 
            :key="dream.id"
            class="gallery-card"
            @click="openDetail(dream)"
          >
            <div class="card-image-wrap" :data-ratio="dream.ratio || '16:9'" :class="{ loading: !imageLoaded[dream.id] }">
              <img :src="proxyImageUrl(dream.imageUrl)" :alt="getDreamTitle(dream)" class="card-image" loading="lazy" @load="onImageLoad(dream.id)" @error="onImageError(dream.id)" />
              <div class="card-overlay">
                <div class="card-overlay-info">
                  <p class="card-prompt">{{ dream.prompt }}</p>
                </div>
              </div>
              <div class="card-badge">
                <span class="badge-icon">{{ getStyleInfo(dream.style).icon }}</span>
                <span class="badge-text">{{ getStyleInfo(dream.style).name }}</span>
              </div>
            </div>
            <div class="card-body">
              <h3 class="card-title">{{ getDreamTitle(dream) }}</h3>
              <div class="card-meta">
                <div class="author-info">
                  <span class="author-avatar">👤</span>
                  <span class="author-name">梦境创作者</span>
                </div>
                <div class="likes-info">
                  <span class="likes-icon">{{ likedDreams.includes(dream.id) ? '❤️' : '🤍' }}</span>
                  <span class="likes-count">{{ getLikesCount(dream) }}</span>
                </div>
              </div>
              <div class="card-tags">
                <span :class="['mood-tag', getMoodInfo(dream).color]">
                  {{ getMoodInfo(dream).label }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="masonry-column">
          <div 
            v-for="(dream, index) in column3Dreams" 
            :key="dream.id"
            class="gallery-card"
            @click="openDetail(dream)"
          >
            <div class="card-image-wrap" :data-ratio="dream.ratio || '16:9'" :class="{ loading: !imageLoaded[dream.id] }">
              <img :src="proxyImageUrl(dream.imageUrl)" :alt="getDreamTitle(dream)" class="card-image" loading="lazy" @load="onImageLoad(dream.id)" @error="onImageError(dream.id)" />
              <div class="card-overlay">
                <div class="card-overlay-info">
                  <p class="card-prompt">{{ dream.prompt }}</p>
                </div>
              </div>
              <div class="card-badge">
                <span class="badge-icon">{{ getStyleInfo(dream.style).icon }}</span>
                <span class="badge-text">{{ getStyleInfo(dream.style).name }}</span>
              </div>
            </div>
            <div class="card-body">
              <h3 class="card-title">{{ getDreamTitle(dream) }}</h3>
              <div class="card-meta">
                <div class="author-info">
                  <span class="author-avatar">👤</span>
                  <span class="author-name">梦境创作者</span>
                </div>
                <div class="likes-info">
                  <span class="likes-icon">{{ likedDreams.includes(dream.id) ? '❤️' : '🤍' }}</span>
                  <span class="likes-count">{{ getLikesCount(dream) }}</span>
                </div>
              </div>
              <div class="card-tags">
                <span :class="['mood-tag', getMoodInfo(dream).color]">
                  {{ getMoodInfo(dream).label }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="masonry-column">
          <div 
            v-for="(dream, index) in column4Dreams" 
            :key="dream.id"
            class="gallery-card"
            @click="openDetail(dream)"
          >
            <div class="card-image-wrap" :data-ratio="dream.ratio || '16:9'" :class="{ loading: !imageLoaded[dream.id] }">
              <img :src="proxyImageUrl(dream.imageUrl)" :alt="getDreamTitle(dream)" class="card-image" loading="lazy" @load="onImageLoad(dream.id)" @error="onImageError(dream.id)" />
              <div class="card-overlay">
                <div class="card-overlay-info">
                  <p class="card-prompt">{{ dream.prompt }}</p>
                </div>
              </div>
              <div class="card-badge">
                <span class="badge-icon">{{ getStyleInfo(dream.style).icon }}</span>
                <span class="badge-text">{{ getStyleInfo(dream.style).name }}</span>
              </div>
            </div>
            <div class="card-body">
              <h3 class="card-title">{{ getDreamTitle(dream) }}</h3>
              <div class="card-meta">
                <div class="author-info">
                  <span class="author-avatar">👤</span>
                  <span class="author-name">梦境创作者</span>
                </div>
                <div class="likes-info">
                  <span class="likes-icon">{{ likedDreams.includes(dream.id) ? '❤️' : '🤍' }}</span>
                  <span class="likes-count">{{ getLikesCount(dream) }}</span>
                </div>
              </div>
              <div class="card-tags">
                <span :class="['mood-tag', getMoodInfo(dream).color]">
                  {{ getMoodInfo(dream).label }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <n-modal
      v-model:show="showDetail"
      preset="card"
      :bordered="false"
      size="large"
      class="detail-modal"
      :style="{ width: '900px', maxWidth: '95vw' }"
    >
      <template v-if="currentDream" #header>
        <div class="modal-header">
          <h2 class="modal-title">{{ getDreamTitle(currentDream) }}</h2>
        </div>
      </template>
      <div v-if="currentDream" class="modal-content">
        <div class="modal-image-wrap">
          <img :src="currentDream.imageUrl" :alt="getDreamTitle(currentDream)" class="modal-image" />
        </div>
        
        <div class="modal-info">
          <div class="author-section">
            <div class="author-avatar-large">👤</div>
            <div class="author-detail">
              <span class="author-name-large">梦境创作者</span>
              <span class="post-date">{{ formatDate(currentDream.createdAt) }}</span>
            </div>
          </div>

          <div class="prompt-section">
            <h4 class="section-label">梦境描述</h4>
            <p class="prompt-text">{{ currentDream.prompt }}</p>
          </div>

          <div class="tags-section">
            <div class="tag-row">
              <span class="tag-label">风格</span>
              <span class="style-tag">
                <span class="tag-icon">{{ getStyleInfo(currentDream.style).icon }}</span>
                {{ getStyleInfo(currentDream.style).name }}
              </span>
            </div>
            <div class="tag-row">
              <span class="tag-label">心情</span>
              <span :class="['mood-tag-large', getMoodInfo(currentDream).color]">
                {{ getMoodInfo(currentDream).label }}
              </span>
            </div>
          </div>

          <div class="action-section">
            <button 
              :class="['action-btn', { liked: likedDreams.includes(currentDream.id) }]"
              @click="toggleLike(currentDream.id)"
            >
              <span class="action-icon">{{ likedDreams.includes(currentDream.id) ? '❤️' : '🤍' }}</span>
              <span class="action-text">{{ likedDreams.includes(currentDream.id) ? '已点赞' : '点赞' }}</span>
              <span class="action-count">{{ getLikesCount(currentDream) }}</span>
            </button>
            <button 
              :class="['action-btn', { collected: collectedDreams.includes(currentDream.id) }]"
              @click="toggleCollect(currentDream.id)"
            >
              <span class="action-icon">{{ collectedDreams.includes(currentDream.id) ? '⭐' : '☆' }}</span>
              <span class="action-text">{{ collectedDreams.includes(currentDream.id) ? '已收藏' : '收藏' }}</span>
            </button>
          </div>
        </div>
      </div>
    </n-modal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { STYLES, MOODS } from '../utils/constants'
import { useDreamStore } from '../store/dreamStore'
import { proxyImageUrl } from '../utils/api'

const router = useRouter()
const { state } = useDreamStore()

const tabs = [
  { id: 'welcome', name: '首页' },
  { id: 'create', name: '创建' },
  { id: 'gallery', name: '画廊' },
  { id: 'profile', name: '我的' }
]

const currentTab = ref('gallery')
const selectedStyle = ref('all')
const selectedMood = ref('all')
const sortBy = ref('latest')
const showDetail = ref(false)
const currentDream = ref(null)
const likedDreams = ref([])
const collectedDreams = ref([])
const likeIncrements = ref({})
const imageLoaded = ref({})

const styles = STYLES
const moods = MOODS

const styleOptions = computed(() => [
  { value: 'all', label: '全部风格' },
  ...styles.map(s => ({ value: s.id, label: s.icon + ' ' + s.name }))
])

const moodOptions = computed(() => [
  { value: 'all', label: '全部心情' },
  ...moods.map(m => ({ value: m.value, label: m.label }))
])

const filteredDreams = computed(() => {
  let filtered = state.dreams.filter(d => d.isPublic)

  if (selectedStyle.value && selectedStyle.value !== 'all') {
    filtered = filtered.filter(d => d.style === selectedStyle.value)
  }

  if (selectedMood.value && selectedMood.value !== 'all') {
    filtered = filtered.filter(d => 
      d.mood === selectedMood.value || 
      (d.moods && d.moods.includes(selectedMood.value))
    )
  }

  if (sortBy.value === 'latest') {
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  } else if (sortBy.value === 'hottest') {
    filtered.sort((a, b) => (b.likes || 0) - (a.likes || 0))
  }

  return filtered
})

const column1Dreams = computed(() => filteredDreams.value.filter((_, i) => i % 4 === 0))
const column2Dreams = computed(() => filteredDreams.value.filter((_, i) => i % 4 === 1))
const column3Dreams = computed(() => filteredDreams.value.filter((_, i) => i % 4 === 2))
const column4Dreams = computed(() => filteredDreams.value.filter((_, i) => i % 4 === 3))

function getStyleInfo(styleId) {
  const style = styles.find(s => s.id === styleId)
  return style || { name: '未知风格', icon: '✨' }
}

function getMoodInfo(dream) {
  const moodValue = dream.mood || (dream.moods && dream.moods.length > 0 ? dream.moods[0] : null)
  if (!moodValue) return { label: '未知心情', color: 'default' }
  const mood = moods.find(m => m.value === moodValue)
  return mood || { label: '未知心情', color: 'default' }
}

function getDreamTitle(dream) {
  if (dream.title) return dream.title
  return dream.prompt.substring(0, 12) + (dream.prompt.length > 12 ? '...' : '')
}

function goHome() {
  router.push('/welcome')
}

function navigateTo(tabId) {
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

function openDetail(dream) {
  currentDream.value = dream
  showDetail.value = true
}

function toggleLike(dreamId) {
  const index = likedDreams.value.indexOf(dreamId)
  if (index > -1) {
    likedDreams.value.splice(index, 1)
    if (likeIncrements.value[dreamId]) {
      likeIncrements.value[dreamId]--
    }
  } else {
    likedDreams.value.push(dreamId)
    likeIncrements.value[dreamId] = (likeIncrements.value[dreamId] || 0) + 1
  }
}

function toggleCollect(dreamId) {
  const index = collectedDreams.value.indexOf(dreamId)
  if (index > -1) {
    collectedDreams.value.splice(index, 1)
  } else {
    collectedDreams.value.push(dreamId)
  }
}

function getLikesCount(dream) {
  return (dream.likes || 0) + (likeIncrements.value[dream.id] || 0)
}

function formatDate(dateStr) {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now - date
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60))
    if (hours === 0) {
      const minutes = Math.floor(diff / (1000 * 60))
      return `${minutes} 分钟前`
    }
    return `${hours} 小时前`
  } else if (days === 1) {
    return '昨天'
  } else if (days < 7) {
    return `${days} 天前`
  } else {
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
  }
}

function onImageLoad(id) {
  imageLoaded.value[id] = true
}

function onImageError(id) {
  imageLoaded.value[id] = true
}
</script>

<style scoped>
.gallery-page {
  min-height: 100vh;
  position: relative;
  z-index: 2;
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

.gallery-main {
  position: relative;
  z-index: 2;
  padding: 100px 32px 100px;
  max-width: 1280px;
  margin: 0 auto;
}

.gallery-hero {
  text-align: center;
  margin-bottom: 40px;
  position: relative;
}

.gallery-hero::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 400px;
  height: 200px;
  background: radial-gradient(ellipse, rgba(200, 168, 255, 0.15), transparent 70%);
  pointer-events: none;
  filter: blur(20px);
}

.gallery-title {
  margin: 0 0 12px;
  font-family: var(--font-display);
  font-size: clamp(32px, 5vw, 52px);
  font-weight: 400;
  letter-spacing: 0.06em;
  font-variation-settings: "opsz" 144;
  background: linear-gradient(135deg, #fff 0%, #e8d5ff 30%, var(--accent-lavender) 55%, var(--accent-sky) 80%, var(--accent-rose) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  position: relative;
  line-height: 1.2;
}

.gallery-subtitle {
  margin: 0;
  font-size: 14px;
  color: var(--ink-2);
  letter-spacing: 0.08em;
  font-style: italic;
  font-family: var(--font-display);
  font-weight: 400;
  opacity: 0.85;
}

.filter-bar {
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-xl);
  padding: 20px 24px;
  margin-bottom: 32px;
  backdrop-filter: blur(16px) saturate(130%);
  -webkit-backdrop-filter: blur(16px) saturate(130%);
  box-shadow: var(--shadow-lg);
  position: relative;
  overflow: hidden;
}

.filter-bar::before {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  background: linear-gradient(135deg, rgba(200, 168, 255, .3), transparent 40%, rgba(140, 200, 255, .2));
  padding: 1px;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  opacity: 0.7;
}

.filter-bar::after {
  content: '';
  position: absolute;
  top: 0;
  left: 15%;
  right: 15%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  pointer-events: none;
  opacity: 0.5;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 32px;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.filter-label {
  font-size: 12px;
  color: var(--ink-2);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-weight: 500;
  flex-shrink: 0;
}

.filter-select {
  width: 160px;
}

.sort-item {
  margin-left: auto;
}

.sort-buttons {
  display: flex;
  gap: 8px;
}

.sort-btn {
  background: rgba(200, 168, 255, 0.04);
  border: 1px solid var(--card-border);
  color: var(--ink-1);
  padding: 8px 20px;
  border-radius: 999px;
  font-size: 12px;
  cursor: pointer;
  font-weight: 500;
  letter-spacing: 0.04em;
  transition: all .35s var(--ease-out-quart);
}

.sort-btn:hover {
  color: var(--ink-0);
  border-color: var(--card-border-strong);
  background: rgba(200, 168, 255, 0.08);
}

.sort-btn.active {
  background: linear-gradient(135deg, rgba(200, 168, 255, 0.25), rgba(140, 200, 255, 0.18));
  color: #fff;
  border-color: rgba(200, 168, 255, 0.55);
  box-shadow: 0 0 18px rgba(200, 168, 255, 0.25);
}

.gallery-masonry {
  display: flex;
  gap: 16px;
  justify-content: center;
}

.masonry-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: calc(25% - 12px);
}

.gallery-card {
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  cursor: pointer;
  transition: all .45s var(--ease-out-expo);
  backdrop-filter: blur(16px) saturate(130%);
  -webkit-backdrop-filter: blur(16px) saturate(130%);
  box-shadow: var(--shadow-lg);
  position: relative;
  display: flex;
  flex-direction: column;
}

.card-image-wrap {
  position: relative;
  overflow: hidden;
}

.card-image-wrap[data-ratio="16:9"] {
  aspect-ratio: 16 / 9;
}

.card-image-wrap[data-ratio="9:16"] {
  aspect-ratio: 9 / 16;
}

.card-image-wrap[data-ratio="1:1"] {
  aspect-ratio: 1 / 1;
}

.card-image-wrap[data-ratio="4:5"] {
  aspect-ratio: 4 / 5;
}

.card-image-wrap.loading {
  background: linear-gradient(135deg, rgba(25, 15, 45, 0.95), rgba(35, 20, 60, 0.95), rgba(25, 15, 45, 0.95));
  background-size: 300% 300%;
  animation: glassShimmer 3s ease-in-out infinite;
  overflow: hidden;
}

.card-image-wrap.loading .card-image {
  opacity: 0;
}

.card-image-wrap.loading::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(
    45deg,
    transparent 30%,
    rgba(255, 255, 255, 0.03) 45%,
    rgba(255, 255, 255, 0.08) 50%,
    rgba(255, 255, 255, 0.03) 55%,
    transparent 70%
  );
  animation: glassReflect 2.5s ease-in-out infinite;
  z-index: 1;
}

.card-image-wrap.loading::after {
  content: '';
  position: absolute;
  top: 8px;
  left: 8px;
  right: 8px;
  bottom: 8px;
  border-radius: 12px;
  border: 1px solid rgba(200, 168, 255, 0.12);
  background: linear-gradient(
    135deg,
    rgba(200, 168, 255, 0.04) 0%,
    rgba(140, 200, 255, 0.02) 50%,
    rgba(200, 168, 255, 0.04) 100%
  );
  z-index: 0;
}

@keyframes glassShimmer {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

@keyframes glassReflect {
  0% { transform: translateX(-100%) translateY(-100%) rotate(45deg); }
  100% { transform: translateX(100%) translateY(100%) rotate(45deg); }
}

.gallery-card::before {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  background: linear-gradient(135deg, rgba(200, 168, 255, .35), transparent 40%, rgba(140, 200, 255, .25));
  padding: 1px;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  opacity: 0;
  transition: opacity .45s var(--ease-out-quart);
  z-index: 1;
}

.gallery-card:hover {
  transform: translateY(-8px) scale(1.02);
  border-color: var(--card-border-strong);
  box-shadow: 
    0 28px 60px rgba(4, 2, 18, 0.7),
    0 0 0 1px rgba(200, 168, 255, 0.2),
    0 0 50px rgba(200, 168, 255, 0.12);
}

.gallery-card:hover::before {
  opacity: 1;
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform .6s var(--ease-out-expo);
}

.gallery-card:hover .card-image {
  transform: scale(1.08);
}

.card-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 30%, rgba(6, 3, 18, 0.85) 100%);
  opacity: 0;
  transition: opacity .4s var(--ease-out-quart);
  display: flex;
  align-items: flex-end;
  padding: 16px;
}

.gallery-card:hover .card-overlay {
  opacity: 1;
}

.card-overlay-info {
  transform: translateY(10px);
  transition: transform .45s var(--ease-out-expo);
}

.gallery-card:hover .card-overlay-info {
  transform: translateY(0);
}

.card-prompt {
  margin: 0;
  font-size: 12px;
  color: var(--ink-1);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(8, 5, 20, 0.75);
  border: 1px solid var(--card-border);
  padding: 5px 12px;
  border-radius: 999px;
  backdrop-filter: blur(8px);
  z-index: 2;
}

.badge-icon {
  font-size: 14px;
}

.badge-text {
  font-size: 11px;
  color: var(--ink-0);
  font-weight: 500;
  letter-spacing: 0.02em;
}

.card-body {
  padding: 16px 18px 18px;
}

.card-title {
  margin: 0 0 10px;
  font-size: 15px;
  font-weight: 600;
  color: var(--ink-0);
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.author-avatar {
  font-size: 18px;
}

.author-name {
  font-size: 12px;
  color: var(--ink-2);
  font-weight: 500;
}

.likes-info {
  display: flex;
  align-items: center;
  gap: 4px;
}

.likes-icon {
  font-size: 14px;
}

.likes-count {
  font-size: 12px;
  color: var(--ink-2);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.card-tags {
  display: flex;
  gap: 6px;
}

.mood-tag {
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 999px;
  color: var(--ink-1);
  border: 1px solid rgba(200, 168, 255, 0.15);
  font-weight: 500;
  letter-spacing: 0.02em;
}

.empty-state {
  text-align: center;
  padding: 100px 20px;
  color: var(--ink-2);
}

.empty-icon {
  font-size: 64px;
  opacity: .5;
  margin-bottom: 16px;
}

.empty-title {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-size: 18px;
  color: var(--ink-1);
  letter-spacing: 0.04em;
  font-weight: 400;
}

.empty-sub {
  margin: 0;
  font-size: 13px;
  color: var(--ink-3);
}

.detail-modal :deep(.n-modal-mask) {
  background: rgba(4, 2, 16, 0.85) !important;
  backdrop-filter: blur(20px) saturate(140%);
  -webkit-backdrop-filter: blur(20px) saturate(140%);
}

.detail-modal :deep(.n-card) {
  background: linear-gradient(145deg, rgba(32, 20, 62, 0.97), rgba(22, 14, 46, 0.98)) !important;
  border: none !important;
  border-radius: 24px !important;
  backdrop-filter: blur(20px) !important;
  box-shadow:
    0 0 60px rgba(200, 168, 255, 0.2),
    0 30px 80px rgba(0, 0, 0, 0.7),
    inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
  position: relative;
  overflow: hidden;
}

.detail-modal :deep(.n-card)::before {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  background: linear-gradient(135deg, rgba(200, 168, 255, .5), transparent 35%, rgba(140, 200, 255, .4) 65%, transparent 100%);
  padding: 1px;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  opacity: 0.7;
  z-index: 1;
}

.detail-modal :deep(.n-card)::after {
  content: '';
  position: absolute;
  top: 0;
  left: 15%;
  right: 15%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.15), transparent);
  pointer-events: none;
  z-index: 2;
}

.detail-modal :deep(.n-card__header) {
  border-bottom: 1px solid rgba(200, 168, 255, 0.1) !important;
  padding: 28px 32px 22px !important;
  position: relative;
  z-index: 3;
}

.detail-modal :deep(.n-card__content) {
  padding: 0 !important;
  position: relative;
  z-index: 3;
}

.modal-header {
  text-align: center;
}

.modal-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 500;
  letter-spacing: 0.04em;
  background: linear-gradient(135deg, #fff, var(--accent-lavender), var(--accent-sky));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-variation-settings: "opsz" 120;
}

.modal-content {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 0;
}

.modal-image-wrap {
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.modal-image {
  width: 100%;
  height: auto;
  max-height: 500px;
  object-fit: contain;
  border-radius: var(--radius-md);
}

.modal-info {
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.author-section {
  display: flex;
  align-items: center;
  gap: 14px;
}

.author-avatar-large {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 24px;
  background: linear-gradient(135deg, var(--accent-lavender), var(--accent-sky));
  box-shadow: 0 4px 14px rgba(200, 168, 255, 0.35);
}

.author-detail {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.author-name-large {
  font-size: 15px;
  font-weight: 600;
  color: var(--ink-0);
}

.post-date {
  font-size: 12px;
  color: var(--ink-3);
}

.prompt-section {
  background: rgba(8, 5, 20, 0.5);
  border-radius: var(--radius-md);
  padding: 16px 18px;
  border-left: 3px solid var(--accent-lavender);
}

.section-label {
  margin: 0 0 10px;
  font-size: 11px;
  color: var(--ink-3);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-weight: 600;
}

.prompt-text {
  margin: 0;
  font-size: 13px;
  color: var(--ink-1);
  line-height: 1.75;
}

.tags-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tag-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.tag-label {
  font-size: 12px;
  color: var(--ink-3);
  font-weight: 500;
  min-width: 40px;
}

.style-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(200, 168, 255, 0.12);
  border: 1px solid rgba(200, 168, 255, 0.25);
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12px;
  color: var(--ink-0);
  font-weight: 500;
}

.mood-tag-large {
  font-size: 12px;
  padding: 6px 14px;
  border-radius: 999px;
  color: var(--ink-0);
  border: 1px solid rgba(200, 168, 255, 0.25);
  font-weight: 500;
}

.action-section {
  display: flex;
  gap: 12px;
  margin-top: auto;
  padding-top: 20px;
  border-top: 1px solid rgba(200, 168, 255, 0.08);
}

.action-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(200, 168, 255, 0.06);
  border: 1px solid var(--card-border);
  color: var(--ink-1);
  padding: 12px 16px;
  border-radius: var(--radius-md);
  font-size: 13px;
  cursor: pointer;
  font-weight: 500;
  transition: all .35s var(--ease-out-quart);
}

.action-btn:hover {
  background: rgba(200, 168, 255, 0.12);
  border-color: var(--card-border-strong);
  color: var(--ink-0);
  transform: translateY(-2px);
}

.action-btn.liked {
  background: rgba(255, 184, 212, 0.15);
  border-color: rgba(255, 184, 212, 0.4);
  color: var(--accent-rose);
}

.action-btn.collected {
  background: rgba(255, 216, 144, 0.15);
  border-color: rgba(255, 216, 144, 0.4);
  color: var(--accent-gold);
}

.action-icon {
  font-size: 16px;
}

.action-count {
  font-size: 12px;
  opacity: 0.8;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 1100px) {
  .masonry-column {
    width: calc(33.33% - 11px);
  }

  .gallery-masonry > .masonry-column:nth-child(4) {
    display: none;
  }
}

@media (max-width: 900px) {
  .gallery-main {
    padding: 90px 20px 80px;
  }

  .masonry-column {
    width: calc(50% - 8px);
  }

  .gallery-masonry > .masonry-column:nth-child(3),
  .gallery-masonry > .masonry-column:nth-child(4) {
    display: none;
  }

  .filter-bar {
    padding: 20px;
  }

  .modal-content {
    grid-template-columns: 1fr;
  }

  .modal-image-wrap {
    padding: 20px;
  }

  .modal-info {
    padding: 24px;
  }
}

@media (max-width: 600px) {
  .masonry-column {
    width: 100%;
  }

  .gallery-masonry > .masonry-column:not(:first-child) {
    display: none;
  }

  .gallery-title {
    letter-spacing: 0.04em;
  }

  .filter-group {
    gap: 10px;
  }

  .filter-label {
    min-width: auto;
    width: 100%;
  }
}
</style>
