<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BrandLogo from '../components/BrandLogo.vue'
import { state, apiFetch, saveAuthSession, showToast } from '../store.js'
import { ShieldCheck, MailCheck, CheckCircle2, ArrowRight, Sparkles } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const step = ref(1) // 1 = Profile + Password + Mandatory 6-Digit PIN, 2 = Email OTP Verification, 3 = Welcome Email Dispatched
const loading = ref(false)
const errorMsg = ref('')

const fullName = ref('')
const username = ref('')
const email = ref('')
const phone = ref('')
const password = ref('')
const confirmPassword = ref('')
const pinDigits = ref(['', '', '', '', '', ''])
const pinRefs = ref([])

// OTP & Welcome state
const pendingId = ref('')
const otpInput = ref('')
const otpDispatchInfo = ref(null)
const welcomeEmailInfo = ref(null)

onMounted(() => {
  const qPhone = route.query.phone || state.authPrefillPhone || state.loanDraft.phone || ''
  if (qPhone) {
    phone.value = String(qPhone)
  }
})

const passwordComplete = computed(() => {
  return password.value.length >= 8 && password.value === confirmPassword.value
})

const pinComplete = computed(() => {
  return /^\d{6}$/.test(pinDigits.value.join(''))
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

async function handleStartRegister() {
  errorMsg.value = ''
  if (!passwordComplete.value) {
    errorMsg.value = 'Pastikan kata laluan sekurang-kurangnya 8 aksara dan sepadan dengan Re-enter password.'
    return
  }
  if (!pinComplete.value) {
    errorMsg.value = 'Anda wajib menetapkan PIN keselamatan 6 Digit sebelum menekan Continue.'
    return
  }

  loading.value = true
  try {
    const res = await apiFetch('/api/auth/register/start', {
      method: 'POST',
      body: JSON.stringify({
        fullName: fullName.value,
        username: username.value,
        email: email.value,
        phone: phone.value,
        password: password.value,
        confirmPassword: confirmPassword.value,
        pin: pinDigits.value.join(''),
        loanDraft: state.loanDraft
      })
    })
    pendingId.value = res.pendingId
    otpDispatchInfo.value = res
    step.value = 2
    showToast(`Kod OTP telah dihantar ke ${res.email}!`)
  } catch (err) {
    errorMsg.value = err.message
  } finally {
    loading.value = false
  }
}

async function handleVerifyOtp() {
  errorMsg.value = ''
  loading.value = true
  try {
    const res = await apiFetch('/api/auth/register/verify-otp', {
      method: 'POST',
      body: JSON.stringify({
        pendingId: pendingId.value,
        otp: otpInput.value
      })
    })
    saveAuthSession(res.token, res.user, true)
    welcomeEmailInfo.value = res.welcomeEmail
    step.value = 3
    showToast('Pendaftaran berjaya & Welcome Email telah dihantar!')
  } catch (err) {
    errorMsg.value = err.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="register-page container">
    <div class="reg-shell glass-card">
      <div class="reg-head">
        <BrandLogo compact />
        <div class="step-pills mono">
          <span :class="{ active: step >= 1 }">01. Profil &amp; PIN</span>
          <span>→</span>
          <span :class="{ active: step >= 2 }">02. OTP E-mel</span>
          <span>→</span>
          <span :class="{ active: step >= 3 }">03. Welcome Email</span>
        </div>
        <h1>Daftar Akaun Baharu Duit-1ne</h1>
        <p>
          Lengkapkan butiran pengguna, kata laluan dan tetapkan <strong>PIN Keselamatan 6-Digit</strong> wajib sebelum
          menerima pengesahan OTP E-mel.
        </p>
      </div>

      <!-- STEP 1: REGISTRATION FORM + MANDATORY 6-DIGIT PIN -->
      <form v-if="step === 1" class="reg-form" @submit.prevent="handleStartRegister">
        <div class="two-col">
          <div>
            <label for="reg-fullname" class="field-label">Fullname (Nama Penuh Mengikut MyKad)</label>
            <input
              id="reg-fullname"
              v-model="fullName"
              type="text"
              class="input-box"
              placeholder="Contoh: Siti Aisyah Binti Kamal"
              required
            />
          </div>

          <div>
            <label for="reg-username" class="field-label">Username</label>
            <input
              id="reg-username"
              v-model="username"
              type="text"
              class="input-box mono"
              placeholder="aisyah.kamal"
              required
            />
          </div>
        </div>

        <div class="two-col">
          <div>
            <label for="reg-email" class="field-label">Alamat E-mel (Untuk OTP &amp; Welcome Email)</label>
            <input
              id="reg-email"
              v-model="email"
              type="email"
              class="input-box"
              placeholder="aisyah@email.com"
              required
            />
          </div>

          <div>
            <label for="reg-phone" class="field-label">Nombor Telefon Bimbit</label>
            <input
              id="reg-phone"
              v-model="phone"
              type="tel"
              class="input-box mono"
              placeholder="0178899123"
              required
            />
          </div>
        </div>

        <div class="two-col">
          <div>
            <label for="reg-pwd" class="field-label">Password (Min. 8 Aksara)</label>
            <input
              id="reg-pwd"
              v-model="password"
              type="password"
              class="input-box"
              placeholder="••••••••••••"
              required
            />
          </div>

          <div>
            <label for="reg-repwd" class="field-label">Re-enter Password</label>
            <input
              id="reg-repwd"
              v-model="confirmPassword"
              type="password"
              class="input-box"
              placeholder="••••••••••••"
              required
            />
          </div>
        </div>

        <!-- Mandatory 6-Digit Security PIN Section unlocked/highlighted upon completing password -->
        <div class="pin-setup-panel" :class="{ ready: passwordComplete }">
          <div class="pin-panel-head">
            <ShieldCheck :size="18" class="pin-ic" />
            <div>
              <div class="pin-title">Tetapkan PIN Keselamatan 6-Digit (Wajib)</div>
              <div class="pin-sub">
                {{
                  passwordComplete
                    ? 'Kata laluan sepadan! Sila masukkan PIN 6-digit anda untuk mengaktifkan penghantaran OTP.'
                    : 'Lengkapkan Password & Re-enter Password di atas, kemudian tetapkan 6 digit PIN keselamatan anda.'
                }}
              </div>
            </div>
          </div>

          <div class="pin-boxes">
            <input
              v-for="(_, idx) in 6"
              :key="idx"
              :ref="(el) => (pinRefs[idx] = el)"
              type="text"
              inputmode="numeric"
              maxlength="1"
              class="pin-cell mono"
              :value="pinDigits[idx]"
              :aria-label="`Tetapkan digit PIN ${idx + 1}`"
              @input="onPinInput(idx, $event)"
              @keydown="onPinKeydown(idx, $event)"
            />
          </div>
        </div>

        <p v-if="errorMsg" class="reg-error">{{ errorMsg }}</p>

        <button
          type="submit"
          class="btn btn-neon btn-lg"
          style="width: 100%"
          :disabled="loading || !passwordComplete || !pinComplete"
        >
          <span>{{ loading ? 'Menghantar OTP ke E-mel...' : 'Continue — Hantar Pengesahan OTP E-mel' }}</span>
          <ArrowRight :size="17" />
        </button>
      </form>

      <!-- STEP 2: EMAIL OTP VERIFICATION -->
      <form v-else-if="step === 2" class="otp-step" @submit.prevent="handleVerifyOtp">
        <div class="email-sim-card">
          <div class="sim-head">
            <MailCheck :size="20" />
            <span>Peti Masuk E-mel Langsung ({{ otpDispatchInfo?.email }})</span>
          </div>
          <p class="sim-subject">{{ otpDispatchInfo?.emailDispatch?.subject }}</p>
          <p class="sim-body">{{ otpDispatchInfo?.emailDispatch?.summary }}</p>
          <div class="sim-code-row">
            <span>Kod OTP Anda: <strong class="mono">{{ otpDispatchInfo?.otpPreview }}</strong></span>
            <button
              type="button"
              class="btn btn-outline btn-sm"
              @click="otpInput = otpDispatchInfo.otpPreview"
            >
              Salin &amp; Isi OTP
            </button>
          </div>
        </div>

        <div>
          <label for="otp-field" class="field-label">Masukkan Kod OTP 6-Digit daripada E-mel</label>
          <input
            id="otp-field"
            v-model="otpInput"
            type="text"
            inputmode="numeric"
            maxlength="6"
            class="input-box mono otp-big"
            placeholder="000000"
            required
          />
        </div>

        <p v-if="errorMsg" class="reg-error">{{ errorMsg }}</p>

        <button type="submit" class="btn btn-neon btn-lg" style="width: 100%" :disabled="loading">
          <span>{{ loading ? 'Mengesahkan OTP...' : 'Sahkan OTP & Aktifkan Akaun Duit-1ne' }}</span>
          <CheckCircle2 :size="18" />
        </button>
      </form>

      <!-- STEP 3: WELCOME EMAIL CONFIRMATION -->
      <div v-else class="welcome-step">
        <div class="welcome-badge">
          <Sparkles :size="22" />
          <span>PENDAFTARAN BERJAYA &amp; WELCOME EMAIL DITERIMA!</span>
        </div>

        <div class="welcome-mail-card">
          <div class="wm-meta mono">Daripada: no-reply@duit-1ne.my • Kepada: {{ welcomeEmailInfo?.to }}</div>
          <h3>{{ welcomeEmailInfo?.subject }}</h3>
          <p>{{ welcomeEmailInfo?.body }}</p>
        </div>

        <div class="welcome-actions">
          <button type="button" class="btn btn-neon btn-lg" @click="router.push('/dashboard')">
            <span>Buka Papan Pemuka Pinjaman &amp; Bayaran Balik</span>
            <ArrowRight :size="17" />
          </button>
          <button type="button" class="btn btn-outline btn-lg" @click="router.push('/vault')">
            <span>Buka Duit-1ne Security Vault</span>
          </button>
        </div>
      </div>

      <div v-if="step === 1" class="reg-footer">
        <span>Sudah mempunyai akaun Duit-1ne?</span>
        <RouterLink to="/login">Log Masuk dengan Nombor Telefon &amp; PIN 6-Digit →</RouterLink>
      </div>
    </div>
  </main>
</template>

<style scoped>
.register-page {
  position: relative;
  z-index: 2;
  padding: 44px 20px 64px;
  display: flex;
  justify-content: center;
}

.reg-shell {
  width: 100%;
  max-width: 660px;
  padding: 34px;
}

.step-pills {
  margin-top: 16px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  color: var(--muted);
  flex-wrap: wrap;
}

.step-pills .active {
  color: var(--neon);
  font-weight: 700;
}

.reg-head h1 {
  margin: 10px 0 6px;
  font-size: 27px;
  font-weight: 800;
}

.reg-head p {
  margin: 0 0 22px;
  color: var(--muted);
  font-size: 14px;
}

.reg-form,
.otp-step,
.welcome-step {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.pin-setup-panel {
  padding: 18px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid var(--border-strong);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.pin-setup-panel.ready {
  border-color: var(--neon);
  box-shadow: 0 0 28px rgba(0, 229, 153, 0.12);
}

.pin-panel-head {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 14px;
}

.pin-ic {
  color: var(--neon);
  margin-top: 2px;
  flex-shrink: 0;
}

.pin-title {
  font-weight: 700;
  font-size: 14.5px;
}

.pin-sub {
  font-size: 12.5px;
  color: var(--muted);
  margin-top: 2px;
}

.pin-boxes {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 9px;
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
  background: rgba(8, 10, 14, 0.95);
  border: 1px solid var(--border-strong);
  color: var(--neon);
}

.pin-cell:focus {
  outline: none;
  border-color: var(--neon);
}

.email-sim-card,
.welcome-mail-card {
  padding: 18px;
  border-radius: 14px;
  background: rgba(0, 229, 153, 0.08);
  border: 1px solid rgba(0, 229, 153, 0.38);
}

.sim-head {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--neon);
  font-weight: 700;
  font-size: 13.5px;
}

.sim-subject {
  margin: 8px 0 4px;
  font-weight: 700;
}

.sim-body {
  margin: 0 0 12px;
  font-size: 13px;
  color: #d4d4d8;
}

.sim-code-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.otp-big {
  font-size: 24px;
  letter-spacing: 0.3em;
  text-align: center;
  font-weight: 800;
}

.welcome-badge {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(0, 229, 153, 0.14);
  color: var(--neon);
  font-weight: 800;
  font-size: 13px;
}

.wm-meta {
  font-size: 11.5px;
  color: var(--neon);
}

.welcome-mail-card h3 {
  margin: 8px 0;
  font-size: 19px;
}

.welcome-mail-card p {
  margin: 0;
  color: #e4e4e7;
  font-size: 14px;
}

.welcome-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.reg-error {
  margin: 0;
  padding: 10px 12px;
  border-radius: 9px;
  background: rgba(251, 113, 133, 0.12);
  border: 1px solid rgba(251, 113, 133, 0.35);
  color: var(--danger);
  font-size: 13px;
}

.reg-footer {
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
  text-align: center;
  font-size: 13.5px;
  color: var(--muted);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.reg-footer a {
  color: var(--neon);
  font-weight: 700;
}

@media (max-width: 640px) {
  .two-col {
    grid-template-columns: 1fr;
  }
  .reg-shell {
    padding: 22px 16px;
  }
}
</style>
