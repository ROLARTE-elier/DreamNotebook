<template>
  <div class="shooting-stars">
    <div class="shooting-star" style="top: 15%; animation-delay: 0s;"></div>
    <div class="shooting-star" style="top: 45%; animation-delay: 1.5s;"></div>
    <div class="shooting-star" style="top: 0%; animation-delay: 0s; right: 1500px;"></div>
    <div class="shooting-star" style="top: 0%; animation-delay: 1.0s; right: 1500px;"></div>
  </div>
</template>

<script setup>
</script>

<style scoped>
.shooting-stars {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.shooting-star {
  position: absolute;
  right: -100px;
  width: 120px;
  height: 2px;
  background: linear-gradient(
    to left,
    transparent 0%,
    rgba(200, 220, 255, 0.2) 30%,
    rgba(140, 200, 255, 0.5) 60%,
    rgba(255, 255, 255, 0.9) 100%
  );
  transform: rotate(-65deg);
  animation: shoot 3s ease-in-out infinite;
  filter: blur(0.5px);
  border-radius: 2px;
}

@keyframes shoot {
  0% {
    opacity: 0;
    transform: rotate(-65deg) translateX(0);
  }
  15% {
    opacity: 1;
  }
  85% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: rotate(-65deg) translateX(-1000px);
  }
}
</style>
