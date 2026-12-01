<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const canvasRef = ref(null)
let animId = null
let resizeHandler = null
let pointerMoveHandler = null
let pointerDownHandler = null

const pointer = {
  x: -9999,
  y: -9999,
  active: false
}
const ripples = []

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')

  let width = 0
  let height = 0
  let particles = []

  function initSize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const count = Math.min(48, Math.max(22, Math.floor((width * height) / 34000)))
    particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: idx % 5 === 0 ? 2.2 : 1.35,
      neon: idx % 3 === 0
    }))
  }

  initSize()

  resizeHandler = () => initSize()
  pointerMoveHandler = (e) => {
    const pt = e.touches && e.touches[0] ? e.touches[0] : e
    pointer.x = pt.clientX
    pointer.y = pt.clientY
    pointer.active = true
  }
  pointerDownHandler = (e) => {
    const pt = e.touches && e.touches[0] ? e.touches[0] : e
    pointer.x = pt.clientX
    pointer.y = pt.clientY
    pointer.active = true
    ripples.push({
      x: pt.clientX,
      y: pt.clientY,
      radius: 4,
      alpha: 0.72
    })
    if (ripples.length > 8) ripples.shift()
  }

  window.addEventListener('resize', resizeHandler)
  window.addEventListener('pointermove', pointerMoveHandler, { passive: true })
  window.addEventListener('pointerdown', pointerDownHandler, { passive: true })
  window.addEventListener('touchstart', pointerDownHandler, { passive: true })

  const gridStep = 56

  function render() {
    ctx.clearRect(0, 0, width, height)

    // Subtle Vercel architectural grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let gx = 0; gx < width; gx += gridStep) {
      ctx.moveTo(gx, 0)
      ctx.lineTo(gx, height)
    }
    for (let gy = 0; gy < height; gy += gridStep) {
      ctx.moveTo(0, gy)
      ctx.lineTo(width, gy)
    }
    ctx.stroke()

    // Pointer spotlight glow (Neon DB + Supabase emerald/cyan)
    if (pointer.active && pointer.x > -1000) {
      const grad = ctx.createRadialGradient(pointer.x, pointer.y, 8, pointer.x, pointer.y, 260)
      grad.addColorStop(0, 'rgba(0, 229, 153, 0.14)')
      grad.addColorStop(0.45, 'rgba(34, 211, 238, 0.05)')
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(pointer.x - 260, pointer.y - 260, 520, 520)
    }

    // Touch ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i]
      rp.radius += 3.8
      rp.alpha *= 0.955
      if (rp.alpha < 0.02) {
        ripples.splice(i, 1)
        continue
      }
      ctx.beginPath()
      ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(0, 229, 153, ${rp.alpha.toFixed(3)})`
      ctx.lineWidth = 1.6
      ctx.stroke()
    }

    // Floating monochrome + neon nodes
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]
      p.x += p.vx
      p.y += p.vy

      if (p.x < 0) p.x = width
      if (p.x > width) p.x = 0
      if (p.y < 0) p.y = height
      if (p.y > height) p.y = 0

      // Gentle magnetic deflection on touch/hover
      const dx = p.x - pointer.x
      const dy = p.y - pointer.y
      const dist = Math.hypot(dx, dy)
      if (dist < 150 && dist > 1) {
        p.x += (dx / dist) * 0.85
        p.y += (dy / dist) * 0.85
      }

      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fillStyle = p.neon ? 'rgba(0, 229, 153, 0.72)' : 'rgba(250, 250, 250, 0.36)'
      ctx.fill()

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j]
        const d = Math.hypot(p.x - q.x, p.y - q.y)
        if (d < 125) {
          const lineAlpha = (1 - d / 125) * 0.14
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(q.x, q.y)
          ctx.strokeStyle =
            p.neon || q.neon
              ? `rgba(0, 229, 153, ${lineAlpha.toFixed(3)})`
              : `rgba(255, 255, 255, ${lineAlpha.toFixed(3)})`
          ctx.lineWidth = 0.8
          ctx.stroke()
        }
      }
    }

    animId = window.requestAnimationFrame(render)
  }

  render()
})

onBeforeUnmount(() => {
  if (animId) window.cancelAnimationFrame(animId)
  if (resizeHandler) window.removeEventListener('resize', resizeHandler)
  if (pointerMoveHandler) window.removeEventListener('pointermove', pointerMoveHandler)
  if (pointerDownHandler) {
    window.removeEventListener('pointerdown', pointerDownHandler)
    window.removeEventListener('touchstart', pointerDownHandler)
  }
})
</script>

<template>
  <canvas ref="canvasRef" class="live-wallpaper" aria-hidden="true"></canvas>
</template>

<style scoped>
.live-wallpaper {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}
</style>
