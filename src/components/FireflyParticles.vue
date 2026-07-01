<template>
  <div class="firefly-container" :class="{ visible: isVisible }">
    <canvas ref="canvasRef" class="firefly-canvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, onBeforeUnmount } from 'vue'

const props = defineProps({
  count: {
    type: Number,
    default: 30
  },
  colors: {
    type: Array,
    default: () => ['#ffd890', '#a8f0d0', '#ffffff']
  },
  speed: {
    type: Number,
    default: 1
  }
})

const canvasRef = ref(null)
const isVisible = ref(false)

let ctx = null
let animationId = null
let particles = []
let width = 0
let height = 0
let resizeObserver = null

class Particle {
  constructor(canvasWidth, canvasHeight, colors, speedFactor) {
    this.x = Math.random() * canvasWidth
    this.y = Math.random() * canvasHeight
    this.size = Math.random() * 3 + 1.5
    this.baseSpeedX = (Math.random() - 0.5) * 0.8 * speedFactor
    this.baseSpeedY = (Math.random() - 0.5) * 0.8 * speedFactor
    this.speedX = this.baseSpeedX
    this.speedY = this.baseSpeedY
    this.color = colors[Math.floor(Math.random() * colors.length)]
    this.glowIntensity = Math.random() * 0.5 + 0.5
    this.baseGlow = this.glowIntensity
    this.twinkleSpeed = Math.random() * 0.02 + 0.01
    this.twinklePhase = Math.random() * Math.PI * 2
    this.wanderAngle = Math.random() * Math.PI * 2
    this.wanderSpeed = Math.random() * 0.02 + 0.01
    this.wanderRadius = Math.random() * 0.5 + 0.2
  }

  update(canvasWidth, canvasHeight, speedFactor) {
    this.wanderAngle += this.wanderSpeed
    this.speedX = this.baseSpeedX + Math.cos(this.wanderAngle) * this.wanderRadius * speedFactor
    this.speedY = this.baseSpeedY + Math.sin(this.wanderAngle) * this.wanderRadius * speedFactor

    this.x += this.speedX * speedFactor
    this.y += this.speedY * speedFactor

    if (this.x < -20) this.x = canvasWidth + 20
    if (this.x > canvasWidth + 20) this.x = -20
    if (this.y < -20) this.y = canvasHeight + 20
    if (this.y > canvasHeight + 20) this.y = -20

    this.twinklePhase += this.twinkleSpeed
    this.glowIntensity = this.baseGlow * (0.5 + 0.5 * Math.sin(this.twinklePhase))
  }

  draw(ctx) {
    const glowSize = this.size * 8 * this.glowIntensity
    const gradient = ctx.createRadialGradient(
      this.x, this.y, 0,
      this.x, this.y, glowSize
    )
    
    const alpha = 0.8 * this.glowIntensity
    gradient.addColorStop(0, this.color)
    gradient.addColorStop(0.1, this.hexToRgba(this.color, alpha * 0.8))
    gradient.addColorStop(0.4, this.hexToRgba(this.color, alpha * 0.3))
    gradient.addColorStop(1, this.hexToRgba(this.color, 0))

    ctx.beginPath()
    ctx.arc(this.x, this.y, glowSize, 0, Math.PI * 2)
    ctx.fillStyle = gradient
    ctx.fill()

    ctx.beginPath()
    ctx.arc(this.x, this.y, this.size * this.glowIntensity, 0, Math.PI * 2)
    ctx.fillStyle = '#ffffff'
    ctx.fill()
  }

  hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  }
}

function initCanvas() {
  const canvas = canvasRef.value
  if (!canvas) return

  ctx = canvas.getContext('2d')
  resizeCanvas()
}

function resizeCanvas() {
  const canvas = canvasRef.value
  if (!canvas || !canvas.parentElement) return

  const container = canvas.parentElement
  width = container.clientWidth
  height = container.clientHeight

  const dpr = window.devicePixelRatio || 1
  canvas.width = width * dpr
  canvas.height = height * dpr
  canvas.style.width = width + 'px'
  canvas.style.height = height + 'px'
  ctx.scale(dpr, dpr)

  initParticles()
}

function initParticles() {
  particles = []
  const particleCount = Math.min(Math.max(props.count, 25), 35)
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle(width, height, props.colors, props.speed))
  }
}

function animate() {
  if (!ctx) return

  ctx.clearRect(0, 0, width, height)

  ctx.globalCompositeOperation = 'lighter'

  particles.forEach(p => {
    p.update(width, height, props.speed)
    p.draw(ctx)
  })

  ctx.globalCompositeOperation = 'source-over'

  animationId = requestAnimationFrame(animate)
}

function startAnimation() {
  if (animationId) return
  animate()
}

function stopAnimation() {
  if (animationId) {
    cancelAnimationFrame(animationId)
    animationId = null
  }
}

function handleResize() {
  resizeCanvas()
}

onMounted(() => {
  initCanvas()
  
  resizeObserver = new ResizeObserver(handleResize)
  if (canvasRef.value?.parentElement) {
    resizeObserver.observe(canvasRef.value.parentElement)
  }

  requestAnimationFrame(() => {
    isVisible.value = true
    startAnimation()
  })
})

onBeforeUnmount(() => {
  stopAnimation()
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
})

watch(() => props.count, () => {
  initParticles()
})

watch(() => props.colors, () => {
  initParticles()
}, { deep: true })
</script>

<style scoped>
.firefly-container {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.8s ease-in-out;
  overflow: hidden;
}

.firefly-container.visible {
  opacity: 1;
}

.firefly-canvas {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
