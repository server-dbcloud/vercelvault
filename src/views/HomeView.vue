<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import BrandLogo from '../components/BrandLogo.vue'
import { state, copy, showToast } from '../store.js'
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Sparkles,
  ChevronDown,
  Phone,
  Lock,
  Quote
} from 'lucide-vue-next'

const router = useRouter()
const t = computed(() => copy[state.lang] || copy.ms)

const amountPresets = [500, 1000, 1500, 2000, 2500, 3000, 5000]
const tenurePresets = [
  { days: 91, label: '91 Hari (3 Bulan)' },
  { days: 120, label: '120 Hari (4 Bulan)' },
  { days: 150, label: '150 Hari (5 Bulan)' },
  { days: 180, label: '180 Hari (6 Bulan)' }
]

const calcError = ref('')
const activeFaq = ref(0)

const dailyRate = 0.0005 // 0.05% sehari (18.00% APR Maksimum seperti RayaWan)

const interestAmount = computed(() => {
  return Number((state.loanDraft.principal * state.loanDraft.days * dailyRate).toFixed(2))
})

const totalRepayment = computed(() => {
  return Number((state.loanDraft.principal + interestAmount.value).toFixed(2))
})

const monthsCount = computed(() => {
  return Math.max(3, Math.round(state.loanDraft.days / 30))
})

const monthlyInstallment = computed(() => {
  return Number((totalRepayment.value / monthsCount.value).toFixed(2))
})

function formatRM(val) {
  return Number(val).toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// Button 1: Hero "Apply Now"
function handleHeroApplyNow() {
  if (state.user) {
    router.push('/dashboard')
    return
  }
  state.authPrefillPhone = state.loanDraft.phone || ''
  router.push('/login?from=hero-apply')
}

// Button 2: Hero "Ketahui lanjut" -> Auto scroll to Terma & Syarat (#terms)
function scrollToTerms() {
  const el = document.getElementById('terms')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// Calculator "Apply Now" -> Requires phone number first, then opens hidden Login / Register flow
function handleCalculatorApplyNow() {
  calcError.value = ''
  const digits = String(state.loanDraft.phone || '').replace(/\D/g, '')
  if (digits.length < 9) {
    calcError.value = 'Sila masukkan Nombor Telefon bimbit anda terlebih dahulu sebelum menekan Apply Now.'
    showToast('Sila isi nombor telefon pada kalkulator pinjaman dahulu.', 'error')
    return
  }
  state.authPrefillPhone = state.loanDraft.phone.trim()
  if (state.user) {
    showToast(`Jumlah RM ${state.loanDraft.principal} sedia dihantar di Papan Pemuka!`)
    router.push('/dashboard')
    return
  }
  showToast('Nombor telefon disimpan! Sila Log Masuk atau Daftar Akaun Baharu untuk meneruskan permohonan.')
  router.push(`/login?phone=${encodeURIComponent(state.authPrefillPhone)}&source=calculator`)
}

const faqs = [
  {
    q: 'Apakah itu Duit-1ne dan adakah ia beroperasi secara sah?',
    a: 'Duit-1ne Pintar Kewangan Sdn. Bhd. ialah platform pembiayaan mikro digital berlesen penuh di Malaysia yang menyediakan permohonan pinjaman peribadi, pembayaran balik automatik dan Security Password Vault dalam satu ekosistem patuh undang-undang.'
  },
  {
    q: 'Bagaimanakah pengiraan faedah dan pembayaran balik dilakukan?',
    a: 'Kadar faedah maksimum tahunan (APR) dihadkan pada 18.00% (bersamaan 0.05% sehari) untuk tempoh antara 91 hingga 180 hari tanpa sebarang caj pemprosesan tersembunyi. Semua angka dipaparkan secara telus di kalkulator sebelum anda memohon.'
  },
  {
    q: 'Bagaimanakah data peribadi dan kata laluan saya dilindungi?',
    a: 'Duit-1ne mematuhi Akta Perlindungan Data Peribadi (PDPA) Malaysia. Akaun dilindungi dengan PIN Keselamatan 6-Digit, pengesahan OTP E-mel, TOTP, serta ruang Duit-1ne Security Vault untuk menyimpan maklumat perbankan dan nota sulit anda.'
  },
  {
    q: 'Adakah saya memerlukan cagaran atau penjamin untuk memohon?',
    a: 'Tidak perlu. Pinjaman peribadi pintar Duit-1ne sehingga RM 10,000 adalah tanpa cagaran dan tanpa penjamin. Penilaian kredit pintar dijalankan secara dalam talian dalam masa kurang 5 minit.'
  },
  {
    q: 'Bolehkah saya melangsaikan pembayaran balik pinjaman lebih awal?',
    a: 'Ya, anda boleh membayar ansuran bulanan atau menjelaskan baki penuh bila-bila masa melalui Papan Pemuka Pembayaran Balik menggunakan FPX atau Kad Debit tanpa penalti penyelesaian awal.'
  }
]

const testimonials = [
  {
    name: 'Benjamin S.',
    role: 'Usahawan Mikro • Petaling Jaya',
    quote: 'Pinjaman saya diluluskan dalam masa sehari sahaja. Kalkulator sangat jelas dan jadual bayaran balik tiada caj tersembunyi.',
    amount: 'RM 2,500 • 91 Hari'
  },
  {
    name: 'Nurul Izzah M.',
    role: 'Pereka Grafik Bebas • Shah Alam',
    quote: 'Log masuk guna nombor telefon dan PIN 6-digit sangat pantas. Saya juga simpan semua rujukan resit dalam Security Vault Duit-1ne!',
    amount: 'RM 1,500 • 120 Hari'
  },
  {
    name: 'Hafizuddin R.',
    role: 'Eksekutif Operasi • Johor Bahru',
    quote: 'Antaramuka hitam-putih neon yang sangat kemas dan profesional. Proses bayar balik bulanan cuma ambil 10 saat.',
    amount: 'RM 3,000 • 180 Hari'
  }
]
</script>

<template>
  <main class="home-page">
    <!-- TOP HERO + LOAN CALCULATOR SECTION (Login/Register Hidden on Landing!) -->
    <section id="calculator" class="hero-section">
      <div class="container hero-grid">
        <!-- Left: Brand Intro + Hero Copy + 2 Primary Action Buttons -->
        <div class="hero-copy">
          <div class="intro-brand-strip">
            <BrandLogo compact />
            <span class="neon-pill">
              <Sparkles :size="12" />
              <span>LESEN KPKT SAH • PDPA VERIFIED</span>
            </span>
          </div>

          <h1 class="hero-title">
            Pinjaman pintar, <span class="neon-text">pembayaran telus</span> &amp; masa depan lebih cerah.
          </h1>

          <p class="hero-desc">
            Selamat datang ke <strong>Duit-1ne</strong> — platform permohonan pinjaman peribadi segera dan pembayaran
            balik berjadual dengan teknologi penilaian kredit pintar serta <em>Security Password &amp; Note Vault</em>
            bertema hitam-putih neon.
          </p>

          <!-- Required 2 First-Screen Buttons: "Apply Now" & "Ketahui lanjut" (auto-scrolls to Terma & Syarat) -->
          <div class="hero-cta-row">
            <button type="button" class="btn btn-neon btn-lg" @click="handleHeroApplyNow">
              <span>{{ t.applyNow }}</span>
              <ArrowRight :size="17" />
            </button>

            <button type="button" class="btn btn-outline btn-lg" @click="scrollToTerms">
              <span>{{ t.learnMore }}</span>
              <ChevronDown :size="17" />
            </button>
          </div>

          <div class="hero-metrics">
            <div class="metric-item">
              <div class="metric-val mono">&lt; 5 Minit</div>
              <div class="metric-lbl">Permohonan Pantas</div>
            </div>
            <div class="metric-divider"></div>
            <div class="metric-item">
              <div class="metric-val mono">18.00%</div>
              <div class="metric-lbl">APR Maksimum Tahunan</div>
            </div>
            <div class="metric-divider"></div>
            <div class="metric-item">
              <div class="metric-val mono">91–180 Hari</div>
              <div class="metric-lbl">Tempoh Fleksibel</div>
            </div>
          </div>
        </div>

        <!-- Right: Interactive RayaWan-Style Smart Loan Calculator + Phone Input + Dedicated Apply Now -->
        <div class="calc-card glass-card">
          <div class="calc-card-header">
            <div>
              <span class="calc-kicker mono">SIMULASI MASA NYATA</span>
              <h2>{{ t.calcDesired }}</h2>
            </div>
            <div class="calc-live-badge">
              <span class="live-dot"></span>
              <span>0.05% / hari</span>
            </div>
          </div>

          <div class="desired-amount-display">
            <span class="currency">RM</span>
            <span class="amount-num mono">{{ state.loanDraft.principal.toLocaleString('en-MY') }}</span>
          </div>

          <input
            v-model.number="state.loanDraft.principal"
            type="range"
            min="500"
            max="5000"
            step="100"
            class="neon-slider"
            aria-label="Pilih jumlah pinjaman diingini"
          />

          <div class="preset-chips">
            <button
              v-for="amt in amountPresets"
              :key="amt"
              type="button"
              class="chip-btn mono"
              :class="{ active: state.loanDraft.principal === amt }"
              @click="state.loanDraft.principal = amt"
            >
              RM {{ amt.toLocaleString('en-MY') }}
            </button>
          </div>

          <div class="tenure-block">
            <label class="field-label">{{ t.calcTenure }}</label>
            <div class="tenure-grid">
              <button
                v-for="opt in tenurePresets"
                :key="opt.days"
                type="button"
                class="tenure-btn"
                :class="{ active: state.loanDraft.days === opt.days }"
                @click="state.loanDraft.days = opt.days"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>

          <div class="breakdown-panel">
            <div class="bd-row">
              <span>Jumlah Diterima ke Bank</span>
              <strong class="mono">RM {{ formatRM(state.loanDraft.principal) }}</strong>
            </div>
            <div class="bd-row">
              <span>Jumlah Faedah ({{ state.loanDraft.days }} hari × 0.05%)</span>
              <strong class="mono">RM {{ formatRM(interestAmount) }}</strong>
            </div>
            <div class="bd-row">
              <span>Jumlah Pembayaran Balik</span>
              <strong class="mono neon-text">RM {{ formatRM(totalRepayment) }}</strong>
            </div>
            <div class="bd-row highlight">
              <span>Anggaran Ansuran Bulanan ({{ monthsCount }}x)</span>
              <strong class="mono">RM {{ formatRM(monthlyInstallment) }} / bln</strong>
            </div>
          </div>

          <!-- Mandatory Phone Input before Calculator's Apply Now reveals Login/Register page -->
          <div class="calc-phone-box">
            <label for="calc-phone-input" class="field-label">{{ t.calcPhoneLabel }}</label>
            <div class="phone-input-wrap">
              <span class="country-prefix mono">+60</span>
              <input
                id="calc-phone-input"
                v-model="state.loanDraft.phone"
                type="tel"
                class="input-box phone-field mono"
                :placeholder="t.calcPhonePlaceholder"
                @keyup.enter="handleCalculatorApplyNow"
              />
            </div>
            <p v-if="calcError" class="calc-err">{{ calcError }}</p>
          </div>

          <button type="button" class="btn btn-white btn-lg calc-apply-btn" @click="handleCalculatorApplyNow">
            <Phone :size="17" />
            <span>{{ t.applyNow }} — Teruskan Permohonan</span>
            <ArrowRight :size="17" />
          </button>

          <p class="calc-footnote">
            Tiada borang tersembunyi di halaman utama. Masukkan nombor telefon &amp; klik
            <strong>Apply Now</strong> untuk membuka akses selamat Log Masuk / Pendaftaran.
          </p>
        </div>
      </div>
    </section>

    <!-- HOW IT WORKS (3 STEPS LIKE RAYAWAN) -->
    <section id="how-it-works" class="steps-section container">
      <div class="section-head-center">
        <span class="neon-pill">CARA IA BERFUNGSI</span>
        <h2 class="section-heading">Tiga langkah mudah dari permohonan ke akaun bank</h2>
        <p class="section-sub">
          Direka khusus supaya pantas, telus dan bebas kerumitan dokumen fizikal.
        </p>
      </div>

      <div class="steps-grid">
        <article class="step-card glass-card">
          <div class="step-num mono">LANGKAH 01</div>
          <div class="step-svg-wrap">
            <svg viewBox="0 0 64 64" class="live-svg" aria-hidden="true">
              <rect x="12" y="8" width="40" height="48" rx="8" stroke="#FAFAFA" stroke-width="2.2" fill="none" />
              <line x1="20" y1="22" x2="44" y2="22" stroke="#00E599" stroke-width="2.5" stroke-linecap="round" class="svg-draw" />
              <line x1="20" y1="31" x2="38" y2="31" stroke="#FAFAFA" stroke-width="2.2" stroke-linecap="round" />
              <circle cx="42" cy="43" r="6" fill="#00E599" class="svg-pulse" />
            </svg>
          </div>
          <h3>Mohon Dalam Talian</h3>
          <p>Tetapkan jumlah pada kalkulator, masukkan nombor telefon dan lengkapkan profil ringkas kurang daripada 5 minit.</p>
        </article>

        <article class="step-card glass-card">
          <div class="step-num mono">LANGKAH 02</div>
          <div class="step-svg-wrap">
            <svg viewBox="0 0 64 64" class="live-svg" aria-hidden="true">
              <circle cx="32" cy="32" r="22" stroke="#FAFAFA" stroke-width="2.2" stroke-dasharray="6 4" fill="none" class="svg-spin" />
              <path d="M22 32.5L29 39.5L43 25.5" stroke="#00E599" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none" />
            </svg>
          </div>
          <h3>Dapatkan Kelulusan Segera</h3>
          <p>Enjin penilaian kredit pintar kami menyemak kelayakan secara automatik dan memaparkan keputusan telus serta-merta.</p>
        </article>

        <article class="step-card glass-card">
          <div class="step-num mono">LANGKAH 03</div>
          <div class="step-svg-wrap">
            <svg viewBox="0 0 64 64" class="live-svg" aria-hidden="true">
              <rect x="8" y="18" width="48" height="30" rx="7" stroke="#FAFAFA" stroke-width="2.2" fill="none" />
              <circle cx="32" cy="33" r="7" stroke="#00E599" stroke-width="2.6" fill="none" class="svg-pulse" />
              <path d="M16 25H21M43 41H48" stroke="#22D3EE" stroke-width="2.2" stroke-linecap="round" />
            </svg>
          </div>
          <h3>Terima Dana &amp; Urus Bayaran</h3>
          <p>Dana dipindahkan terus ke akaun bank anda dan jadual pembayaran balik dipantau rapi bersama Security Vault.</p>
        </article>
      </div>
    </section>

    <!-- ILLUSTRATED VISUAL BANNER + TEXT (RAYAWAN-STYLE PROMO BANNER IN VERCEL/NEON AESTHETIC) -->
    <section class="visual-banner-section container">
      <div class="visual-banner glass-card">
        <div class="banner-text-col">
          <span class="neon-pill">EKOSISTEM KEWANGAN + VAULT TERPADU</span>
          <h2>Satu Akaun untuk Pinjaman Pintar, Bayaran Balik &amp; Security Vault</h2>
          <p>
            Selain memohon pembiayaan dan membayar ansuran bulanan secara dalam talian, setiap pelanggan Duit-1ne
            menerima ruang <strong>Keeper/Bitwarden-grade Password &amp; Rich Canvas Vault</strong> lengkap dengan
            butang <em>Edit field</em> (Add Text, Add Sticker, Add Shape &amp; Add Emoji) bagi menyimpan nota kewangan.
          </p>
          <div class="banner-actions">
            <RouterLink to="/vault" class="btn btn-neon">
              <Lock :size="16" />
              <span>Buka Duit-1ne Security Vault</span>
            </RouterLink>
            <button type="button" class="btn btn-outline" @click="handleHeroApplyNow">
              <span>Mohon Pembiayaan Sekarang</span>
            </button>
          </div>
        </div>

        <div class="banner-art-col" aria-hidden="true">
          <svg viewBox="0 0 420 290" class="banner-illustration">
            <defs>
              <linearGradient id="cardNeon" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#141923" />
                <stop offset="100%" stop-color="#07090D" />
              </linearGradient>
              <linearGradient id="strokeNeon" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#00E599" />
                <stop offset="50%" stop-color="#FAFAFA" />
                <stop offset="100%" stop-color="#22D3EE" />
              </linearGradient>
            </defs>

            <!-- Outer glowing orbital rings -->
            <ellipse cx="210" cy="145" rx="175" ry="96" fill="none" stroke="rgba(0,229,153,0.22)" stroke-dasharray="5 6" class="orbit-anim" />
            <ellipse cx="210" cy="145" rx="132" ry="68" fill="none" stroke="rgba(255,255,255,0.12)" />

            <!-- Smart Financial Card -->
            <rect x="65" y="48" width="290" height="184" rx="20" fill="url(#cardNeon)" stroke="url(#strokeNeon)" stroke-width="2" />
            <rect x="90" y="74" width="44" height="32" rx="6" fill="rgba(0,229,153,0.18)" stroke="#00E599" stroke-width="1.5" />
            <text x="265" y="92" fill="#00E599" font-family="monospace" font-size="12" font-weight="700">DUIT-1NE PRO</text>

            <text x="90" y="138" fill="#A1A1AA" font-family="sans-serif" font-size="11">DANA DILULUSKAN SERTA-MERTA</text>
            <text x="90" y="168" fill="#FAFAFA" font-family="monospace" font-size="26" font-weight="700">RM 3,000.00</text>

            <rect x="90" y="188" width="128" height="24" rx="12" fill="rgba(0,229,153,0.15)" />
            <circle cx="104" cy="200" r="4" fill="#00E599" class="svg-pulse" />
            <text x="115" y="204" fill="#00E599" font-family="monospace" font-size="10" font-weight="700">PIN 6-DIGIT AKTIF</text>

            <text x="255" y="204" fill="#E4E4E7" font-family="monospace" font-size="11">VAULT AES-256</text>
          </svg>
        </div>
      </div>
    </section>

    <!-- PROMOTIONAL DUIT-1NE WHY CHOOSE US WITH LIVE SVG ICONS -->
    <section class="promo-section container">
      <div class="section-head-center">
        <span class="neon-pill">MENGAPA ORANG MEMILIH DUIT-1NE</span>
        <h2 class="section-heading">Kelebihan eksklusif berpacukan teknologi masa nyata</h2>
      </div>

      <div class="promo-grid">
        <div class="promo-card glass-card">
          <div class="promo-icon">
            <Clock :size="22" />
          </div>
          <h3>Pantas &amp; Cekap</h3>
          <p>Permohonan dalam talian sepenuhnya dengan semakan kelayakan pantas dan pengeluaran terus ke bank tempatan.</p>
        </div>

        <div class="promo-card glass-card">
          <div class="promo-icon">
            <CheckCircle2 :size="22" />
          </div>
          <h3>100% Telus Tanpa Caj Tersembunyi</h3>
          <p>Setiap sen faedah dan ansuran bulanan dipaparkan awal sebelum anda mengesahkan permohonan pinjaman.</p>
        </div>

        <div class="promo-card glass-card">
          <div class="promo-icon">
            <ShieldCheck :size="22" />
          </div>
          <h3>Selamat, Patuh &amp; Berlesen</h3>
          <p>Dilindungi PIN 6-Digit, OTP E-mel, TOTP dan mematuhi garis panduan KPKT serta Akta PDPA Malaysia.</p>
        </div>

        <div class="promo-card glass-card">
          <div class="promo-icon">
            <Lock :size="22" />
          </div>
          <h3>Bersepadu Security Vault</h3>
          <p>Urus kata laluan perbankan dan kanvas nota visual (Text, Sticker, Shape &amp; Emoji) terus dalam satu akaun.</p>
        </div>
      </div>
    </section>

    <!-- USER TESTIMONIALS -->
    <section class="testimonial-section container">
      <div class="section-head-center">
        <span class="neon-pill">TESTIMONI PELANGGAN</span>
        <h2 class="section-heading">Dipercayai ribuan peminjam bijak di seluruh Malaysia</h2>
      </div>

      <div class="testimonial-grid">
        <article v-for="item in testimonials" :key="item.name" class="testi-card glass-card">
          <div class="testi-top">
            <Quote :size="22" class="quote-ic" />
            <span class="testi-tag mono">{{ item.amount }}</span>
          </div>
          <p class="testi-quote">“{{ item.quote }}”</p>
          <div class="testi-author">
            <div class="avatar-circle">{{ item.name.charAt(0) }}</div>
            <div>
              <div class="author-name">{{ item.name }}</div>
              <div class="author-role">{{ item.role }}</div>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- FAQ ACCORDION -->
    <section id="faq" class="faq-section container">
      <div class="section-head-center">
        <span class="neon-pill">SOALAN LAZIM (FAQ)</span>
        <h2 class="section-heading">Jawapan jelas untuk setiap persoalan anda</h2>
      </div>

      <div class="faq-list">
        <div
          v-for="(item, idx) in faqs"
          :key="idx"
          class="faq-item glass-card"
          :class="{ open: activeFaq === idx }"
        >
          <button
            type="button"
            class="faq-question"
            :aria-expanded="activeFaq === idx"
            @click="activeFaq = activeFaq === idx ? -1 : idx"
          >
            <span>{{ item.q }}</span>
            <ChevronDown :size="18" class="faq-chevron" />
          </button>
          <div v-show="activeFaq === idx" class="faq-answer">
            <p>{{ item.a }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- TERMA & SYARAT SECTION (TARGET OF "Ketahui lanjut" BUTTON!) -->
    <section id="terms" class="terms-section container">
      <div class="terms-box glass-card">
        <div class="terms-header">
          <span class="neon-pill">TERMA &amp; SYARAT PEMBIAYAAN DUIT-1NE</span>
          <h2>Maklumat Produk, Kelayakan &amp; Peraturan Pembayaran Balik</h2>
          <p>
            Bahagian ini menerangkan syarat rasmi permohonan pinjaman dan penggunaan Duit-1ne Security Vault. Sila
            baca sebelum menekan <strong>Apply Now</strong>.
          </p>
        </div>

        <div class="terms-grid">
          <div class="term-card">
            <h3 class="mono">01. Kelayakan Pemohon</h3>
            <p>
              Warganegara Malaysia berumur 21 hingga 60 tahun, mempunyai akaun bank tempatan yang aktif atas nama
              sendiri serta nombor telefon bimbit berdaftar untuk pengesahan PIN keselamatan 6-digit.
            </p>
          </div>

          <div class="term-card">
            <h3 class="mono">02. Kadar Faedah &amp; Tempoh</h3>
            <p>
              Tempoh pembiayaan adalah antara <strong>91 hari hingga 180 hari</strong>. Kadar Faedah Maksimum Tahunan
              (APR) tidak melebihi <strong>18.00% setahun</strong> (0.05% sehari ke atas prinsipal).
            </p>
          </div>

          <div class="term-card">
            <h3 class="mono">03. Pembayaran Balik &amp; Kod QR</h3>
            <p>
              Pembayaran balik boleh dibuat melalui FPX, Kad Debit atau Kod QR dinamik sekali guna di Papan Pemuka.
              Jangan gunakan semula gambar kod QR lama bagi mengelakkan kegagalan transaksi.
            </p>
          </div>

          <div class="term-card">
            <h3 class="mono">04. Perlindungan Privasi &amp; Vault</h3>
            <p>
              Semua rekod identiti, PIN 6-digit dan kandungan nota dalam Duit-1ne Security Vault diuruskan selaras
              dengan Akta Perlindungan Data Peribadi 2010 (PDPA).
            </p>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.home-page {
  position: relative;
  z-index: 2;
}

.hero-section {
  padding: 52px 0 64px;
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.08fr 0.98fr;
  gap: 38px;
  align-items: center;
}

.intro-brand-strip {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}

.hero-title {
  font-size: clamp(32px, 4.6vw, 54px);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.035em;
  margin: 0 0 18px;
}

.neon-text {
  color: var(--neon);
  text-shadow: 0 0 28px rgba(0, 229, 153, 0.32);
}

.hero-desc {
  font-size: 16px;
  color: #b4b4be;
  margin: 0 0 28px;
  max-width: 580px;
}

.hero-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 34px;
}

.hero-metrics {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  padding: 16px 20px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid var(--border);
}

.metric-val {
  font-size: 18px;
  font-weight: 700;
  color: #fafafa;
}

.metric-lbl {
  font-size: 12px;
  color: var(--muted);
}

.metric-divider {
  width: 1px;
  height: 32px;
  background: var(--border);
}

/* Calculator Card */
.calc-card {
  padding: 26px;
  border: 1px solid rgba(0, 229, 153, 0.28);
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.65), 0 0 40px rgba(0, 229, 153, 0.08);
}

.calc-card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.calc-kicker {
  font-size: 11px;
  color: var(--neon);
  letter-spacing: 0.1em;
}

.calc-card-header h2 {
  margin: 4px 0 0;
  font-size: 19px;
  font-weight: 700;
}

.calc-live-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border);
  font-size: 11.5px;
  font-family: var(--mono);
}

.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--neon);
  box-shadow: 0 0 8px var(--neon);
}

.desired-amount-display {
  margin: 18px 0 12px;
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.desired-amount-display .currency {
  font-size: 20px;
  font-weight: 700;
  color: var(--neon);
}

.desired-amount-display .amount-num {
  font-size: 42px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.neon-slider {
  width: 100%;
  accent-color: #00e599;
  height: 6px;
  cursor: pointer;
  margin-bottom: 14px;
}

.preset-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-bottom: 18px;
}

.chip-btn {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.03);
  font-size: 12px;
  color: var(--muted);
  transition: all 0.16s ease;
}

.chip-btn:hover,
.chip-btn.active {
  border-color: var(--neon);
  background: rgba(0, 229, 153, 0.14);
  color: #fafafa;
}

.tenure-block {
  margin-bottom: 16px;
}

.tenure-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.tenure-btn {
  padding: 9px 10px;
  border-radius: 9px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.025);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--muted);
}

.tenure-btn.active {
  border-color: #fafafa;
  background: rgba(255, 255, 255, 0.1);
  color: #fafafa;
}

.breakdown-panel {
  padding: 13px 14px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.45);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  margin-bottom: 16px;
}

.bd-row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  color: #d4d4d8;
}

.bd-row.highlight {
  padding-top: 8px;
  border-top: 1px dashed var(--border-strong);
  color: #fafafa;
}

.calc-phone-box {
  margin-bottom: 14px;
}

.phone-input-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.country-prefix {
  height: 43px;
  padding: 0 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border-strong);
  display: inline-flex;
  align-items: center;
  font-size: 13.5px;
  color: var(--neon);
}

.calc-err {
  margin: 6px 0 0;
  font-size: 12.5px;
  color: var(--danger);
}

.calc-apply-btn {
  width: 100%;
}

.calc-footnote {
  margin: 10px 0 0;
  font-size: 11.8px;
  color: var(--muted);
  text-align: center;
}

/* Steps */
.steps-section,
.promo-section,
.testimonial-section,
.faq-section,
.terms-section {
  padding: 54px 0;
}

.section-head-center {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 36px;
}

.steps-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
}

.step-card {
  padding: 26px;
  position: relative;
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.step-card:hover {
  transform: translateY(-4px);
  border-color: rgba(0, 229, 153, 0.4);
}

.step-num {
  font-size: 11.5px;
  color: var(--neon);
  font-weight: 700;
}

.step-svg-wrap {
  margin: 16px 0;
}

.live-svg {
  width: 58px;
  height: 58px;
}

.svg-spin {
  transform-origin: 32px 32px;
  animation: slowSpin 14s linear infinite;
}

.svg-pulse {
  animation: pulseGlow 2.2s ease-in-out infinite;
}

@keyframes slowSpin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes pulseGlow {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
}

.step-card h3 {
  margin: 0 0 8px;
  font-size: 18px;
}

.step-card p {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
}

/* Visual Banner */
.visual-banner-section {
  padding: 22px 0 44px;
}

.visual-banner {
  padding: 36px;
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 28px;
  align-items: center;
  border-color: rgba(255, 255, 255, 0.18);
  background: linear-gradient(135deg, rgba(16, 20, 28, 0.92), rgba(7, 9, 13, 0.95));
}

.banner-text-col h2 {
  font-size: clamp(24px, 3vw, 34px);
  margin: 14px 0 12px;
  letter-spacing: -0.025em;
}

.banner-text-col p {
  color: #b4b4be;
  margin: 0 0 22px;
  font-size: 15px;
}

.banner-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.banner-illustration {
  width: 100%;
  max-width: 420px;
  display: block;
  margin: 0 auto;
}

.orbit-anim {
  transform-origin: 210px 145px;
  animation: slowSpin 24s linear infinite;
}

/* Promo Grid */
.promo-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
}

.promo-card {
  padding: 22px;
}

.promo-icon {
  width: 44px;
  height: 44px;
  border-radius: 11px;
  background: rgba(0, 229, 153, 0.12);
  border: 1px solid rgba(0, 229, 153, 0.35);
  color: var(--neon);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}

.promo-card h3 {
  margin: 0 0 8px;
  font-size: 16.5px;
}

.promo-card p {
  margin: 0;
  font-size: 13.5px;
  color: var(--muted);
}

/* Testimonials */
.testimonial-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.testi-card {
  padding: 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.testi-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.quote-ic {
  color: var(--neon);
}

.testi-tag {
  font-size: 11.5px;
  padding: 4px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  color: #e4e4e7;
}

.testi-quote {
  font-size: 14.5px;
  color: #e4e4e7;
  margin: 0 0 18px;
}

.testi-author {
  display: flex;
  align-items: center;
  gap: 11px;
}

.avatar-circle {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: linear-gradient(135deg, #00e599, #22d3ee);
  color: #04130d;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.author-name {
  font-weight: 700;
  font-size: 14px;
}

.author-role {
  font-size: 12px;
  color: var(--muted);
}

/* FAQ */
.faq-list {
  max-width: 840px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.faq-item {
  overflow: hidden;
}

.faq-item.open {
  border-color: rgba(0, 229, 153, 0.4);
}

.faq-question {
  width: 100%;
  padding: 18px 22px;
  background: transparent;
  border: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  text-align: left;
  font-size: 15.5px;
  font-weight: 600;
}

.faq-chevron {
  flex-shrink: 0;
  transition: transform 0.2s ease;
  color: var(--neon);
}

.faq-item.open .faq-chevron {
  transform: rotate(180deg);
}

.faq-answer {
  padding: 0 22px 18px;
  color: var(--muted);
  font-size: 14.2px;
}

.faq-answer p {
  margin: 0;
}

/* Terms */
.terms-box {
  padding: 34px;
  border-color: rgba(255, 255, 255, 0.18);
}

.terms-header h2 {
  margin: 12px 0 8px;
  font-size: clamp(22px, 3vw, 30px);
}

.terms-header p {
  margin: 0 0 24px;
  color: var(--muted);
}

.terms-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
}

.term-card {
  padding: 18px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid var(--border);
}

.term-card h3 {
  margin: 0 0 8px;
  font-size: 14px;
  color: var(--neon);
}

.term-card p {
  margin: 0;
  font-size: 13.5px;
  color: #d4d4d8;
}

@media (max-width: 1024px) {
  .hero-grid,
  .visual-banner {
    grid-template-columns: 1fr;
  }
  .promo-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .steps-grid,
  .testimonial-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .promo-grid,
  .terms-grid,
  .tenure-grid {
    grid-template-columns: 1fr;
  }
  .calc-card,
  .visual-banner,
  .terms-box {
    padding: 20px;
  }
}
</style>
