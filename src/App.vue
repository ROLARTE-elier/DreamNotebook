<template>
  <n-config-provider :theme="darkTheme" :theme-overrides="naiveTheme">
    <n-global-style />
    <div class="app">
      <div class="aurora-bg"></div>
      <div class="star-field">
        <span v-for="n in 50" :key="n" 
              class="star" 
              :style="{
                left: (Math.random() * 100) + '%',
                top: (Math.random() * 100) + '%',
                animationDelay: (Math.random() * 4) + 's'
              }">
        </span>
      </div>
      <ShootingStars />
      <router-view />
    </div>
  </n-config-provider>
</template>

<script setup>
import { darkTheme } from 'naive-ui'
import naiveTheme from './theme.js'
import ShootingStars from './components/ShootingStars.vue'
</script>

<style scoped>
.app {
  min-height: 100vh;
  position: relative;
}
</style>