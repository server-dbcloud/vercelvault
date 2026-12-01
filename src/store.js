import { reactive } from 'vue'

export const MALAYSIA_BANKS = [
  'AEON Bank',
  'Affin Bank',
  'Agrobank',
  'Al Rajhi Bank Malaysia',
  'Alliance Bank',
  'AmBank',
  'Bank Islam Malaysia',
  'Bank Muamalat Malaysia',
  'Bank Rakyat',
  'Bank Simpanan Nasional (BSN)',
  'Boost Bank',
  'CIMB Bank',
  'Citibank Malaysia',
  'GXBank',
  'Hong Leong Bank',
  'HSBC Bank Malaysia',
  'Kuwait Finance House',
  'Maybank (Malayan Banking)',
  'MBSB Bank',
  'OCBC Bank Malaysia',
  'Public Bank',
  'RHB Bank',
  'Standard Chartered Malaysia',
  "Touch 'n Go eWallet",
  'UOB Malaysia'
]

export const state = reactive({
  lang: localStorage.getItem('duit1ne_lang') || 'ms',
  token: localStorage.getItem('duit1ne_token') || sessionStorage.getItem('duit1ne_token') || '',
  user: null,
  sidebarOpen: false,
  loanDraft: {
    principal: 1500,
    days: 91,
    phone: '',
    purpose: 'Modal Pusingan & Perbelanjaan Harian'
  },
  applyFlow: {
    amount: 250,
    days: 14,
    customerName: '',
    bankName: '',
    bankAccount: '',
    agreedTerms: false,
    latestSubmittedLoan: null
  },
  authPrefillPhone: '',
  toast: null
})

export function showToast(message, type = 'success') {
  state.toast = { message, type, id: Date.now() }
  setTimeout(() => {
    if (state.toast && Date.now() - state.toast.id >= 3700) {
      state.toast = null
    }
  }, 3800)
}

export function setLanguage(lang) {
  state.lang = lang
  localStorage.setItem('duit1ne_lang', lang)
}

export function saveAuthSession(token, user, remember = false) {
  state.token = token
  state.user = user
  if (user?.fullName && !state.applyFlow.customerName) {
    state.applyFlow.customerName = user.fullName
  }
  if (remember) {
    localStorage.setItem('duit1ne_token', token)
    sessionStorage.removeItem('duit1ne_token')
  } else {
    sessionStorage.setItem('duit1ne_token', token)
    localStorage.removeItem('duit1ne_token')
  }
}

export function clearAuthSession() {
  state.token = ''
  state.user = null
  localStorage.removeItem('duit1ne_token')
  sessionStorage.removeItem('duit1ne_token')
}

export async function apiFetch(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  }
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`
  }
  const res = await fetch(path, {
    ...options,
    headers
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || 'Permintaan gagal diproses.')
  }
  return data
}

export async function hydrateSession() {
  if (!state.token) return null
  try {
    const data = await apiFetch('/api/me')
    state.user = data.user
    if (data.user?.fullName && !state.applyFlow.customerName) {
      state.applyFlow.customerName = data.user.fullName
    }
    return data.user
  } catch {
    clearAuthSession()
    return null
  }
}

export const copy = {
  ms: {
    navHome: 'Utama',
    navCalc: 'Kalkulator Pinjaman',
    navHow: 'Cara Berfungsi',
    navVault: 'Security Vault',
    navFaq: 'Soalan Lazim',
    navLogin: 'Log Masuk',
    navDashboard: 'Papan Pemuka',
    heroBadge: 'PINJAMAN PINTAR • PEMBAYARAN BALIK • SECURITY VAULT',
    heroTitle: 'Pinjaman pintar, pembayaran telus & masa depan lebih cerah.',
    heroSub:
      'Duit-1ne menggabungkan pembiayaan mikro berlesen penuh dengan infrastruktur keselamatan hitam-putih neon berprestasi tinggi serta Security Vault peribadi.',
    applyNow: 'Apply Now',
    learnMore: 'Ketahui lanjut',
    calcTitle: 'Kalkulator Pinjaman Pintar Duit-1ne',
    calcDesired: 'Jumlah Diterima Yang Diingini',
    calcTenure: 'Tempoh Pembayaran Balik',
    calcPhoneLabel: 'Masukkan Nombor Telefon Bimbit Anda',
    calcPhonePlaceholder: '123456789'
  },
  en: {
    navHome: 'Home',
    navCalc: 'Loan Calculator',
    navHow: 'How It Works',
    navVault: 'Security Vault',
    navFaq: 'FAQ',
    navLogin: 'Log Masuk',
    navDashboard: 'Dashboard',
    heroBadge: 'SMART FINANCING • INSTANT REPAYMENT • SECURITY VAULT',
    heroTitle: 'Smart financing, transparent repayment & brighter security.',
    heroSub:
      'Duit-1ne unites licensed digital micro-financing and automated loan repayment with a monochrome-neon Security Password & Canvas Vault.',
    applyNow: 'Apply Now',
    learnMore: 'Ketahui lanjut',
    calcTitle: 'Duit-1ne Smart Loan Calculator',
    calcDesired: 'Desired Disbursement Amount',
    calcTenure: 'Repayment Tenure',
    calcPhoneLabel: 'Enter Your Mobile Phone Number',
    calcPhonePlaceholder: '123456789'
  }
}
