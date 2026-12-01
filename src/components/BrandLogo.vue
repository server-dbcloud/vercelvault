<script setup>
defineProps({
  compact: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <span class="duit-brand" :class="{ compact }">
    <svg class="brand-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="44" height="44" rx="12" fill="#090B0E" stroke="url(#d1-grad)" stroke-width="2.2" />
      <path
        d="M14 13H24.5C31.4036 13 36.5 17.8 36.5 24C36.5 30.2 31.4036 35 24.5 35H14V13Z"
        stroke="#FAFAFA"
        stroke-width="3.2"
        stroke-linejoin="round"
      />
      <path
        d="M23.5 18V30M20 21L23.5 18"
        stroke="#00E599"
        stroke-width="2.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle class="pulse-dot" cx="36.5" cy="12.5" r="3.2" fill="#00E599" />
      <defs>
        <linearGradient id="d1-grad" x1="2" y1="2" x2="46" y2="46" gradientUnits="userSpaceOnUse">
          <stop stop-color="#FAFAFA" />
          <stop offset="0.55" stop-color="#00E599" />
          <stop offset="1" stop-color="#22D3EE" />
        </linearGradient>
      </defs>
    </svg>
    <span class="brand-text">
      <span class="brand-title">Duit<span class="accent">-1ne</span></span>
      <span v-if="!compact" class="brand-tag">FINANCE &amp; SECURITY VAULT</span>
    </span>
  </span>
</template>

<style scoped>
.duit-brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  user-select: none;
}

.brand-svg {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  filter: drop-shadow(0 0 12px rgba(0, 229, 153, 0.25));
}

.compact .brand-svg {
  width: 32px;
  height: 32px;
}

.pulse-dot {
  animation: neonPulse 2.4s ease-in-out infinite;
}

@keyframes neonPulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.35;
  }
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.brand-title {
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #fafafa;
}

.accent {
  color: var(--neon);
}

.brand-tag {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--muted);
  margin-top: 2px;
}
</style>
