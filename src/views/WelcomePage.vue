<template>
  <div class="welcome-page">
    <!-- 流星背景 -->
    <div class="shooting-stars">
      <div class="shooting-star" style="top: 20%; animation-delay: 0s; animation-duration: 3s;"></div>
      <div class="shooting-star" style="top: 55%; animation-delay: 1.5s; animation-duration: 3s;"></div>
    </div>
    
    <!-- 顶部导航栏 -->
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

    <!-- 英雄区域 -->
    <div class="hero-section">
      <div class="hero-glow"></div>
      <div class="hero-particles">
        <span v-for="n in 12" :key="n" class="hero-particle" :style="getParticleStyle(n)"></span>
      </div>
      <h1 class="hero-main-title">拾梦笺</h1>
      <p class="hero-subtitle">梦境记录与创作</p>
      <p class="hero-desc">
        在这里，每一个梦境都能成为一幅画作。用文字描绘你脑海中的奇幻世界，
        AI 将为你编织出独一无二的视觉记忆，让梦境不再随风消散。
      </p>
    </div>

    <!-- 开始创作按钮 -->
    <div class="cta-section">
      <button class="cta-btn" @click="startCreate">
        <span class="cta-icon">✦</span>
        <span class="cta-text">开始创作</span>
      </button>
      <p class="cta-sub">开启你的梦境之旅</p>
    </div>

    <!-- 功能介绍区域 -->
    <div class="features-section">
      <div class="features-header">
        <h2 class="section-title">核心功能</h2>
        <p class="section-subtitle">让每一个梦境都能被珍藏、被分享、被传承</p>
      </div>
      
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon-wrap">
            <div class="feature-glow"></div>
            <div class="feature-icon-ring"></div>
            <span class="feature-icon">🌙</span>
          </div>
          <h3 class="feature-title">梦境捕捉</h3>
          <p class="feature-desc">醒来后几分钟内，脑海中闪过的画面与情感——用文字快速记录，让 AI 帮你抓住那些转瞬即逝的梦。</p>
          <div class="feature-tags">
            <span class="feature-tag">即时记录</span>
            <span class="feature-tag">灵感留存</span>
          </div>
        </div>
        <div class="feature-card">
          <div class="feature-icon-wrap">
            <div class="feature-glow"></div>
            <div class="feature-icon-ring"></div>
            <span class="feature-icon">🎨</span>
          </div>
          <h3 class="feature-title">AI 织梦</h3>
          <p class="feature-desc">文字 → 画作的魔法转换。AI 深度理解你的梦境描述，融合艺术风格与情感氛围，生成专属于你的视觉梦境。</p>
          <div class="feature-tags">
            <span class="feature-tag">16+ 艺术风格</span>
            <span class="feature-tag">智能氛围匹配</span>
          </div>
        </div>
        <div class="feature-card">
          <div class="feature-icon-wrap">
            <div class="feature-glow"></div>
            <div class="feature-icon-ring"></div>
            <span class="feature-icon">🖼️</span>
          </div>
          <h3 class="feature-title">梦境画廊</h3>
          <p class="feature-desc">专属的梦境收藏空间，可选择私密珍藏，或公开分享与同频的梦境探索者共鸣，让梦连接更多心灵。</p>
          <div class="feature-tags">
            <span class="feature-tag">公开/私密</span>
            <span class="feature-tag">社区互动</span>
          </div>
        </div>
        <div class="feature-card">
          <div class="feature-icon-wrap">
            <div class="feature-glow"></div>
            <div class="feature-icon-ring"></div>
            <span class="feature-icon">🔄</span>
          </div>
          <h3 class="feature-title">风格切换</h3>
          <p class="feature-desc">同一梦境，多种诠释。随时切换艺术风格，重新生成不同视觉表达，找到最能触动人心的那一张。</p>
          <div class="feature-tags">
            <span class="feature-tag">实时重绘</span>
            <span class="feature-tag">多版本对比</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 使用指南弹窗 -->
    <div v-if="showGuide" class="modal-overlay" @click.self="showGuide = false">
      <div class="modal-dialog large">
        <button class="modal-close-btn" @click="showGuide = false">×</button>
        <div class="modal-header">
          <h3 class="modal-title">使用指南</h3>
        </div>
        <div class="modal-body">
          <div class="guide-steps">
            <div class="guide-step">
              <div class="guide-step-number">1</div>
              <div class="guide-step-content">
                <h4>描述你的梦境</h4>
                <p>用文字记录你脑海中的画面，可以是昨晚的梦境，也可以是心中的幻想。越详细，生成效果越精彩。</p>
              </div>
            </div>
            <div class="guide-step">
              <div class="guide-step-number">2</div>
              <div class="guide-step-content">
                <h4>选择风格和氛围</h4>
                <p>挑选你喜欢的艺术风格，添加氛围标签来定义梦境的情感基调，让 AI 更精准地理解你的想象。</p>
              </div>
            </div>
            <div class="guide-step">
              <div class="guide-step-number">3</div>
              <div class="guide-step-content">
                <h4>生成并保存</h4>
                <p>点击生成按钮，等待梦境被编织成画面。保存到你的画廊，随时重温那些美好的想象。</p>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-primary" @click="startCreate">开始创作</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const tabs = [
  { id: 'welcome', name: '首页' },
  { id: 'create', name: '创建' },
  { id: 'gallery', name: '画廊' },
  { id: 'profile', name: '我的' }
]

const currentTab = ref('welcome')
const showGuide = ref(false)

function goHome() {
  router.push('/welcome')
}

function navigateTo(tabId) {
  currentTab.value = tabId
  switch (tabId) {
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

function startCreate() {
  showGuide.value = false
  router.push('/create')
}

function getParticleStyle(n) {
  const positions = [
    { left: '10%', top: '20%', delay: '0s' },
    { left: '25%', top: '15%', delay: '0.5s' },
    { left: '40%', top: '25%', delay: '1s' },
    { left: '55%', top: '10%', delay: '1.5s' },
    { left: '70%', top: '30%', delay: '2s' },
    { left: '85%', top: '20%', delay: '2.5s' },
    { left: '15%', top: '70%', delay: '0.3s' },
    { left: '30%', top: '80%', delay: '0.8s' },
    { left: '50%', top: '75%', delay: '1.3s' },
    { left: '65%', top: '85%', delay: '1.8s' },
    { left: '80%', top: '70%', delay: '2.3s' },
    { left: '90%', top: '80%', delay: '2.8s' }
  ]
  return positions[n - 1] || { left: '50%', top: '50%', delay: '0s' }
}

</script>

<style scoped>
.welcome-page {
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

.hero-section {
  position: relative;
  text-align: center;
  padding: 140px 32px 80px;
  max-width: 880px;
  margin: 0 auto;
}

.hero-glow {
  position: absolute;
  top: 42%;
  left: 50%;
  width: 600px;
  height: 500px;
  transform: translate(-50%, -50%);
  background: 
    radial-gradient(ellipse 350px 280px at 50% 50%, rgba(200,168,255,0.22), transparent 65%),
    radial-gradient(ellipse 280px 220px at 50% 50%, rgba(140,200,255,0.12), transparent 70%);
  animation: heroGlowPulse 6s ease-in-out infinite;
  pointer-events: none;
  filter: blur(20px);
}

@keyframes heroGlowPulse {
  0%, 100% { opacity: 0.7; transform: translate(-50%, -50%) scale(1); }
  50% { opacity: 1; transform: translate(-50%, -50%) scale(1.12); }
}

.hero-particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: visible;
}

.hero-particle {
  position: absolute;
  width: 3px;
  height: 3px;
  background: rgba(255,255,255,0.7);
  border-radius: 50%;
  box-shadow: 0 0 6px rgba(200,168,255,0.6);
  animation: particleFloatUp 7s ease-in-out infinite;
}

@keyframes particleFloatUp {
  0%, 100% { 
    transform: translateY(0) scale(1);
    opacity: 0.3;
  }
  50% { 
    transform: translateY(-30px) scale(1.6);
    opacity: 1;
  }
}

.hero-main-title {
  margin: 0 0 18px;
  font-family: var(--font-display);
  font-size: clamp(44px, 8vw, 76px);
  font-weight: 400;
  letter-spacing: 0.08em;
  font-variation-settings: "opsz" 144;
  background: linear-gradient(135deg, #fff 0%, #e8d5ff 30%, var(--accent-lavender) 55%, var(--accent-sky) 80%, var(--accent-rose) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  position: relative;
  line-height: 1.15;
  animation: titleFadeIn 1.2s var(--ease-out-expo) both;
}

@keyframes titleFadeIn {
  from { opacity: 0; transform: translateY(20px); filter: blur(8px); }
  to { opacity: 1; transform: translateY(0); filter: blur(0); }
}

.hero-subtitle {
  margin: 0 0 32px;
  font-family: var(--font-display);
  font-size: clamp(14px, 2vw, 20px);
  color: var(--ink-2);
  letter-spacing: 0.35em;
  font-weight: 400;
  font-style: italic;
  opacity: 0.9;
  animation: titleFadeIn 1.2s var(--ease-out-expo) 0.15s both;
}

.hero-desc {
  margin: 0;
  font-size: 15px;
  color: var(--ink-1);
  line-height: 2;
  max-width: 620px;
  margin: 0 auto;
  letter-spacing: 0.02em;
  animation: titleFadeIn 1.2s var(--ease-out-expo) 0.3s both;
}

.features-section {
  padding: 90px 32px;
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
}

.features-section::before {
  content: '';
  position: absolute;
  inset: 0;
  background: 
    radial-gradient(ellipse 400px 300px at 20% 50%, rgba(200,168,255,0.12), transparent 60%),
    radial-gradient(ellipse 350px 250px at 80% 50%, rgba(140,200,255,0.1), transparent 55%);
  pointer-events: none;
  filter: blur(30px);
}

.features-section::after {
  content: '';
  position: absolute;
  top: 20%;
  left: 50%;
  transform: translateX(-50%);
  width: 80%;
  height: 60%;
  background: linear-gradient(180deg, rgba(255,255,255,0.02) 0%, transparent 50%, rgba(255,255,255,0.02) 100%);
  pointer-events: none;
}

.features-header {
  text-align: center;
  margin-bottom: 60px;
  position: relative;
}

.section-title {
  margin: 0 0 12px;
  font-family: var(--font-display);
  font-size: clamp(24px, 3.5vw, 36px);
  font-weight: 400;
  letter-spacing: 0.06em;
  font-variation-settings: "opsz" 120;
  position: relative;
  background: linear-gradient(135deg, #fff 0%, var(--accent-lavender) 50%, var(--accent-sky) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.section-subtitle {
  margin: 0;
  font-size: 14px;
  color: var(--ink-2);
  letter-spacing: 0.08em;
  font-style: italic;
  font-family: var(--font-display);
  font-weight: 400;
  opacity: 0.85;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: -24px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 1.5px;
  background: linear-gradient(90deg, transparent, var(--accent-lavender), transparent);
  opacity: 0.7;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 28px;
}

.feature-card {
  background: linear-gradient(145deg, rgba(25,18,50,0.5), rgba(18,12,40,0.4));
  border: 1px solid rgba(200,168,255,0.18);
  border-radius: var(--radius-xl);
  padding: 32px 28px;
  text-align: left;
  transition: all .45s var(--ease-out-expo);
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  backdrop-filter: blur(24px) saturate(140%);
  -webkit-backdrop-filter: blur(24px) saturate(140%);
  box-shadow: 
    0 4px 20px rgba(0,0,0,0.3),
    inset 0 1px 0 rgba(255,255,255,0.05);
}

.feature-card::before {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  background: linear-gradient(135deg, rgba(200,168,255,.35), transparent 40%, rgba(140,200,255,.28));
  padding: 1px;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  opacity: 0;
  transition: opacity .45s var(--ease-out-quart);
}

.feature-card::after {
  content: '';
  position: absolute;
  top: 0;
  left: 15%;
  right: 15%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
  pointer-events: none;
  opacity: 0.5;
}

.feature-card:hover {
  transform: translateY(-6px);
  border-color: var(--card-border-strong);
  box-shadow: 
    var(--shadow-2xl),
    0 0 50px rgba(200,168,255,0.15);
}

.feature-card:hover::before {
  opacity: 1;
}

.feature-icon-wrap {
  position: relative;
  width: 72px;
  height: 72px;
  margin-bottom: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.feature-glow {
  position: absolute;
  inset: -14px;
  background: radial-gradient(circle, rgba(200,168,255,0.3) 0%, transparent 70%);
  animation: featureGlow 3.5s ease-in-out infinite;
  border-radius: 50%;
}

.feature-icon-ring {
  position: absolute;
  inset: 0;
  border: 1.5px solid rgba(200,168,255,0.35);
  border-radius: 50%;
  animation: ringRotate 10s linear infinite;
}

.feature-icon-ring::before {
  content: '';
  position: absolute;
  top: -3px;
  left: 50%;
  width: 5px;
  height: 5px;
  background: var(--accent-lavender);
  border-radius: 50%;
  box-shadow: 0 0 10px var(--accent-lavender);
}

@keyframes ringRotate {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes featureGlow {
  0%, 100% { opacity: 0.25; transform: scale(0.9); }
  50% { opacity: 0.55; transform: scale(1.1); }
}

.feature-icon {
  font-size: 34px;
  position: relative;
  z-index: 1;
  filter: drop-shadow(0 2px 8px rgba(0,0,0,0.3));
}

.feature-badge {
  position: absolute;
  top: 20px;
  right: 20px;
  font-size: 10px;
  padding: 4px 12px;
  background: linear-gradient(135deg, var(--accent-lavender), var(--accent-sky));
  color: #1a1038;
  border-radius: 999px;
  font-weight: 600;
  letter-spacing: 0.12em;
  z-index: 2;
  text-transform: uppercase;
  box-shadow: 0 4px 12px rgba(200,168,255,0.35);
}

.feature-title {
  margin: 0 0 14px;
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--ink-0);
  font-variation-settings: "opsz" 96;
}

.feature-desc {
  margin: 0 0 24px;
  font-size: 14px;
  color: var(--ink-1);
  line-height: 1.9;
  letter-spacing: 0.01em;
  flex: 1;
}

.feature-tags {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.feature-tag {
  font-size: 11.5px;
  padding: 6px 14px;
  background: rgba(200,168,255,0.08);
  border: 1px solid rgba(200,168,255,0.18);
  border-radius: 999px;
  color: var(--ink-1);
  letter-spacing: 0.04em;
  font-weight: 500;
  transition: all .3s var(--ease-out-quart);
}

.feature-tag:hover {
  background: rgba(200,168,255,0.15);
  border-color: rgba(200,168,255,0.35);
  color: var(--ink-0);
}

.cta-section {
  text-align: center;
  padding: 24px 32px 40px;
  position: relative;
}

.cta-section::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 300px;
  height: 120px;
  background: radial-gradient(ellipse, rgba(200,168,255,0.08), transparent 65%);
  pointer-events: none;
  filter: blur(20px);
}

.cta-btn {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #8b6dff 0%, #6d4fd4 45%, #4a7fd4 100%);
  color: #fff;
  border: none;
  padding: 16px 52px;
  border-radius: 999px;
  font-size: 15px;
  letter-spacing: 0.18em;
  font-weight: 600;
  cursor: pointer;
  box-shadow:
    0 12px 35px rgba(109,79,212,0.45),
    0 0 40px rgba(200,168,255,0.25),
    inset 0 1px 0 rgba(255,255,255,0.25),
    inset 0 -2px 4px rgba(0,0,0,0.2);
  transition: all .4s var(--ease-out-expo);
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.cta-btn::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(180px 60px at 20% 25%, rgba(255,255,255,.3), transparent 60%);
  mix-blend-mode: screen;
}

.cta-btn:hover {
  transform: translateY(-4px) scale(1.02);
  box-shadow:
    0 18px 50px rgba(109,79,212,0.55),
    0 0 60px rgba(200,168,255,0.35),
    inset 0 1px 0 rgba(255,255,255,0.3);
  filter: brightness(1.08);
}

.cta-btn:active {
  transform: translateY(-2px) scale(1);
  filter: brightness(0.97);
}

.cta-icon {
  font-size: 16px;
  position: relative;
  z-index: 1;
}

.cta-text {
  position: relative;
  z-index: 1;
}

.cta-sub {
  margin: 10px 0 0;
  font-size: 12px;
  color: var(--ink-2);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  font-weight: 500;
}

.guide-steps {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.guide-step {
  display: flex;
  gap: 18px;
  align-items: flex-start;
}

.guide-step-number {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-lavender), var(--accent-sky));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
  color: #1a1038;
  flex-shrink: 0;
  box-shadow: 0 4px 14px rgba(200,168,255,0.35);
}

.guide-step-content h4 {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 600;
  color: var(--ink-0);
  letter-spacing: 0.02em;
}

.guide-step-content p {
  margin: 0;
  font-size: 13px;
  color: var(--ink-1);
  line-height: 1.75;
  letter-spacing: 0.01em;
}

@media (max-width: 900px) {
  .features-grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}

@media (max-width: 768px) {
  .top-bar {
    padding: 12px 16px;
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

  .hero-section {
    padding: 100px 20px 60px;
  }

  .hero-main-title {
    letter-spacing: 0.06em;
    margin-bottom: 14px;
  }

  .hero-subtitle {
    letter-spacing: 0.25em;
    margin-bottom: 24px;
  }

  .hero-desc {
    font-size: 14px;
    line-height: 1.9;
    max-width: 100%;
  }

  .features-section {
    padding: 60px 20px;
  }

  .features-header {
    margin-bottom: 44px;
  }

  .feature-card {
    padding: 28px 24px;
  }

  .feature-icon-wrap {
    width: 56px;
    height: 56px;
    margin-bottom: 18px;
  }

  .feature-icon {
    font-size: 26px;
  }

  .feature-title {
    font-size: 18px;
    margin-bottom: 12px;
  }

  .feature-desc {
    font-size: 13px;
    margin-bottom: 18px;
    line-height: 1.85;
  }

  .feature-tags {
    gap: 8px;
  }

  .feature-tag {
    font-size: 11px;
    padding: 5px 12px;
  }

  .feature-main-card {
    padding: 32px 24px;
    animation: none;
  }

  .feature-icon-wrap.main-icon {
    width: 64px;
    height: 64px;
    margin-bottom: 20px;
  }

  .feature-icon-wrap.main-icon .feature-icon {
    font-size: 32px;
  }

  .feature-main-card .feature-title {
    font-size: 20px;
    margin-bottom: 12px;
  }

  .feature-main-card .feature-desc {
    font-size: 13.5px;
    margin-bottom: 20px;
  }

  .cta-section {
    padding: 20px 20px 32px;
  }

  .cta-btn {
    padding: 14px 40px;
    font-size: 14px;
    letter-spacing: 0.15em;
  }

  .guide-dialog {
    padding: 32px 24px 28px;
  }

  .guide-title {
    font-size: 19px;
    margin-bottom: 22px;
  }

  .guide-step-number {
    width: 34px;
    height: 34px;
    font-size: 14px;
  }
}
</style>