<template>
  <div class="profile-page">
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

    <div class="profile-content" @click="closeDropdown">
      <div class="profile-header">
        <div class="profile-avatar">
          <span class="avatar-icon">👤</span>
        </div>
        <div class="profile-info">
          <h2 class="profile-title">梦境创作者</h2>
          <p class="profile-subtitle">探索你创造的梦境世界</p>
        </div>
        <div class="profile-stats">
          <div class="stat-item">
            <span class="stat-value">{{ totalDreams }}</span>
            <span class="stat-label">已创建</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-value">{{ publicDreams }}</span>
            <span class="stat-label">公开</span>
          </div>
        </div>
      </div>

      <div class="filter-section">
        <div class="filter-buttons">
          <button 
            v-for="filter in filters" 
            :key="filter.value"
            :class="['filter-btn', { active: activeFilter === filter.value }]"
            @click="activeFilter = filter.value; selectedFolder = null"
          >
            {{ filter.label }}
          </button>
        </div>
        <div class="edit-area">
          <button 
            v-if="!isEditMode"
            class="edit-btn"
            @click="enterEditMode"
          >
            <span>✏️</span> 编辑
          </button>
          <div v-else class="edit-actions">
            <button class="edit-action-btn" @click="cancelEditMode">取消</button>
            <button class="edit-action-btn danger" @click="deleteSelected">删除选中</button>
            <button class="edit-action-btn primary" @click="showCreateFolder = true">整理到文件夹</button>
          </div>
        </div>
      </div>

      <div v-if="folders.length > 0" class="folder-section">
        <div class="folder-header">
          <span class="folder-title">📁 我的文件夹</span>
          <span v-if="selectedFolder" class="folder-clear" @click="selectedFolder = null">清除筛选</span>
        </div>
        <div class="folder-list">
          <div 
            v-for="folder in folders" 
            :key="folder.name"
            :class="['folder-item', { active: selectedFolder === folder.name }]"
            @click="toggleFolder(folder.name)"
          >
            <span class="folder-icon">📂</span>
            <span class="folder-name">{{ folder.name }}</span>
            <span class="folder-count">{{ folder.count }}个</span>
          </div>
        </div>
      </div>

      <div v-if="filteredDreams.length === 0" class="empty-state">
        <div class="empty-icon">🌙</div>
        <h3 class="empty-title">还没有梦境</h3>
        <p class="empty-sub">点击上方「创建」按钮，开始编织你的第一个梦境</p>
      </div>

      <div v-else class="cards-masonry">
        <div 
          v-for="dream in filteredDreams" 
          :key="dream.id"
          class="card-wrapper"
        >
          <div 
            class="dream-card"
            :class="{ selected: isEditMode && selectedIds.includes(dream.id) }"
            @click="handleCardClick(dream)"
          >
            <div class="dc-thumb" :data-ratio="dream.ratio || '16:9'">
              <div class="dc-thumb-inner">
                <img :src="proxyImageUrl(dream.imageUrl)" :alt="dream.prompt" class="gen-image" />
              </div>
              <div class="privacy-dropdown" :class="{ open: openDropdown === dream.id }">
                <button 
                  :class="['dc-privacy', { public: dream.isPublic }]"
                  @click.stop="toggleDropdown(dream.id)"
                >
                  <span>{{ dream.isPublic ? '🌐 公开' : '🔒 私密' }}</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dropdown-arrow">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
                <div class="privacy-menu">
                  <button 
                    class="menu-item"
                    :class="{ active: dream.isPublic }"
                    @click.stop="selectPrivacy(dream, true)"
                  >
                    🌐 公开
                  </button>
                  <button 
                    class="menu-item"
                    :class="{ active: !dream.isPublic }"
                    @click.stop="selectPrivacy(dream, false)"
                  >
                    🔒 私密
                  </button>
                </div>
              </div>
              <div v-if="isEditMode && selectedIds.includes(dream.id)" class="selected-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
            </div>
            <div class="dc-body">
              <p class="dc-text">{{ dream.prompt.substring(0, 50) }}{{ dream.prompt.length > 50 ? '...' : '' }}</p>
              <div class="dc-meta">
                <span class="dc-date">{{ formatDate(new Date(dream.createdAt)) }}</span>
                <span class="dc-tag">{{ getStyleName(dream.style) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showConfirm" class="modal-overlay" @click.self="cancelDelete">
      <div class="modal-dialog">
        <button class="modal-close-btn" @click="cancelDelete">×</button>
        <div class="modal-header">
          <h3 class="modal-title">确认删除</h3>
        </div>
        <div class="modal-body" style="text-align: center;">
          <p>确定要删除这个梦境吗？此操作无法撤销。</p>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="cancelDelete">取消</button>
          <button class="btn btn-danger" @click="confirmDelete">删除</button>
        </div>
      </div>
    </div>

    <div v-if="showCreateFolder" class="modal-overlay" @click.self="showCreateFolder = false">
      <div class="modal-dialog">
        <button class="modal-close-btn" @click="showCreateFolder = false">×</button>
        <div class="modal-header">
          <h3 class="modal-title">创建文件夹</h3>
        </div>
        <div class="modal-body">
          <input 
            v-model="folderName"
            type="text" 
            class="folder-input"
            placeholder="输入文件夹名称"
            maxlength="20"
            @keyup.enter="createFolder"
          />
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" @click="showCreateFolder = false">取消</button>
          <button class="btn btn-primary" @click="createFolder">创建</button>
        </div>
      </div>
    </div>

    <div v-if="toastMessage" class="toast">{{ toastMessage }}</div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDreamStore } from '../store/dreamStore'
import { STYLES } from '../utils/constants'
import { formatDate, proxyImageUrl } from '../utils/api'

const router = useRouter()
const { state, setCurrentDream, deleteDream, updateDream } = useDreamStore()

const tabs = [
  { id: 'welcome', name: '首页' },
  { id: 'create', name: '创建' },
  { id: 'gallery', name: '画廊' },
  { id: 'profile', name: '我的' }
]

const filters = [
  { value: 'all', label: '全部' },
  { value: 'public', label: '公开' },
  { value: 'private', label: '私密' }
]

const currentTab = ref('profile')
const activeFilter = ref('all')
const showConfirm = ref(false)
const showCreateFolder = ref(false)
const dreamToDelete = ref(null)
const toastMessage = ref('')
const isEditMode = ref(false)
const selectedIds = ref([])
const folderName = ref('')
const selectedFolder = ref(null)
const openDropdown = ref(null)

const totalDreams = computed(() => state.dreams.length)
const publicDreams = computed(() => state.dreams.filter(d => d.isPublic).length)

const folders = computed(() => {
  const folderMap = {}
  state.dreams.forEach(dream => {
    if (dream.folder) {
      folderMap[dream.folder] = (folderMap[dream.folder] || 0) + 1
    }
  })
  return Object.entries(folderMap).map(([name, count]) => ({ name, count }))
})

const filteredDreams = computed(() => {
  let result = state.dreams
  
  if (activeFilter.value === 'public') {
    result = result.filter(d => d.isPublic)
  } else if (activeFilter.value === 'private') {
    result = result.filter(d => !d.isPublic)
  }
  
  if (selectedFolder.value) {
    result = result.filter(d => d.folder === selectedFolder.value)
  }
  
  return result
})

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

function goHome() {
  router.push('/welcome')
}

function getStyleName(styleId) {
  const style = STYLES.find(s => s.id === styleId)
  return style ? style.name : '未知'
}

function handleCardClick(dream) {
  if (isEditMode.value) {
    const index = selectedIds.value.indexOf(dream.id)
    if (index === -1) {
      selectedIds.value.push(dream.id)
    } else {
      selectedIds.value.splice(index, 1)
    }
  } else {
    setCurrentDream(dream)
    router.push('/result')
  }
}

function showDeleteConfirm(dream) {
  dreamToDelete.value = dream
  showConfirm.value = true
}

function cancelDelete() {
  showConfirm.value = false
  dreamToDelete.value = null
}

function confirmDelete() {
  if (dreamToDelete.value) {
    deleteDream(dreamToDelete.value.id)
    showToast('梦境已删除')
  }
  showConfirm.value = false
  dreamToDelete.value = null
}

function showToast(message) {
  toastMessage.value = message
  setTimeout(() => {
    toastMessage.value = ''
  }, 3000)
}

function toggleDropdown(dreamId) {
  openDropdown.value = openDropdown.value === dreamId ? null : dreamId
}

function selectPrivacy(dream, isPublic) {
  updateDream(dream.id, { isPublic })
  showToast(isPublic ? '已设为公开' : '已设为私密')
  openDropdown.value = null
}

function closeDropdown() {
  openDropdown.value = null
}

function enterEditMode() {
  isEditMode.value = true
  selectedIds.value = []
}

function cancelEditMode() {
  isEditMode.value = false
  selectedIds.value = []
}

function toggleFolder(folderName) {
  selectedFolder.value = selectedFolder.value === folderName ? null : folderName
}

function deleteSelected() {
  if (selectedIds.value.length === 0) {
    showToast('请先选择要删除的梦境')
    return
  }
  
  selectedIds.value.forEach(id => {
    deleteDream(id)
  })
  
  showToast(`已删除 ${selectedIds.value.length} 个梦境`)
  selectedIds.value = []
  isEditMode.value = false
}

function createFolder() {
  if (!folderName.value.trim()) {
    showToast('请输入文件夹名称')
    return
  }
  
  selectedIds.value.forEach(id => {
    const dream = state.dreams.find(d => d.id === id)
    if (dream) {
      updateDream(id, { folder: folderName.value.trim() })
    }
  })
  
  showToast(`已将 ${selectedIds.value.length} 个梦境整理到「${folderName.value}」文件夹`)
  folderName.value = ''
  selectedIds.value = []
  isEditMode.value = false
  showCreateFolder.value = false
}
</script>

<style scoped>
.profile-page {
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

.profile-content {
  position: relative;
  z-index: 2;
  padding: 100px 32px 60px;
  max-width: 1240px;
  margin: 0 auto;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 28px;
  padding: 36px;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-xl);
  margin-bottom: 32px;
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(16px) saturate(130%);
  -webkit-backdrop-filter: blur(16px) saturate(130%);
  box-shadow: var(--shadow-lg);
}

.profile-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 15%;
  right: 15%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
  pointer-events: none;
}

.profile-avatar {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(200,168,255,0.35), rgba(140,200,255,0.25));
  border: 2px solid rgba(200,168,255,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 30px rgba(200,168,255,0.25);
  position: relative;
  flex-shrink: 0;
}

.avatar-icon {
  font-size: 40px;
  filter: drop-shadow(0 2px 8px rgba(0,0,0,0.2));
}

.profile-info {
  flex: 1;
  min-width: 0;
}

.profile-title {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 500;
  letter-spacing: 0.02em;
  font-variation-settings: "opsz" 120;
  background: linear-gradient(135deg, #fff 0%, var(--accent-lavender) 50%, var(--accent-sky) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  line-height: 1.2;
}

.profile-subtitle {
  margin: 0;
  font-size: 14px;
  color: var(--ink-2);
  letter-spacing: 0.04em;
  font-style: italic;
  font-family: var(--font-display);
  font-weight: 400;
  opacity: 0.9;
}

.profile-stats {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 18px 28px;
  background: rgba(200,168,255,0.08);
  border-radius: var(--radius-lg);
  border: 1px solid var(--card-border);
  flex-shrink: 0;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 60px;
}

.stat-value {
  font-family: var(--font-display);
  font-size: 32px;
  font-weight: 500;
  color: var(--ink-0);
  letter-spacing: 0.02em;
  font-variation-settings: "opsz" 96;
  line-height: 1;
}

.stat-label {
  font-size: 11px;
  color: var(--ink-2);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-weight: 500;
}

.stat-divider {
  width: 1px;
  height: 44px;
  background: var(--card-border);
}

.filter-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
  flex-wrap: wrap;
  gap: 16px;
}

.filter-buttons {
  display: flex;
  gap: 10px;
}

.edit-area {
  display: flex;
  align-items: center;
  gap: 12px;
}

.filter-btn {
  background: rgba(200,168,255,0.06);
  border: 1px solid var(--card-border);
  color: var(--ink-1);
  padding: 10px 22px;
  border-radius: 999px;
  font-size: 12.5px;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: all .35s var(--ease-out-quart);
  font-weight: 500;
}

.filter-btn:hover {
  color: var(--ink-0);
  border-color: var(--card-border-strong);
  background: rgba(200,168,255,0.12);
  transform: translateY(-1px);
}

.filter-btn.active {
  background: linear-gradient(135deg, rgba(200,168,255,0.25), rgba(140,200,255,0.18));
  color: #fff;
  border-color: rgba(200,168,255,0.5);
  box-shadow: 0 0 18px rgba(200,168,255,0.25);
}

.cards-masonry {
  column-count: 4;
  column-gap: 16px;
}

.card-wrapper {
  break-inside: avoid;
  margin-bottom: 16px;
}

@media (max-width: 1200px) {
  .cards-masonry {
    column-count: 3;
  }
}

@media (max-width: 900px) {
  .cards-masonry {
    column-count: 2;
    column-gap: 14px;
  }

  .card-wrapper {
    margin-bottom: 14px;
  }
}

@media (max-width: 600px) {
  .cards-masonry {
    column-count: 1;
  }
}

.dream-card {
  position: relative;
  cursor: pointer;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  transition: transform .35s var(--ease-out-quart), border-color .35s var(--ease-out-quart), box-shadow .35s var(--ease-out-quart);
}

.dream-card:hover {
  transform: translateY(-6px);
  border-color: var(--card-border-strong);
  box-shadow:
    var(--shadow-xl),
    0 0 30px rgba(200,168,255,0.12);
}

.dream-card.selected {
  border: 2px solid transparent;
  background: 
    linear-gradient(var(--card-bg), var(--card-bg)) padding-box,
    linear-gradient(135deg, var(--accent-lavender), var(--accent-sky), var(--accent-rose)) border-box;
  transform: scale(1.025);
  box-shadow:
    0 0 0 1px rgba(200,168,255,0.3),
    0 0 30px rgba(200,168,255,0.45),
    0 0 60px rgba(200,168,255,0.25),
    0 20px 50px rgba(4, 2, 18, 0.65);
}

.dc-thumb {
  position: relative;
  width: 100%;
  overflow: hidden;
}

.dc-thumb-inner {
  position: relative;
  width: 100%;
  height: 100%;
}

.dc-thumb[data-ratio="16:9"] {
  aspect-ratio: 16 / 9;
}

.dc-thumb[data-ratio="9:16"] {
  aspect-ratio: 9 / 16;
}

.dc-thumb[data-ratio="1:1"] {
  aspect-ratio: 1 / 1;
}

.dc-thumb[data-ratio="4:5"] {
  aspect-ratio: 4 / 5;
}

.dc-thumb::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 50%, rgba(6, 3, 18, 0.55) 100%);
  opacity: 0;
  transition: opacity .35s var(--ease-out-quart);
  pointer-events: none;
  z-index: 2;
}

.dream-card:hover .dc-thumb::after {
  opacity: 1;
}

.dc-thumb::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(200,168,255,0.25), rgba(140,200,255,0.15));
  opacity: 0;
  transition: opacity .35s var(--ease-out-quart);
  pointer-events: none;
  z-index: 1;
}

.dream-card.selected .dc-thumb::before {
  opacity: 1;
}

.dc-thumb-inner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform .35s var(--ease-out-quart);
}

.dream-card:hover .dc-thumb-inner img {
  transform: scale(1.08);
}

.dream-card.selected .dc-thumb-inner img {
  transform: scale(1.06);
}

.selected-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-lavender), var(--accent-sky));
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
  box-shadow: 
    0 0 20px rgba(200,168,255,0.6),
    0 4px 12px rgba(109, 79, 212, 0.4),
    inset 0 1px 0 rgba(255,255,255,0.3);
  animation: badgePopIn .35s var(--ease-out-expo);
}

.selected-badge svg {
  width: 20px;
  height: 20px;
}

@keyframes badgePopIn {
  0% {
    opacity: 0;
    transform: scale(0.5);
  }
  60% {
    transform: scale(1.15);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

.privacy-dropdown {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 3;
}

.dc-privacy {
  font-size: 10px;
  letter-spacing: 0.1em;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(8, 5, 20, 0.75);
  color: var(--ink-2);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid var(--card-border);
  font-weight: 500;
  cursor: pointer;
  transition: all .35s var(--ease-out-quart);
  display: flex;
  align-items: center;
  gap: 6px;
}

.dropdown-arrow {
  width: 12px;
  height: 12px;
  transition: transform .35s var(--ease-out-quart);
}

.privacy-dropdown.open .dropdown-arrow {
  transform: rotate(180deg);
}

.privacy-menu {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 6px;
  background: rgba(10, 6, 24, 0.95);
  border: 1px solid var(--card-border-strong);
  border-radius: var(--radius-md);
  backdrop-filter: blur(16px) saturate(130%);
  -webkit-backdrop-filter: blur(16px) saturate(130%);
  overflow: hidden;
  min-width: 100px;
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.5),
    0 0 20px rgba(200,168,255,0.1);
  opacity: 0;
  visibility: hidden;
  transform: translateY(-8px) scale(0.95);
  transition: all .25s var(--ease-out-quart);
}

.privacy-dropdown.open .privacy-menu {
  opacity: 1;
  visibility: visible;
  transform: translateY(0) scale(1);
}

.menu-item {
  width: 100%;
  padding: 10px 16px;
  font-size: 12px;
  color: var(--ink-1);
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all .2s var(--ease-out-quart);
  text-align: left;
  font-weight: 500;
}

.menu-item:hover {
  background: rgba(200,168,255,0.1);
  color: var(--ink-0);
}

.menu-item.active {
  color: var(--accent-lavender);
  background: rgba(200,168,255,0.08);
}

.dc-privacy:active {
  animation: privacyToggle .4s var(--ease-out-expo);
}

@keyframes privacyToggle {
  0% { transform: scale(1); }
  40% { transform: scale(0.9); }
  100% { transform: scale(1); }
}

.dc-privacy:hover {
  transform: scale(1.05);
  background: rgba(8, 5, 20, 0.9);
  border-color: rgba(200,168,255,0.3);
}

.dc-privacy.public {
  color: var(--accent-mint);
  border-color: rgba(168, 240, 208, 0.4);
  background: rgba(168, 240, 208, 0.15);
}

.dc-privacy.public:hover {
  background: rgba(168, 240, 208, 0.25);
  border-color: rgba(168, 240, 208, 0.6);
}

.dc-body {
  padding: 14px 16px 16px;
}

.dc-text {
  margin: 0 0 10px;
  font-size: 13px;
  color: var(--ink-0);
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.dc-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: var(--ink-3);
}

.dc-tag {
  background: rgba(200,168,255,0.08);
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(200,168,255,0.15);
  font-size: 10px;
  color: var(--ink-2);
  font-weight: 500;
  letter-spacing: 0.04em;
}

.empty-state {
  text-align: center;
  padding: 100px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
  opacity: 0.5;
  filter: drop-shadow(0 4px 16px rgba(200,168,255,0.2));
}

.empty-title {
  font-family: var(--font-display);
  font-size: 22px;
  color: var(--ink-1);
  margin-bottom: 10px;
  font-weight: 400;
  letter-spacing: 0.04em;
}

.empty-sub {
  font-size: 14px;
  color: var(--ink-3);
  letter-spacing: 0.02em;
}

.folder-section {
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-xl);
  padding: 18px 22px;
  margin-bottom: 24px;
  backdrop-filter: blur(16px) saturate(130%);
  -webkit-backdrop-filter: blur(16px) saturate(130%);
}

.folder-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.folder-title {
  font-size: 12px;
  color: var(--ink-2);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-weight: 500;
}

.folder-clear {
  font-size: 12px;
  color: rgba(200,168,255,0.6);
  cursor: pointer;
  transition: all .3s;
}

.folder-clear:hover {
  color: rgba(200,168,255,1);
}

.folder-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.folder-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(200,168,255,0.06);
  border: 1px solid var(--card-border);
  border-radius: 999px;
  cursor: pointer;
  transition: all .35s var(--ease-out-quart);
}

.folder-item:hover {
  background: rgba(200,168,255,0.1);
  border-color: rgba(200,168,255,0.3);
  transform: translateY(-1px);
}

.folder-item.active {
  background: linear-gradient(135deg, rgba(200,168,255,0.25), rgba(140,200,255,0.18));
  border-color: rgba(200,168,255,0.55);
  box-shadow: 0 0 18px rgba(200,168,255,0.25);
}

.folder-icon {
  font-size: 14px;
}

.folder-name {
  font-size: 12px;
  color: var(--ink-1);
  font-weight: 500;
}

.folder-item.active .folder-name {
  color: #fff;
}

.folder-count {
  font-size: 11px;
  color: var(--ink-3);
  background: rgba(0,0,0,0.2);
  padding: 2px 8px;
  border-radius: 999px;
}

.folder-item.active .folder-count {
  background: rgba(255,255,255,0.15);
  color: rgba(255,255,255,0.8);
}

.folder-input {
  width: 100%;
  padding: 13px 16px;
  background: rgba(8,5,20,0.65);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-md);
  color: var(--ink-0);
  font-size: 14px;
  font-family: inherit;
  outline: none;
  transition: all .35s var(--ease-out-quart);
}

.folder-input:focus {
  border-color: rgba(200,168,255,0.5);
  box-shadow: 0 0 0 4px rgba(200,168,255,0.08);
}

.btn {
  padding: 12px 30px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all .35s var(--ease-out-quart);
  letter-spacing: 0.06em;
  border: none;
}

.btn-ghost {
  background: rgba(200,168,255,0.08);
  color: var(--ink-1);
  border: 1px solid rgba(200,168,255,0.25);
}

.btn-ghost:hover {
  color: var(--ink-0);
  border-color: rgba(200,168,255,0.45);
  background: rgba(200,168,255,0.14);
  transform: translateY(-2px);
}

.btn-danger {
  background: linear-gradient(135deg, #ff7878, #ee5253);
  color: #fff;
  box-shadow: 0 6px 20px rgba(255,82,82,0.35), inset 0 1px 0 rgba(255,255,255,0.25);
}

.btn-danger:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(255,82,82,0.5);
  filter: brightness(1.08);
}

.btn-primary {
  background: linear-gradient(135deg, var(--accent-lavender), var(--accent-sky));
  color: #1a1038;
  box-shadow: 0 6px 20px rgba(200,168,255,0.35), inset 0 1px 0 rgba(255,255,255,0.3);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 28px rgba(200,168,255,0.5);
  filter: brightness(1.05);
}

.edit-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(200,168,255,0.08);
  border: 1px solid rgba(200,168,255,0.2);
  color: var(--ink-1);
  padding: 10px 18px;
  border-radius: 999px;
  font-size: 12.5px;
  cursor: pointer;
  transition: all .35s var(--ease-out-quart);
  font-weight: 500;
  letter-spacing: 0.02em;
}

.edit-btn:hover {
  background: rgba(200,168,255,0.16);
  border-color: rgba(200,168,255,0.4);
  color: var(--ink-0);
  transform: translateY(-1px);
}

.edit-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.edit-action-btn {
  background: rgba(200,168,255,0.08);
  border: 1px solid rgba(200,168,255,0.2);
  color: var(--ink-1);
  padding: 9px 16px;
  border-radius: 999px;
  font-size: 12.5px;
  cursor: pointer;
  transition: all .35s var(--ease-out-quart);
  font-weight: 500;
  letter-spacing: 0.02em;
}

.edit-action-btn:hover {
  background: rgba(200,168,255,0.16);
  border-color: rgba(200,168,255,0.4);
  color: var(--ink-0);
  transform: translateY(-1px);
}

.edit-action-btn.danger {
  background: rgba(255, 107, 107, 0.1);
  border-color: rgba(255, 107, 107, 0.3);
  color: #ff7878;
}

.edit-action-btn.danger:hover {
  background: rgba(255, 107, 107, 0.18);
  border-color: rgba(255, 107, 107, 0.5);
}

.edit-action-btn.primary {
  background: linear-gradient(135deg, rgba(200,168,255,0.25), rgba(140,200,255,0.18));
  border-color: rgba(200,168,255,0.45);
  color: #fff;
  box-shadow: 0 0 14px rgba(200,168,255,0.2);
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

  .profile-header {
    flex-direction: column;
    text-align: center;
    padding: 28px 24px;
    gap: 20px;
  }

  .profile-stats {
    width: 100%;
    justify-content: center;
  }

  .profile-content {
    padding: 80px 16px 60px;
  }

  .profile-title {
    font-size: 24px;
  }

  .profile-avatar {
    width: 76px;
    height: 76px;
  }

  .avatar-icon {
    font-size: 34px;
  }
}

@media (max-width: 900px) {
  .dream-card.selected {
    transform: scale(1.02);
  }
  
  .selected-badge {
    width: 32px;
    height: 32px;
    top: 8px;
    right: 8px;
  }
  
  .selected-badge svg {
    width: 18px;
    height: 18px;
  }
}

@media (max-width: 600px) {
  .dream-card.selected {
    transform: scale(1.015);
  }
}

@media (max-width: 500px) {
  .filter-section {
    justify-content: center;
  }

  .filter-btn {
    padding: 8px 16px;
    font-size: 12px;
  }

  .profile-stats {
    gap: 16px;
    padding: 14px 20px;
  }

  .stat-value {
    font-size: 26px;
  }
  
  .selected-badge {
    width: 30px;
    height: 30px;
  }
  
  .selected-badge svg {
    width: 16px;
    height: 16px;
  }
}
</style>
