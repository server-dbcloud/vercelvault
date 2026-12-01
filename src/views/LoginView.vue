<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BrandLogo from '../components/BrandLogo.vue'
import { state, apiFetch, saveAuthSession, showToast } from '../store.js'
import { Phone, Mail, ShieldCheck, Wand2, ArrowRight, KeyRound, Eye, EyeOff } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const activeMethod = ref('phone') // 'phone' | 'email' | 'totp' | 'magic'
const loading = ref(false)
const errorMsg = ref('')
const showPin = ref(false)
const showPwd = ref(false)

// Shared checkboxes
const agreed = ref(false)
const remember = ref(true)

// Method 1: Returning User Phone + 6-Digit PIN
const phoneInput = ref('')
const pinDigits = ref(['', '', '', '', '', ''])
const pinRefs = ref([])

// Method 2: Email + Password
const emailInput = ref('')
const passwordInput = ref('')

// Method 3: TOTP
const totpIdentifier = ref('danial@duit-1ne.my')
const totpCode = ref('')
const liveTotpPreview = ref('')

// Method 4: Magic Link
const magicEmail = ref('danial@duit-1ne.my')
const magicDispatch = ref(null)

onMounted(() => {
  const qPhone = route.query.phone || state.authPrefillPhone || ''
  if (qPhone) {
    phoneInput.value = String(qPhone)
  }
})

function onPinInput(idx, event) {
  const val = event.target.value.replace(/\D/g, '').slice(-1)
  pinDigits.value[idx] = val
  if (val && idx < 5 && pinRefs.value[idx + 1]) {
    pinRefs.value[idx + 1].focus()
  }
}

function onPinKeydown(idx, event) {
  if (event.key === 'Backspace' && !pinDigits.value[idx] && idx > 0 && pinRefs.value[idx - 1]) {
    pinRefs.value[idx - 1].focus()
  }
}

function fillDemoPhonePin() {
  phoneInput.value = '0123456789'
  pinDigits.value = ['1', '2', '3', '4', '5', '6']
  agreed.value = true
}

async function submitPhonePin() {
  errorMsg.value = ''
  const pin = pinDigits.value.join('')
  if (!agreed.value) {
    errorMsg.value = 'Anda wajib menandakan kotak persetujuan keselamatan sebelum menekan Continue.'
    return
  }
  if (!phoneInput.value || pin.length !== 6) {
    errorMsg.value = 'Sila masukkan Nombor Telefon dan lengkapkan PIN keselamatan 6 digit.'
    return
  }

  loading.value = true
  try {
    const res = await apiFetch('/api/auth/login-phone-pin', {
      method: 'POST',
      body: JSON.stringify({
        phone: phoneInput.value,
        pin,
        agreed: agreed.value,
        remember: remember.value
      })
    })
    saveAuthSession(res.token, res.user, remember.value)
    showToast(`Selamat kembali, ${res.user.fullName}!`)
    router.push(route.query.redirect || '/dashboard')
  } catch (err) {
    errorMsg.value = err.message
  } finally {
    loading.value = false
  }
}

async function submitEmailPassword() {
  errorMsg.value = ''
  if (!agreed.value) {
    errorMsg.value = 'Sila tandakan kotak pengesahan sebelum menekan Continue.'
    return
  }
  loading.value = true
  try {
    const res = await apiFetch('/api/auth/login-email', {
      method: 'POST',
      body: JSON.stringify({
        email: emailInput.value,
        password: passwordInput.value,
        agreed: agreed.value,
        remember: remember.value
      })
    })
    saveAuthSession(res.token, res.user, remember.value)
    showToast(`Log masuk berjaya — Selamat datang, ${res.user.fullName}!`)
    router.push(route.query.redirect || '/dashboard')
  } catch (err) {
    errorMsg.value = err.message
  } finally {
    loading.value = false
  }
}

async function fetchDemoTotp() {
  errorMsg.value = ''
  try {
    const res = await apiFetch('/api/auth/totp-preview', {
      method: 'POST',
      body: JSON.stringify({ identifier: totpIdentifier.value })
    })
    liveTotpPreview.value = res.code
    totpCode.value = res.code
  } catch (err) {
    errorMsg.value = err.message
  }
}

async function submitTotp() {
  errorMsg.value = ''
  if (!agreed.value) {
    errorMsg.value = 'Sila tandakan kotak pengesahan sebelum meneruskan.'
    return
  }
  loading.value = true
  try {
    const res = await apiFetch('/api/auth/login-totp', {
      method: 'POST',
      body: JSON.stringify({
        identifier: totpIdentifier.value,
        totpCode: totpCode.value,
        agreed: agreed.value,
        remember: remember.value
      })
    })
    saveAuthSession(res.token, res.user, remember.value)
    showToast('Pengesahan TOTP 2FA berjaya!')
    router.push(route.query.redirect || '/vault')
  } catch (err) {
    errorMsg.value = err.message
  } finally {
    loading.value = false
  }
}

async function requestMagicLink() {
  errorMsg.value = ''
  if (!agreed.value) {
    errorMsg.value = 'Sila tandakan kotak persetujuan sebelum menghantar Magic Link.'
    return
  }
  loading.value = true
  try {
    const res = await apiFetch('/api/auth/magic-link/request', {
      method: 'POST',
      body: JSON.stringify({
        email: magicEmail.value,
        agreed: agreed.value
      })
    })
    magicDispatch.value = res
    showToast(res.message)
  } catch (err) {
    errorMsg.value = err.message
  } finally {
    loading.value = false
  }
}

async function verifyMagicLinkInstant() {
  if (!magicDispatch.value?.magicToken) return
  loading.value = true
  try {
    const res = await apiFetch('/api/auth/magic-link/verify', {
      method: 'POST',
      body: JSON.stringify({
        magicToken: magicDispatch.value.magicToken,
        remember: remember.value
      })
    })
    saveAuthSession(res.token, res.user, remember.value)
    showToast('Magic Link disahkan! Membuka papan pemuka anda...')
    router.push(route.query.redirect || '/dashboard')
  } catch (err) {
    errorMsg.value = err.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="auth-page container">
    <div class="auth-shell glass-card">
      <div class="auth-top">
        <BrandLogo compact />
        <h1>Log Masuk ke Duit-1ne</h1>
        <p>
          Akses permohonan pinjaman, pembayaran balik ansuran dan Duit-1ne Security Vault anda.
        </p>
      </div>

      <!-- Loan Draft Context Banner if coming from Calculator Apply Now -->
      <div v-if="route.query.source === 'calculator'" class="draft-banner">
        <div>
          <span class="mono neon-label">PERMOHONAN DARI KALKULATOR</span>
          <div class="draft-val">
            Jumlah: <strong class="mono">RM {{ state.loanDraft.principal.toLocaleString('en-MY') }}</strong> ({{ state.loanDraft.days }} hari)
          </div>
        </div>
        <RouterLink :to="`/register?phone=${encodeURIComponent(phoneInput)}`" class="btn btn-outline btn-sm">
          Pengguna Baharu? Daftar Sini
        </RouterLink>
      </div>

      <!-- Auth Mode Switcher: Phone+PIN (Default for returning users), Email+Password, TOTP, Magic Link -->
      <div class="method-tabs" role="tablist">
        <button
          type="button"
          :class="{ active: activeMethod === 'phone' }"
          @click="activeMethod = 'phone'; errorMsg = ''"
        >
          <Phone :size="14" />
          <span>Telefon + PIN 6-Digit</span>
        </button>
        <button
          type="button"
          :class="{ active: activeMethod === 'email' }"
          @click="activeMethod = 'email'; errorMsg = ''"
        >
          <Mail :size="14" />
          <span>Email + Password</span>
        </button>
        <button
          type="button"
          :class="{ active: activeMethod === 'totp' }"
          @click="activeMethod = 'totp'; errorMsg = ''"
        >
          <ShieldCheck :size="14" />
          <span>TOTP</span>
        </button>
        <button
          type="button"
          :class="{ active: activeMethod === 'magic' }"
          @click="activeMethod = 'magic'; errorMsg = ''"
        >
          <Wand2 :size="14" />
          <span>Magic Link</span>
        </button>
      </div>

      <!-- TAB 1: RETURNING USER — PHONE NUMBER & 6-DIGIT SECURITY PIN -->
      <form v-if="activeMethod === 'phone'" class="auth-form" @submit.prevent="submitPhonePin">
        <div class="demo-strip">
          <span>Akaun Demo Sedia Uji: <strong class="mono">0123456789</strong> • PIN <strong class="mono">123456</strong></span>
          <button type="button" class="demo-fill-btn" @click="fillDemoPhonePin">Isi Demo</button>
        </div>

        <div>
          <label for="login-phone" class="field-label">Nombor Telefon Berdaftar</label>
          <input
            id="login-phone"
            v-model="phoneInput"
            type="tel"
            class="input-box mono"
            placeholder="0123456789"
            required
          />
        </div>

        <div>
          <div class="pin-label-row">
            <label class="field-label" style="margin-bottom: 0">PIN Keselamatan 6-Digit</label>
            <button type="button" class="toggle-eye" @click="showPin = !showPin">
              <EyeOff v-if="showPin" :size="14" />
              <Eye v-else :size="14" />
              <span>{{ showPin ? 'Sembunyi' : 'Papar PIN' }}</span>
            </button>
          </div>
          <div class="pin-boxes">
            <input
              v-for="(_, idx) in 6"
              :key="idx"
              :ref="(el) => (pinRefs[idx] = el)"
              :type="showPin ? 'text' : 'password'"
              inputmode="numeric"
              maxlength="1"
              class="pin-cell mono"
              :value="pinDigits[idx]"
              :aria-label="`Digit PIN ${idx + 1}`"
              @input="onPinInput(idx, $event)"
              @keydown="onPinKeydown(idx, $event)"
            />
          </div>
        </div>

        <div class="checkbox-stack">
          <label class="check-row">
            <input v-model="remember" type="checkbox" />
            <span>Remember me (Kekalkan sesi log masuk pada peranti ini)</span>
          </label>

          <label class="check-row mandatory">
            <input v-model="agreed" type="checkbox" />
            <span>
              Saya mengesahkan akses sah &amp; bersetuju dengan Terma Keselamatan Duit-1ne
              <strong>(Wajib ditanda sebelum Continue)</strong>.
            </span>
          </label>
        </div>

        <p v-if="errorMsg" class="auth-error">{{ errorMsg }}</p>

        <button
          type="submit"
          class="btn btn-neon btn-lg submit-full"
          :disabled="loading || !agreed"
        >
          <span>{{ loading ? 'Mengesahkan PIN...' : 'Continue — Log Masuk' }}</span>
          <ArrowRight :size="17" />
        </button>
      </form>

      <!-- TAB 2: EMAIL + PASSWORD -->
      <form v-else-if="activeMethod === 'email'" class="auth-form" @submit.prevent="submitEmailPassword">
        <div class="demo-strip">
          <span>Demo: <strong class="mono">danial@duit-1ne.my</strong> • <strong class="mono">Duit1ne@2026</strong></span>
          <button
            type="button"
            class="demo-fill-btn"
            @click="emailInput = 'danial@duit-1ne.my'; passwordInput = 'Duit1ne@2026'; agreed = true"
          >
            Isi Demo
          </button>
        </div>

        <div>
          <label for="login-email" class="field-label">Alamat E-mel atau Username</label>
          <input
            id="login-email"
            v-model="emailInput"
            type="text"
            class="input-box"
            placeholder="nama@email.com atau username"
            required
          />
        </div>

        <div>
          <div class="pin-label-row">
            <label for="login-pwd" class="field-label" style="margin-bottom: 0">Kata Laluan</label>
            <button type="button" class="toggle-eye" @click="showPwd = !showPwd">
              <span>{{ showPwd ? 'Sembunyi' : 'Papar' }}</span>
            </button>
          </div>
          <input
            id="login-pwd"
            v-model="passwordInput"
            :type="showPwd ? 'text' : 'password'"
            class="input-box"
            placeholder="••••••••••••"
            required
          />
        </div>

        <div class="checkbox-stack">
          <label class="check-row">
            <input v-model="remember" type="checkbox" />
            <span>Remember me</span>
          </label>
          <label class="check-row mandatory">
            <input v-model="agreed" type="checkbox" />
            <span>Saya bersetuju dengan Terma &amp; Polisi Keselamatan Duit-1ne (Wajib).</span>
          </label>
        </div>

        <p v-if="errorMsg" class="auth-error">{{ errorMsg }}</p>

        <button type="submit" class="btn btn-white btn-lg submit-full" :disabled="loading || !agreed">
          <span>{{ loading ? 'Memproses...' : 'Continue with Email' }}</span>
          <ArrowRight :size="17" />
        </button>
      </form>

      <!-- TAB 3: TOTP AUTHENTICATOR -->
      <form v-else-if="activeMethod === 'totp'" class="auth-form" @submit.prevent="submitTotp">
        <div>
          <label class="field-label">E-mel / Username / Telefon Akaun</label>
          <div class="inline-row">
            <input v-model="totpIdentifier" type="text" class="input-box" placeholder="danial@duit-1ne.my" required />
            <button type="button" class="btn btn-outline btn-sm" @click="fetchDemoTotp">
              <KeyRound :size="14" />
              <span>Jana Kod TOTP Semasa</span>
            </button>
          </div>
        </div>

        <div v-if="liveTotpPreview" class="totp-preview-card mono">
          Kod Authenticator 30s Semasa: <strong>{{ liveTotpPreview }}</strong>
        </div>

        <div>
          <label class="field-label">Kod Pengesah TOTP 6-Digit</label>
          <input
            v-model="totpCode"
            type="text"
            inputmode="numeric"
            maxlength="6"
            class="input-box mono"
            placeholder="000000"
            required
          />
        </div>

        <div class="checkbox-stack">
          <label class="check-row">
            <input v-model="remember" type="checkbox" />
            <span>Remember me</span>
          </label>
          <label class="check-row mandatory">
            <input v-model="agreed" type="checkbox" />
            <span>Saya mengesahkan kod 2FA TOTP ini (Wajib).</span>
          </label>
        </div>

        <p v-if="errorMsg" class="auth-error">{{ errorMsg }}</p>

        <button type="submit" class="btn btn-neon btn-lg submit-full" :disabled="loading || !agreed">
          <span>Continue with TOTP</span>
          <ArrowRight :size="17" />
        </button>
      </form>

      <!-- TAB 4: MAGIC LINK -->
      <form v-else class="auth-form" @submit.prevent="requestMagicLink">
        <div>
          <label class="field-label">Alamat E-mel Berdaftar untuk Magic Link</label>
          <input
            v-model="magicEmail"
            type="email"
            class="input-box"
            placeholder="danial@duit-1ne.my"
            required
          />
        </div>

        <div class="checkbox-stack">
          <label class="check-row">
            <input v-model="remember" type="checkbox" />
            <span>Remember me</span>
          </label>
          <label class="check-row mandatory">
            <input v-model="agreed" type="checkbox" />
            <span>Saya bersetuju menerima pautan log masuk sekali guna (Wajib).</span>
          </label>
        </div>

        <p v-if="errorMsg" class="auth-error">{{ errorMsg }}</p>

        <button type="submit" class="btn btn-white btn-lg submit-full" :disabled="loading || !agreed">
          <span>Hantar Magic Link ke E-mel</span>
          <Wand2 :size="17" />
        </button>

        <div v-if="magicDispatch" class="magic-inbox-box">
          <div class="magic-title">📬 Simulasi Peti Masuk E-mel ({{ magicDispatch.emailSentTo }})</div>
          <p>Pautan sekali guna anda telah tiba dan sedia disahkan:</p>
          <button type="button" class="btn btn-neon" style="width: 100%" @click="verifyMagicLinkInstant">
            Klik untuk Sahkan Magic Link &amp; Masuk Sekarang
          </button>
        </div>
      </form>

      <div class="auth-switch-footer">
        <span>Pelanggan baharu belum ada akaun Duit-1ne?</span>
        <RouterLink :to="`/register${phoneInput ? '?phone=' + encodeURIComponent(phoneInput) : ''}`">
          Daftar Akaun Baharu &amp; Tetapkan PIN 6-Digit →
        </RouterLink>
      </div>
    </div>
  </main>
</template>

<style scoped>
.auth-page {
  position: relative;
  z-index: 2;
  padding: 46px 20px 60px;
  display: flex;
  justify-content: center;
}

.auth-shell {
  width: 100%;
  max-width: 540px;
  padding: 32px;
  border-color: rgba(255, 255, 255, 0.16);
}

.auth-top h1 {
  margin: 16px 0 6px;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.auth-top p {
  margin: 0 0 20px;
  color: var(--muted);
  font-size: 14px;
}

.draft-banner {
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(0, 229, 153, 0.09);
  border: 1px solid rgba(0, 229, 153, 0.35);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.neon-label {
  font-size: 10.5px;
  color: var(--neon);
  font-weight: 700;
}

.draft-val {
  font-size: 13.5px;
  margin-top: 2px;
}

.method-tabs {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 7px;
  margin-bottom: 20px;
}

.method-tabs button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 10px;
  border-radius: 9px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.025);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--muted);
}

.method-tabs button.active {
  border-color: var(--neon);
  background: rgba(0, 229, 153, 0.13);
  color: #fafafa;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.demo-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px dashed var(--border-strong);
  font-size: 12px;
  color: #d4d4d8;
}

.demo-fill-btn {
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--neon);
  background: rgba(0, 229, 153, 0.14);
  color: var(--neon);
  font-size: 11.5px;
  font-weight: 700;
}

.pin-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.toggle-eye {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  border: none;
  font-size: 12px;
  color: var(--neon);
}

.pin-boxes {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
}

.pin-cell {
  width: 100%;
  min-width: 0;
  height: 50px;
  padding: 0;
  text-align: center;
  font-size: 20px;
  font-weight: 700;
  border-radius: 10px;
  background: rgba(9, 11, 15, 0.95);
  border: 1px solid var(--border-strong);
  color: var(--neon);
}

.pin-cell:focus {
  outline: none;
  border-color: var(--neon);
  box-shadow: 0 0 0 3px rgba(0, 229, 153, 0.2);
}

.checkbox-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid var(--border);
}

.check-row {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 12.8px;
  color: #d4d4d8;
  cursor: pointer;
}

.check-row input {
  margin-top: 3px;
  accent-color: #00e599;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.check-row.mandatory strong {
  color: var(--neon);
}

.inline-row {
  display: flex;
  gap: 8px;
}

.totp-preview-card {
  padding: 10px 12px;
  border-radius: 9px;
  background: rgba(0, 229, 153, 0.12);
  border: 1px solid rgba(0, 229, 153, 0.35);
  font-size: 13px;
  color: var(--neon);
}

.magic-inbox-box {
  padding: 14px;
  border-radius: 12px;
  background: rgba(0, 229, 153, 0.08);
  border: 1px solid rgba(0, 229, 153, 0.35);
  font-size: 13px;
}

.magic-title {
  font-weight: 700;
  color: var(--neon);
  margin-bottom: 4px;
}

.magic-inbox-box p {
  margin: 0 0 10px;
  color: #d4d4d8;
}

.auth-error {
  margin: 0;
  padding: 10px 12px;
  border-radius: 9px;
  background: rgba(251, 113, 133, 0.12);
  border: 1px solid rgba(251, 113, 133, 0.35);
  color: var(--danger);
  font-size: 13px;
}

.submit-full {
  width: 100%;
}

.submit-full:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.auth-switch-footer {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 5px;
  text-align: center;
  font-size: 13.5px;
  color: var(--muted);
}

.auth-switch-footer a {
  color: var(--neon);
  font-weight: 700;
}

@media (max-width: 520px) {
  .auth-shell {
    padding: 22px 16px;
  }
  .inline-row {
    flex-direction: column;
  }
}
</style>
