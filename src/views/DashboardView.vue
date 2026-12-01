<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { state, apiFetch, showToast } from '../store.js'
import {
  PlusCircle,
  CreditCard,
  Shield,
  CheckCircle2,
  QrCode,
  Mail,
  ArrowUpRight
} from 'lucide-vue-next'

const router = useRouter()

const newPrincipal = ref(state.loanDraft.principal || 1500)
const newDays = ref(state.loanDraft.days || 91)
const newPurpose = ref('Modal Pusingan & Perbelanjaan Harian')
const bankName = ref('Maybank')
const bankAccount = ref('164099124481')
const submittingLoan = ref(false)

const selectedLoanId = ref('')
const repayAmount = ref(0)
const repayMethod = ref('FPX Online Banking')
const showQrModal = ref(false)
const qrSessionToken = ref('')
const paying = ref(false)

const loans = computed(() => state.user?.loans || [])
const activeLoans = computed(() => loans.value.filter((l) => l.paidAmount < l.totalPayable))

const totalOutstanding = computed(() => {
  return loans.value.reduce((acc, l) => acc + Math.max(0, l.totalPayable - l.paidAmount), 0)
})

function formatRM(n) {
  return Number(n || 0).toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

const calcInterest = computed(() => Number((newPrincipal.value * newDays.value * 0.0005).toFixed(2)))
const calcTotal = computed(() => Number((newPrincipal.value + calcInterest.value).toFixed(2)))

async function submitLoanApplication() {
  submittingLoan.value = true
  try {
    const res = await apiFetch('/api/loans/apply', {
      method: 'POST',
      body: JSON.stringify({
        principal: newPrincipal.value,
        days: newDays.value,
        purpose: newPurpose.value,
        bankName: bankName.value,
        bankAccount: bankAccount.value
      })
    })
    state.user = res.user
    selectedLoanId.value = res.loan.id
    repayAmount.value = res.loan.monthlyInstallment
    showToast(`Permohonan Pinjaman ${res.loan.id} (RM ${formatRM(res.loan.principal)}) diluluskan serta-merta!`)
  } catch (err) {
    showToast(err.message, 'error')
  } finally {
    submittingLoan.value = false
  }
}

function selectForRepay(loan, full = false) {
  selectedLoanId.value = loan.id
  const remaining = Number((loan.totalPayable - loan.paidAmount).toFixed(2))
  repayAmount.value = full ? remaining : Math.min(remaining, loan.monthlyInstallment)
}

function openDynamicQr() {
  qrSessionToken.value = 'QR-D1N-' + Math.random().toString(36).slice(2, 10).toUpperCase()
  showQrModal.value = true
}

async function submitRepayment() {
  const targetId = selectedLoanId.value || activeLoans.value[0]?.id
  if (!targetId) {
    showToast('Tiada pinjaman aktif untuk dibayar.', 'error')
    return
  }
  paying.value = true
  try {
    const res = await apiFetch('/api/loans/repay', {
      method: 'POST',
      body: JSON.stringify({
        loanId: targetId,
        amount: repayAmount.value,
        method: repayMethod.value
      })
    })
    state.user = res.user
    showQrModal.value = false
    showToast(`Pembayaran balik RM ${formatRM(res.repayment.amount)} berjaya! Rujukan: ${res.repayment.reference}`)
  } catch (err) {
    showToast(err.message, 'error')
  } finally {
    paying.value = false
  }
}
</script>

<template>
  <main class="dashboard-page container">
    <div v-if="!state.user" class="guest-guard glass-card">
      <h2>Sila Log Masuk Terlebih Dahulu</h2>
      <p>Untuk mengurus permohonan pinjaman dan pembayaran balik, sila log masuk dengan Telefon &amp; PIN 6-Digit anda.</p>
      <div class="guard-btns">
        <button type="button" class="btn btn-neon" @click="router.push('/login')">Ke Halaman Log Masuk</button>
        <button type="button" class="btn btn-outline" @click="router.push('/register')">Daftar Akaun Baharu</button>
      </div>
    </div>

    <template v-else>
      <!-- Top Summary Header -->
      <div class="dash-header glass-card">
        <div>
          <span class="neon-pill">PAPAN PEMUKA KEWANGAN DUIT-1NE</span>
          <h1>Selamat datang, {{ state.user.fullName }}</h1>
          <p class="mono user-sub">
            @{{ state.user.username }} • {{ state.user.phone }} • {{ state.user.email }}
          </p>
        </div>

        <div class="summary-boxes">
          <div class="sum-box">
            <span class="sum-lbl">Jumlah Baki Belum Selesai</span>
            <strong class="mono neon-val">RM {{ formatRM(totalOutstanding) }}</strong>
          </div>
          <button type="button" class="btn btn-outline" @click="router.push('/vault')">
            <Shield :size="16" />
            <span>Buka Security Vault ({{ state.user.vaultRecords?.length || 0 }})</span>
            <ArrowUpRight :size="15" />
          </button>
        </div>
      </div>

      <div class="dash-grid">
        <!-- Left Column: Apply New Loan -->
        <section class="dash-card glass-card">
          <div class="card-head">
            <PlusCircle :size="20" class="neon-ic" />
            <div>
              <h2>Permohonan Pinjaman Baharu</h2>
              <p>Kelulusan segera tanpa cagaran terus ke akaun bank anda.</p>
            </div>
          </div>

          <form class="loan-apply-form" @submit.prevent="submitLoanApplication">
            <div class="two-fields">
              <div>
                <label class="field-label">Jumlah Pinjaman (RM 500 – RM 10,000)</label>
                <input v-model.number="newPrincipal" type="number" min="500" max="10000" step="100" class="input-box mono" required />
              </div>
              <div>
                <label class="field-label">Tempoh (Hari)</label>
                <select v-model.number="newDays" class="input-box">
                  <option :value="91">91 Hari (3 Bulan)</option>
                  <option :value="120">120 Hari (4 Bulan)</option>
                  <option :value="150">150 Hari (5 Bulan)</option>
                  <option :value="180">180 Hari (6 Bulan)</option>
                </select>
              </div>
            </div>

            <div class="two-fields">
              <div>
                <label class="field-label">Nama Bank Penerima</label>
                <select v-model="bankName" class="input-box">
                  <option>Maybank</option>
                  <option>CIMB Bank</option>
                  <option>Bank Islam</option>
                  <option>Public Bank</option>
                  <option>RHB Bank</option>
                </select>
              </div>
              <div>
                <label class="field-label">Nombor Akaun Bank</label>
                <input v-model="bankAccount" type="text" class="input-box mono" required />
              </div>
            </div>

            <div>
              <label class="field-label">Tujuan Pembiayaan</label>
              <input v-model="newPurpose" type="text" class="input-box" required />
            </div>

            <div class="mini-calc mono">
              <span>Faedah (0.05%/hari): RM {{ formatRM(calcInterest) }}</span>
              <span>Jumlah Bayaran Balik: <strong>RM {{ formatRM(calcTotal) }}</strong></span>
            </div>

            <button type="submit" class="btn btn-neon" style="width: 100%" :disabled="submittingLoan">
              <span>{{ submittingLoan ? 'Menyemak Kelulusan...' : 'Hantar Permohonan & Terima Dana Segera' }}</span>
            </button>
          </form>
        </section>

        <!-- Right Column: Loan Repayment Center -->
        <section class="dash-card glass-card">
          <div class="card-head">
            <CreditCard :size="20" class="neon-ic" />
            <div>
              <h2>Pusat Pembayaran Balik Pinjaman</h2>
              <p>Bayar ansuran bulanan atau langsaikan penuh dengan resit segera.</p>
            </div>
          </div>

          <div v-if="activeLoans.length === 0" class="empty-loans">
            <CheckCircle2 :size="28" class="neon-ic" />
            <p>Tiada baki pinjaman tertunggak buat masa ini. Semua pinjaman anda telah selesai dibayar!</p>
          </div>

          <form v-else class="repay-form" @submit.prevent="submitRepayment">
            <div>
              <label class="field-label">Pilih Kontrak Pinjaman Aktif</label>
              <select v-model="selectedLoanId" class="input-box mono">
                <option value="" disabled>-- Pilih Pinjaman --</option>
                <option v-for="ln in activeLoans" :key="ln.id" :value="ln.id">
                  {{ ln.id }} — Baki RM {{ formatRM(ln.totalPayable - ln.paidAmount) }}
                </option>
              </select>
            </div>

            <div class="two-fields">
              <div>
                <label class="field-label">Jumlah Bayaran (RM)</label>
                <input
                  v-model.number="repayAmount"
                  type="number"
                  step="0.01"
                  min="10"
                  class="input-box mono"
                  placeholder="696.67"
                  required
                />
              </div>
              <div>
                <label class="field-label">Kaedah Pembayaran</label>
                <select v-model="repayMethod" class="input-box">
                  <option>FPX Online Banking</option>
                  <option>DuitNow QR Sekali Guna</option>
                  <option>Kad Debit Visa / Mastercard</option>
                </select>
              </div>
            </div>

            <div class="repay-btns">
              <button type="submit" class="btn btn-white" :disabled="paying">
                <span>{{ paying ? 'Memproses...' : 'Bayar Ansuran Sekarang' }}</span>
              </button>
              <button type="button" class="btn btn-outline" @click="openDynamicQr">
                <QrCode :size="16" />
                <span>Jana Kod QR Sekali Guna</span>
              </button>
            </div>
          </form>

          <!-- Loan Ledger List -->
          <div class="ledger-list">
            <h3 class="mono">SENARAI REKOD PINJAMAN &amp; SEJARAH BAYARAN</h3>
            <div v-for="ln in loans" :key="ln.id" class="loan-row">
              <div class="loan-row-top">
                <div>
                  <strong class="mono">{{ ln.id }}</strong>
                  <span class="loan-purpose">{{ ln.purpose }}</span>
                </div>
                <span class="status-tag" :class="{ done: ln.paidAmount >= ln.totalPayable }">
                  {{ ln.status }}
                </span>
              </div>

              <div class="progress-track">
                <div
                  class="progress-bar"
                  :style="{ width: Math.min(100, (ln.paidAmount / ln.totalPayable) * 100) + '%' }"
                ></div>
              </div>

              <div class="loan-row-meta mono">
                <span>Dibayar: RM {{ formatRM(ln.paidAmount) }} / RM {{ formatRM(ln.totalPayable) }}</span>
                <div v-if="ln.paidAmount < ln.totalPayable" class="quick-pay-links">
                  <button type="button" @click="selectForRepay(ln, false)">Isi Ansuran</button>
                  <button type="button" @click="selectForRepay(ln, true)">Langsai Penuh</button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Recent System & Welcome Emails -->
      <section v-if="state.user.emails?.length" class="emails-card glass-card">
        <div class="card-head">
          <Mail :size="19" class="neon-ic" />
          <div>
            <h2>Peti Masuk Notifikasi &amp; Welcome Email</h2>
            <p>Rekod penghantaran e-mel pengesahan akaun Duit-1ne anda.</p>
          </div>
        </div>
        <div class="email-items">
          <div v-for="em in state.user.emails" :key="em.id" class="email-row">
            <div class="em-subj">{{ em.subject }}</div>
            <div class="em-body">{{ em.body }}</div>
          </div>
        </div>
      </section>
    </template>

    <!-- Single-Use Dynamic QR Payment Modal (RayaWan Notice Style) -->
    <div v-if="showQrModal" class="qr-backdrop" @click.self="showQrModal = false">
      <div class="qr-modal glass-card">
        <span class="neon-pill">DUITNOW QR DINAMIK SEKALI GUNA</span>
        <h3>Imbas Kod QR Terkini</h3>
        <p class="qr-warn-text">
          Pemberitahuan: Kod QR pembayaran tidak boleh digunakan berulang kali. Menyimpan gambar kod QR lama boleh
          menyebabkan transaksi gagal diproses.
        </p>

        <div class="qr-svg-box">
          <svg viewBox="0 0 140 140" width="140" height="140">
            <rect width="140" height="140" rx="10" fill="#FAFAFA" />
            <rect x="14" y="14" width="34" height="34" fill="#050507" />
            <rect x="20" y="20" width="22" height="22" fill="#00E599" />
            <rect x="92" y="14" width="34" height="34" fill="#050507" />
            <rect x="14" y="92" width="34" height="34" fill="#050507" />
            <rect x="56" y="56" width="28" height="28" fill="#050507" />
            <rect x="92" y="92" width="16" height="16" fill="#00E599" />
            <rect x="112" y="110" width="14" height="16" fill="#050507" />
          </svg>
          <div class="mono qr-token">{{ qrSessionToken }}</div>
        </div>

        <div class="qr-actions">
          <button type="button" class="btn btn-outline" @click="showQrModal = false">Tutup</button>
          <button type="button" class="btn btn-neon" @click="submitRepayment">
            Sahkan Pembayaran QR Selesai
          </button>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.dashboard-page {
  position: relative;
  z-index: 2;
  padding: 38px 20px 64px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.guest-guard {
  padding: 40px;
  text-align: center;
  max-width: 560px;
  margin: 30px auto;
}

.guard-btns {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 18px;
  flex-wrap: wrap;
}

.dash-header {
  padding: 26px 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.dash-header h1 {
  margin: 10px 0 4px;
  font-size: clamp(22px, 3vw, 30px);
}

.user-sub {
  margin: 0;
  font-size: 12.5px;
  color: var(--muted);
}

.summary-boxes {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.sum-box {
  padding: 12px 18px;
  border-radius: 12px;
  background: rgba(0, 229, 153, 0.08);
  border: 1px solid rgba(0, 229, 153, 0.35);
  display: flex;
  flex-direction: column;
}

.sum-lbl {
  font-size: 11.5px;
  color: var(--muted);
}

.neon-val {
  font-size: 22px;
  color: var(--neon);
}

.dash-grid {
  display: grid;
  grid-template-columns: 1fr 1.08fr;
  gap: 22px;
}

.dash-card,
.emails-card {
  padding: 26px;
}

.card-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 20px;
}

.neon-ic {
  color: var(--neon);
  margin-top: 3px;
  flex-shrink: 0;
}

.card-head h2 {
  margin: 0 0 3px;
  font-size: 18.5px;
}

.card-head p {
  margin: 0;
  font-size: 13px;
  color: var(--muted);
}

.loan-apply-form,
.repay-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.two-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.mini-calc {
  padding: 11px 14px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.45);
  border: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12.5px;
}

.mini-calc strong {
  color: var(--neon);
}

.repay-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.empty-loans {
  padding: 20px;
  border-radius: 12px;
  background: rgba(0, 229, 153, 0.07);
  text-align: center;
  color: #d4d4d8;
  font-size: 13.5px;
}

.ledger-list {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ledger-list h3 {
  margin: 0;
  font-size: 11.5px;
  color: var(--muted);
}

.loan-row {
  padding: 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid var(--border);
}

.loan-row-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.loan-purpose {
  margin-left: 8px;
  font-size: 12.5px;
  color: var(--muted);
}

.status-tag {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(0, 229, 153, 0.14);
  color: var(--neon);
}

.status-tag.done {
  background: rgba(255, 255, 255, 0.12);
  color: #fafafa;
}

.progress-track {
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  margin: 10px 0;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #00e599, #22d3ee);
}

.loan-row-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12px;
  color: #d4d4d8;
}

.quick-pay-links {
  display: flex;
  gap: 8px;
}

.quick-pay-links button {
  background: transparent;
  border: none;
  color: var(--neon);
  font-size: 12px;
  text-decoration: underline;
}

.email-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.email-row {
  padding: 12px 14px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border);
}

.em-subj {
  font-weight: 700;
  font-size: 14px;
  color: var(--neon);
  margin-bottom: 4px;
}

.em-body {
  font-size: 13px;
  color: #d4d4d8;
}

/* QR Modal */
.qr-backdrop {
  position: fixed;
  inset: 0;
  z-index: 260;
  background: rgba(0, 0, 0, 0.78);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.qr-modal {
  max-width: 430px;
  width: 100%;
  padding: 26px;
  text-align: center;
}

.qr-modal h3 {
  margin: 12px 0 8px;
}

.qr-warn-text {
  font-size: 12.8px;
  color: var(--muted);
  margin: 0 0 18px;
}

.qr-svg-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.qr-token {
  font-size: 12px;
  color: var(--neon);
}

.qr-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}

@media (max-width: 960px) {
  .dash-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .two-fields {
    grid-template-columns: 1fr;
  }
}
</style>
