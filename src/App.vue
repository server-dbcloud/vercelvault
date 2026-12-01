<script setup>
import { onMounted } from 'vue'
import LiveWallpaper from './components/LiveWallpaper.vue'
import SiteNavbar from './components/SiteNavbar.vue'
import SiteFooter from './components/SiteFooter.vue'
import { state, hydrateSession } from './store.js'

onMounted(() => {
  hydrateSession()
})
</script>

<template>
  <div class="app-root">
    <LiveWallpaper />
    <SiteNavbar />

    <RouterView />

    <SiteFooter />

    <div
      v-if="state.toast"
      class="toast-banner"
      :class="{ error: state.toast.type === 'error' }"
      role="status"
      aria-live="polite"
    >
      <span>{{ state.toast.message }}</span>
    </div>
  </div>
</template>

<style scoped>
.app-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
}
</style>
