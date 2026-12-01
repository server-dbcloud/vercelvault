<script setup>
defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  id: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: '123456789'
  },
  required: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'enter'])

function onInput(e) {
  let raw = String(e.target.value || '').replace(/[^\d]/g, '')
  if (raw.startsWith('60') && raw.length > 9) {
    raw = raw.slice(2)
  }
  if (raw.startsWith('0')) {
    raw = raw.slice(1)
  }
  emit('update:modelValue', raw)
}

function displayLocalDigits(val) {
  let raw = String(val || '').replace(/[^\d]/g, '')
  if (raw.startsWith('60') && raw.length > 9) {
    raw = raw.slice(2)
  }
  if (raw.startsWith('0')) {
    raw = raw.slice(1)
  }
  return raw
}
</script>

<template>
  <div class="my-phone-box">
    <div class="my-prefix" aria-hidden="true">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="1.25em"
        height="1.25em"
        viewBox="0 0 64 64"
        class="my-flag-svg"
      >
        <title>flag-for-malaysia</title>
        <path fill="#ed4c5c" d="M56 14H32v6h27.5c-.9-2.1-2.1-4.2-3.5-6" />
        <path fill="#f9f9f9" d="M61.4 38q.6-2.85.6-6H2q0 3.15.6 6z" />
        <path fill="#ed4c5c" d="M32 2v6h18c-5-3.8-11.2-6-18-6" />
        <path
          fill="#f9f9f9"
          d="M32 14h24q-2.55-3.45-6-6H32zm27.5 6H32v6h29.4c-.4-2.1-1.1-4.1-1.9-6"
        />
        <path
          fill="#ed4c5c"
          d="M32 26v6h30q0-3.15-.6-6zM4.5 44h55c.8-1.9 1.5-3.9 1.9-6H2.6c.4 2.1 1.1 4.1 1.9 6"
        />
        <path
          fill="#f9f9f9"
          d="M8 50h48c1.4-1.8 2.6-3.9 3.5-6h-55c.9 2.1 2.1 4.2 3.5 6"
        />
        <path fill="#ed4c5c" d="M8 50q2.55 3.45 6 6h36q3.45-2.55 6-6z" />
        <path fill="#f9f9f9" d="M14 56c5 3.8 11.2 6 18 6s13-2.2 18-6z" />
        <path fill="#2a5f9e" d="M32 2C15.4 2 2 15.4 2 32h30z" />
        <path
          fill="#ffe62e"
          d="M19.9 25.6c-3 0-5.5-2.5-5.5-5.6s2.5-5.6 5.5-5.6c1.2 0 2.2.4 3.1 1c-1.3-1.5-3.1-2.4-5.2-2.4c-3.8 0-6.8 3.1-6.8 7s3.1 7 6.8 7c2.1 0 3.9-.9 5.2-2.4c-.9.6-2 1-3.1 1m6.1-6.8l.7-1.8l-.2 1.9l1.4-1.3l-1 1.7l1.8-.6l-1.6 1l1.9.3l-1.9.3l1.6 1l-1.8-.6l1 1.7l-1.4-1.3l.2 1.9l-.7-1.8l-.7 1.8l.2-1.9l-1.4 1.3l1-1.7l-1.8.6l1.6-1L23 20l1.9-.3l-1.6-1l1.8.6l-1-1.7l1.4 1.3l-.2-1.9z"
        />
      </svg>
      <span class="my-code mono">+60</span>
    </div>

    <span class="my-divider" aria-hidden="true"></span>

    <input
      :id="id"
      type="tel"
      inputmode="numeric"
      class="my-phone-input mono"
      :value="displayLocalDigits(modelValue)"
      :placeholder="placeholder"
      :required="required"
      @input="onInput"
      @keyup.enter="emit('enter')"
    />
  </div>
</template>

<style scoped>
.my-phone-box {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 46px;
  border-radius: 10px;
  background: rgba(9, 11, 15, 0.92);
  border: 1px solid var(--border-strong);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  overflow: hidden;
}

.my-phone-box:focus-within {
  border-color: var(--neon);
  box-shadow: 0 0 0 3px rgba(0, 229, 153, 0.16);
}

.my-prefix {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 13px;
  color: #fafafa;
  font-weight: 700;
  font-size: 14px;
  flex-shrink: 0;
  user-select: none;
}

.my-flag-svg {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  display: block;
}

.my-code {
  color: var(--neon);
  letter-spacing: 0.01em;
}

.my-divider {
  width: 1px;
  height: 24px;
  background: rgba(255, 255, 255, 0.2);
  flex-shrink: 0;
}

.my-phone-input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  padding: 11px 14px;
  color: var(--text);
  font-size: 14.5px;
  outline: none;
}

.my-phone-input::placeholder {
  color: rgba(161, 161, 170, 0.6);
}
</style>
