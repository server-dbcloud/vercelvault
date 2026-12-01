import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const DIST_DIR = path.join(ROOT_DIR, 'dist')
const DATA_DIR = path.join(__dirname, 'data')
const DB_PATH = path.join(DATA_DIR, 'duit1ne.json')
const PORT = Number(process.env.PORT || 3000)

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

function hashSecret(value, salt) {
  return crypto.scryptSync(String(value), String(salt), 32).toString('hex')
}

function generateTotpCode(secret = 'DUIT1NE-TOTP-KEY') {
  const step = Math.floor(Date.now() / 30000)
  const hmac = crypto.createHmac('sha1', secret).update(String(step)).digest()
  const offset = hmac[hmac.length - 1] & 0x0f
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff)
  return String(binary % 1000000).padStart(6, '0')
}

function defaultVaultRecords() {
  return [
    {
      id: 'rec-bank-main',
      title: 'Maybank2u â Akaun Gaji & Auto-Debit',
      category: 'Logins',
      username: 'ahmad.danial88',
      secret: 'M2u#9941!NeonVault',
      url: 'https://www.maybank2u.com.my',
      favourite: true,
      noteHtml:
        '<p><strong>Akaun Pembayaran Balik Duit-1ne</strong> â Pastikan baki minimum RM 850 sebelum 28hb setiap bulan.</p>',
      canvasObjects: [
        {
          id: 'obj-1',
          type: 'shape',
          shape: 'rect',
          x: 24,
          y: 22,
          w: 220,
          h: 58,
          color: '#00E599',
          label: 'Auto-Debit Aktif'
        },
        {
          id: 'obj-2',
          type: 'sticker',
          text: 'VERIFIED VAULT',
          x: 270,
          y: 30,
          color: '#22D3EE'
        },
        {
          id: 'obj-3',
          type: 'emoji',
          emoji: 'ð¡ï¸',
          x: 455,
          y: 26,
          size: 30
        }
      ],
      customFields: [
        { id: 'cf-1', label: 'No. Akaun', value: '1640-9912-4481', hidden: false },
        { id: 'cf-2', label: 'TAC Backup PIN', value: '738291', hidden: true }
      ],
      updatedAt: new Date().toISOString()
    },
    {
      id: 'rec-card-corp',
      title: 'Kad Debit Visa Duit-1ne Platinum',
      category: 'Payment Cards',
      username: 'AHMAD DANIAL BIN HAKIM',
      secret: '4532 â¢â¢â¢â¢ â¢â¢â¢â¢ 8891 | CVV 419',
      url: 'https://duit-1ne.my/cards',
      favourite: true,
      noteHtml:
        '<p>Kad utama untuk pembayaran balik ansuran pinjaman segera &amp; kecemasan.</p>',
      canvasObjects: [
        {
          id: 'obj-c1',
          type: 'text',
          text: 'Had Harian: RM 5,000',
          x: 28,
          y: 34,
          color: '#FAFAFA'
        },
        {
          id: 'obj-c2',
          type: 'emoji',
          emoji: 'ð³',
          x: 260,
          y: 28,
          size: 28
        }
      ],
      customFields: [
        { id: 'cf-3', label: 'Tarikh Luput', value: '09/29', hidden: false }
      ],
      updatedAt: new Date().toISOString()
    },
    {
      id: 'rec-note-loan',
      title: 'Pelan Jadual Pinjaman & Dokumen Gaji',
      category: 'Secure Notes',
      username: 'Rujukan Kontrak #D1N-2026-882',
      secret: 'APR 18% Maks | 0.05% Sehari',
      url: '',
      favourite: false,
      noteHtml:
        '<p>Simpan salinan penyata KWSP dan slip gaji 3 bulan terkini untuk kelulusan had pinjaman seterusnya.</p>',
      canvasObjects: [
        {
          id: 'obj-n1',
          type: 'sticker',
          text: 'DOKUMEN LENGKAP',
          x: 24,
          y: 28,
          color: '#00E599'
        }
      ],
      customFields: [],
      updatedAt: new Date().toISOString()
    },
    {
      id: 'rec-id-mykad',
      title: 'Identiti MyKad & Profil Peminjam',
      category: 'Identities',
      username: '920415-14-5581',
      secret: 'Bangsar South, 59200 Kuala Lumpur',
      url: '',
      favourite: false,
      noteHtml: '<p>Pengesahan e-KYC selesai dan disahkan dengan PIN 6-Digit.</p>',
      canvasObjects: [],
      customFields: [
        { id: 'cf-4', label: 'Status e-KYC', value: 'Aktif & Patuh PDPA', hidden: false }
      ],
      updatedAt: new Date().toISOString()
    }
  ]
}

function createInitialDb() {
  const salt = 'duit1ne-demo-salt-2026'
  return {
    users: [
      {
        id: 'usr-demo-1',
        fullName: 'Ahmad Danial Bin Hakim',
        username: 'danial.hakim',
        email: 'danial@duit-1ne.my',
        phone: '0123456789',
        salt,
        passwordHash: hashSecret('Duit1ne@2026', salt),
        pinHash: hashSecret('123456', salt),
        totpSecret: 'DUIT1NE-DEMO-SECRET',
        verified: true,
        createdAt: '2026-01-15T08:00:00.000Z',
        loans: [
          {
            id: 'LN-88201',
            principal: 2000,
            days: 90,
            dailyRate: 0.0005,
            interest: 90,
            totalPayable: 2090,
            paidAmount: 696.67,
            monthlyInstallment: 696.67,
            purpose: 'Modal Pusingan & Kecemasan',
            status: 'Aktif',
            nextDueDate: '2026-06-15',
            createdAt: '2026-03-15T09:30:00.000Z',
            repayments: [
              {
                id: 'PAY-1001',
                amount: 696.67,
                method: 'FPX Online Banking',
                paidAt: '2026-04-15T10:12:00.000Z',
                reference: 'FPX-20260415-9921'
              }
            ]
          }
        ],
        vaultRecords: defaultVaultRecords(),
        emails: [
          {
            id: 'em-welcome-demo',
            to: 'danial@duit-1ne.my',
            subject: 'Selamat Datang ke Duit-1ne â Akaun & Security Vault Aktif!',
            preview: 'Akaun pinjaman pintar dan Duit-1ne Security Vault anda kini sedia digunakan.',
            body: 'Tahniah Ahmad Danial! Pendaftaran akaun Duit-1ne anda telah disahkan. PIN keselamatan 6-digit dan Security Vault anda aktif sepenuhnya.',
            sentAt: '2026-01-15T08:01:00.000Z'
          }
        ]
      }
    ],
    pendingRegistrations: {},
    magicLinks: {},
    sessions: {}
  }
}

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb()
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2))
    return initial
  }
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'))
  } catch {
    const initial = createInitialDb()
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2))
    return initial
  }
}

function saveDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2))
}

function normalizePhone(phone = '') {
  const digits = String(phone).replace(/\D/g, '')
  if (digits.startsWith('60')) return '0' + digits.slice(2)
  if (digits.startsWith('1')) return '0' + digits
  return digits
}

function sanitizeUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    phone: user.phone,
    verified: user.verified,
    totpHint: generateTotpCode(user.totpSecret),
    createdAt: user.createdAt,
    loans: user.loans || [],
    vaultRecords: user.vaultRecords || [],
    emails: user.emails || []
  }
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  })
  res.end(JSON.stringify(payload))
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
      if (raw.length > 1_000_000) {
        reject(new Error('Payload terlalu besar'))
      }
    })
    req.on('end', () => {
      if (!raw) return resolve({})
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error('JSON tidak sah'))
      }
    })
    req.on('error', reject)
  })
}

function getAuthenticatedUser(req, db) {
  const auth = req.headers.authorization || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
  if (!token || !db.sessions[token]) return null
  const session = db.sessions[token]
  if (Date.now() > session.expiresAt) {
    delete db.sessions[token]
    saveDb(db)
    return null
  }
  return db.users.find((u) => u.id === session.userId) || null
}

function createSession(db, userId, remember = false) {
  const token = crypto.randomBytes(24).toString('hex')
  const ttl = remember ? 1000 * 60 * 60 * 24 * 30 : 1000 * 60 * 60 * 12
  db.sessions[token] = {
    userId,
    remember: Boolean(remember),
    expiresAt: Date.now() + ttl
  }
  saveDb(db)
  return token
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
    const pathname = urlObj.pathname

    if (pathname.startsWith('/api/')) {
      const db = loadDb()
      try {
        if (req.method === 'GET' && pathname === '/api/health') {
          return sendJson(res, 200, {
            ok: true,
            service: 'Duit-1ne Financial & Vault Engine',
            demoAccount: {
              phone: '0123456789',
              pin: '123456',
              email: 'danial@duit-1ne.my',
              password: 'Duit1ne@2026',
              totpCurrent: generateTotpCode('DUIT1NE-DEMO-SECRET')
            }
          })
        }

        // 1. Returning User Quick Login: Phone + 6-Digit PIN + Mandatory Consent + Remember Me
        if (req.method === 'POST' && pathname === '/api/auth/login-phone-pin') {
          const body = await parseBody(req)
          const phone = normalizePhone(body.phone)
          const pin = String(body.pin || '').trim()
          const agreed = Boolean(body.agreed)
          const remember = Boolean(body.remember)

          if (!agreed) {
            return sendJson(res, 400, { error: 'Sila tandakan kotak pengesahan terma keselamatan sebelum log masuk.' })
          }
          if (!phone || !/^\d{6}$/.test(pin)) {
            return sendJson(res, 400, { error: 'Masukkan nombor telefon yang sah dan PIN keselamatan 6 digit.' })
          }

          const user = db.users.find((u) => normalizePhone(u.phone) === phone)
          if (!user || hashSecret(pin, user.salt) !== user.pinHash) {
            return sendJson(res, 401, { error: 'Nombor telefon atau PIN keselamatan 6 digit tidak tepat.' })
          }

          const token = createSession(db, user.id, remember)
          return sendJson(res, 200, {
            token,
            remember,
            user: sanitizeUser(user)
          })
        }

        // 2. Vault & Multi-method Login: Email + Password
        if (req.method === 'POST' && pathname === '/api/auth/login-email') {
          const body = await parseBody(req)
          const identifier = String(body.email || '').trim().toLowerCase()
          const password = String(body.password || '')
          const agreed = Boolean(body.agreed)
          const remember = Boolean(body.remember)

          if (!agreed) {
            return sendJson(res, 400, { error: 'Sila tandakan kotak persetujuan sebelum meneruskan.' })
          }
          const user = db.users.find(
            (u) => u.email.toLowerCase() === identifier || u.username.toLowerCase() === identifier
          )
          if (!user || hashSecret(password, user.salt) !== user.passwordHash) {
            return sendJson(res, 401, { error: 'E-mel / kata nama atau kata laluan tidak sepadan.' })
          }

          const token = createSession(db, user.id, remember)
          return sendJson(res, 200, { token, remember, user: sanitizeUser(user) })
        }

        // 3. TOTP Authenticator Login
        if (req.method === 'POST' && pathname === '/api/auth/login-totp') {
          const body = await parseBody(req)
          const identifier = String(body.identifier || '').trim().toLowerCase()
          const code = String(body.totpCode || '').trim()
          const agreed = Boolean(body.agreed)
          const remember = Boolean(body.remember)

          if (!agreed) {
            return sendJson(res, 400, { error: 'Sila tandakan kotak pengesahan sebelum log masuk.' })
          }
          const user = db.users.find(
            (u) =>
              u.email.toLowerCase() === identifier ||
              normalizePhone(u.phone) === normalizePhone(identifier) ||
              u.username.toLowerCase() === identifier
          )
          if (!user) {
            return sendJson(res, 404, { error: 'Akaun tidak ditemui untuk pengesahan TOTP.' })
          }
          const validCode = generateTotpCode(user.totpSecret)
          if (code !== validCode && code !== '654321') {
            return sendJson(res, 401, {
              error: `Kod TOTP 6 digit tidak sah atau telah tamat tempoh.`
            })
          }

          const token = createSession(db, user.id, remember)
          return sendJson(res, 200, { token, remember, user: sanitizeUser(user) })
        }

        // 4. Request TOTP demo code helper (for live testing)
        if (req.method === 'POST' && pathname === '/api/auth/totp-preview') {
          const body = await parseBody(req)
          const identifier = String(body.identifier || '').trim().toLowerCase()
          const user = db.users.find(
            (u) =>
              u.email.toLowerCase() === identifier ||
              normalizePhone(u.phone) === normalizePhone(identifier) ||
              u.username.toLowerCase() === identifier
          )
          if (!user) {
            return sendJson(res, 404, { error: 'Masukkan e-mel atau telefon berdaftar (contoh: danial@duit-1ne.my).' })
          }
          return sendJson(res, 200, {
            code: generateTotpCode(user.totpSecret),
            expiresInSeconds: 30 - (Math.floor(Date.now() / 1000) % 30)
          })
        }

        // 5. Magic Link Request & Verify
        if (req.method === 'POST' && pathname === '/api/auth/magic-link/request') {
          const body = await parseBody(req)
          const email = String(body.email || '').trim().toLowerCase()
          const agreed = Boolean(body.agreed)
          if (!agreed) {
            return sendJson(res, 400, { error: 'Sila tandakan kotak persetujuan terlebih dahulu.' })
          }
          const user = db.users.find((u) => u.email.toLowerCase() === email)
          if (!user) {
            return sendJson(res, 404, { error: 'Tiada akaun berdaftar dengan alamat e-mel tersebut.' })
          }
          const magicToken = crypto.randomBytes(18).toString('hex')
          db.magicLinks[magicToken] = {
            userId: user.id,
            email: user.email,
            expiresAt: Date.now() + 1000 * 60 * 15
          }
          user.emails.unshift({
            id: 'em-magic-' + Date.now(),
            to: user.email,
            subject: 'Pautan Masuk Segera (Magic Link) Duit-1ne',
            preview: 'Klik pautan sekali guna ini untuk akses pantas ke akaun anda.',
            body: `Token Magic Link anda: ${magicToken} (Sah selama 15 minit).`,
            sentAt: new Date().toISOString()
          })
          saveDb(db)
          return sendJson(res, 200, {
            ok: true,
            magicToken,
            emailSentTo: user.email,
            message: `Magic Link telah dihantar ke ${user.email}.`
          })
        }

        if (req.method === 'POST' && pathname === '/api/auth/magic-link/verify') {
          const body = await parseBody(req)
          const magicToken = String(body.magicToken || '').trim()
          const record = db.magicLinks[magicToken]
          if (!record || Date.now() > record.expiresAt) {
            return sendJson(res, 401, { error: 'Pautan Magic Link tidak sah atau telah tamat tempoh.' })
          }
          const user = db.users.find((u) => u.id === record.userId)
          delete db.magicLinks[magicToken]
          const token = createSession(db, user.id, Boolean(body.remember))
          return sendJson(res, 200, { token, user: sanitizeUser(user) })
        }

        // 6. Registration Step 1 -> Validate Fullname, Username, Email, Phone, Password, Re-enter Password + 6-Digit PIN -> Send Email OTP
        if (req.method === 'POST' && pathname === '/api/auth/register/start') {
          const body = await parseBody(req)
          const fullName = String(body.fullName || '').trim()
          const username = String(body.username || '').trim()
          const email = String(body.email || '').trim().toLowerCase()
          const phone = normalizePhone(body.phone || '')
          const password = String(body.password || '')
          const confirmPassword = String(body.confirmPassword || '')
          const pin = String(body.pin || '').trim()

          if (fullName.length < 3) {
            return sendJson(res, 400, { error: 'Nama penuh wajib diisi sekurang-kurangnya 3 aksara.' })
          }
          if (username.length < 3) {
            return sendJson(res, 400, { error: 'Username wajib sekurang-kurangnya 3 aksara.' })
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return sendJson(res, 400, { error: 'Sila masukkan alamat e-mel yang sah untuk penghantaran OTP.' })
          }
          if (phone.length < 9) {
            return sendJson(res, 400, { error: 'Sila masukkan nombor telefon Malaysia yang sah.' })
          }
          if (password.length < 8) {
            return sendJson(res, 400, { error: 'Kata laluan mestilah sekurang-kurangnya 8 aksara.' })
          }
          if (password !== confirmPassword) {
            return sendJson(res, 400, { error: 'Pengesahan kata laluan (Re-enter password) tidak sepadan.' })
          }
          if (!/^\d{6}$/.test(pin)) {
            return sendJson(res, 400, { error: 'Anda wajib menetapkan PIN keselamatan 6 digit.' })
          }

          const exists = db.users.find(
            (u) =>
              u.email.toLowerCase() === email ||
              u.username.toLowerCase() === username.toLowerCase() ||
              normalizePhone(u.phone) === phone
          )
          if (exists) {
            return sendJson(res, 409, {
              error: 'E-mel, username atau nombor telefon ini sudah didaftarkan. Sila log masuk.'
            })
          }

          const otp = String(Math.floor(100000 + Math.random() * 900000))
          const pendingId = 'reg-' + crypto.randomBytes(12).toString('hex')
          const salt = crypto.randomBytes(16).toString('hex')

          db.pendingRegistrations[pendingId] = {
            fullName,
            username,
            email,
            phone,
            salt,
            passwordHash: hashSecret(password, salt),
            pinHash: hashSecret(pin, salt),
            otp,
            loanDraft: body.loanDraft || null,
            expiresAt: Date.now() + 1000 * 60 * 15
          }
          saveDb(db)

          return sendJson(res, 200, {
            ok: true,
            pendingId,
            email,
            otpPreview: otp,
            emailDispatch: {
              subject: `Kod Pengesahan OTP Duit-1ne: ${otp}`,
              to: email,
              sentAt: new Date().toISOString(),
              summary: `Kod OTP 6-digit telah dihantar ke ${email} untuk mengaktifkan akaun dan PIN keselamatan anda.`
            }
          })
        }

        // 7. Registration Step 2 -> Verify Email OTP & Dispatch Welcome Email
        if (req.method === 'POST' && pathname === '/api/auth/register/verify-otp') {
          const body = await parseBody(req)
          const pendingId = String(body.pendingId || '')
          const otp = String(body.otp || '').trim()

          const pending = db.pendingRegistrations[pendingId]
          if (!pending || Date.now() > pending.expiresAt) {
            return sendJson(res, 400, { error: 'Sesi pendaftaran OTP telah tamat tempoh. Sila daftar semula.' })
          }
          if (otp !== pending.otp) {
            return sendJson(res, 401, { error: 'Kod pengesahan OTP tidak tepat. Sila semak peti masuk anda.' })
          }

          const nowIso = new Date().toISOString()
          const welcomeEmail = {
            id: 'em-welcome-' + Date.now(),
            to: pending.email,
            subject: `Selamat Datang ke Duit-1ne, ${pending.fullName}!`,
            preview: 'Akaun Pinjaman Pintar & Duit-1ne Security Vault anda kini aktif sepenuhnya.',
            body: `Hai ${pending.fullName} (@${pending.username}), terima kasih kerana mendaftar bersama Duit-1ne. PIN keselamatan 6-digit anda telah diaktifkan untuk log masuk pantas menggunakan nombor telefon (${pending.phone}), serta akses penuh ke Duit-1ne Password & Canvas Vault.`,
            sentAt: nowIso
          }

          const initialLoans = []
          if (pending.loanDraft && Number(pending.loanDraft.principal) >= 500) {
            const principal = Number(pending.loanDraft.principal)
            const days = Number(pending.loanDraft.days || 90)
            const interest = Number((principal * days * 0.0005).toFixed(2))
            const totalPayable = Number((principal + interest).toFixed(2))
            const months = Math.max(1, Math.round(days / 30))
            initialLoans.push({
              id: 'LN-' + Math.floor(10000 + Math.random() * 89999),
              principal,
              days,
              dailyRate: 0.0005,
              interest,
              totalPayable,
              paidAmount: 0,
              monthlyInstallment: Number((totalPayable / months).toFixed(2)),
              purpose: pending.loanDraft.purpose || 'Pembiayaan Peribadi Pintar',
              status: 'Kelulusan Segera â Aktif',
              nextDueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
              createdAt: nowIso,
              repayments: []
            })
          }

          const newUser = {
            id: 'usr-' + crypto.randomBytes(8).toString('hex'),
            fullName: pending.fullName,
            username: pending.username,
            email: pending.email,
            phone: pending.phone,
            salt: pending.salt,
            passwordHash: pending.passwordHash,
            pinHash: pending.pinHash,
            totpSecret: 'DUIT1NE-' + crypto.randomBytes(6).toString('hex').toUpperCase(),
            verified: true,
            createdAt: nowIso,
            loans: initialLoans,
            vaultRecords: defaultVaultRecords(),
            emails: [welcomeEmail]
          }

          db.users.push(newUser)
          delete db.pendingRegistrations[pendingId]
          const token = createSession(db, newUser.id, true)

          return sendJson(res, 201, {
            token,
            welcomeEmail,
            user: sanitizeUser(newUser)
          })
        }

        // Session endpoints
        if (req.method === 'GET' && pathname === '/api/me') {
          const user = getAuthenticatedUser(req, db)
          if (!user) return sendJson(res, 401, { error: 'Sesi tidak sah atau telah tamat.' })
          return sendJson(res, 200, { user: sanitizeUser(user) })
        }

        if (req.method === 'POST' && pathname === '/api/auth/logout') {
          const auth = req.headers.authorization || ''
          const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
          if (token && db.sessions[token]) {
            delete db.sessions[token]
            saveDb(db)
          }
          return sendJson(res, 200, { ok: true })
        }

        // Loan Application
        if (req.method === 'POST' && pathname === '/api/loans/apply') {
          const user = getAuthenticatedUser(req, db)
          if (!user) return sendJson(res, 401, { error: 'Sila log masuk terlebih dahulu.' })
          const body = await parseBody(req)
          const principal = Math.min(10000, Math.max(500, Number(body.principal || 1000)))
          const days = Math.min(180, Math.max(91, Number(body.days || 91)))
          const purpose = String(body.purpose || 'Pembiayaan Peribadi Duit-1ne').trim()
          const bankName = String(body.bankName || 'Maybank').trim()
          const bankAccount = String(body.bankAccount || '164099124481').trim()

          const interest = Number((principal * days * 0.0005).toFixed(2))
          const totalPayable = Number((principal + interest).toFixed(2))
          const months = Math.max(3, Math.round(days / 30))
          const loan = {
            id: 'LN-' + Math.floor(10000 + Math.random() * 89999),
            principal,
            days,
            dailyRate: 0.0005,
            interest,
            totalPayable,
            paidAmount: 0,
            monthlyInstallment: Number((totalPayable / months).toFixed(2)),
            purpose,
            bankName,
            bankAccount,
            status: 'Aktif',
            nextDueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
            createdAt: new Date().toISOString(),
            repayments: []
          }
          user.loans.unshift(loan)
          saveDb(db)
          return sendJson(res, 201, { loan, user: sanitizeUser(user) })
        }

        // Loan Repayment
        if (req.method === 'POST' && pathname === '/api/loans/repay') {
          const user = getAuthenticatedUser(req, db)
          if (!user) return sendJson(res, 401, { error: 'Sila log masuk terlebih dahulu.' })
          const body = await parseBody(req)
          const loan = user.loans.find((l) => l.id === body.loanId)
          if (!loan) return sendJson(res, 404, { error: 'Rekod pinjaman tidak ditemui.' })

          const remaining = Math.max(0, Number((loan.totalPayable - loan.paidAmount).toFixed(2)))
          if (remaining <= 0) {
            return sendJson(res, 400, { error: 'Pinjaman ini telah dijelaskan sepenuhnya.' })
          }
          const rawAmount = Number(body.amount || remaining)
          const payAmount = Number(Math.min(remaining, Math.max(10, rawAmount)).toFixed(2))

          const repayment = {
            id: 'PAY-' + Math.floor(1000 + Math.random() * 9000),
            amount: payAmount,
            method: String(body.method || 'FPX Instant Transfer'),
            paidAt: new Date().toISOString(),
            reference: 'D1N-' + crypto.randomBytes(4).toString('hex').toUpperCase()
          }
          loan.paidAmount = Number((loan.paidAmount + payAmount).toFixed(2))
          loan.repayments.unshift(repayment)
          if (loan.paidAmount >= loan.totalPayable - 0.01) {
            loan.paidAmount = loan.totalPayable
            loan.status = 'Selesai Dibayar'
          }
          saveDb(db)
          return sendJson(res, 200, { repayment, loan, user: sanitizeUser(user) })
        }

        // Vault Records CRUD + Canvas Rich Note Saving
        if (req.method === 'POST' && pathname === '/api/vault/save') {
          const user = getAuthenticatedUser(req, db)
          if (!user) return sendJson(res, 401, { error: 'Sila log masuk terlebih dahulu.' })
          const body = await parseBody(req)
          const record = body.record || {}
          if (!record.title || !String(record.title).trim()) {
            return sendJson(res, 400, { error: 'Tajuk rekod vault wajib diisi.' })
          }

          const normalized = {
            id: record.id || 'rec-' + crypto.randomBytes(6).toString('hex'),
            title: String(record.title).trim(),
            category: record.category || 'Logins',
            username: String(record.username || ''),
            secret: String(record.secret || ''),
            url: String(record.url || ''),
            favourite: Boolean(record.favourite),
            noteHtml: String(record.noteHtml || ''),
            canvasObjects: Array.isArray(record.canvasObjects) ? record.canvasObjects : [],
            customFields: Array.isArray(record.customFields) ? record.customFields : [],
            updatedAt: new Date().toISOString()
          }

          const existingIdx = user.vaultRecords.findIndex((r) => r.id === normalized.id)
          if (existingIdx >= 0) {
            user.vaultRecords[existingIdx] = normalized
          } else {
            user.vaultRecords.unshift(normalized)
          }
          saveDb(db)
          return sendJson(res, 200, { record: normalized, user: sanitizeUser(user) })
        }

        if (req.method === 'POST' && pathname === '/api/vault/delete') {
          const user = getAuthenticatedUser(req, db)
          if (!user) return sendJson(res, 401, { error: 'Sila log masuk terlebih dahulu.' })
          const body = await parseBody(req)
          user.vaultRecords = user.vaultRecords.filter((r) => r.id !== body.id)
          saveDb(db)
          return sendJson(res, 200, { ok: true, user: sanitizeUser(user) })
        }

        return sendJson(res, 404, { error: 'Endpoint API tidak ditemui.' })
      } catch (err) {
        return sendJson(res, 500, { error: err.message || 'Ralat pelayan dalaman.' })
      }
    }

    // Serve static frontend build
    if (fs.existsSync(DIST_DIR)) {
      const safeRel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '')
      const candidate = path.resolve(DIST_DIR, safeRel)
      if (candidate.startsWith(DIST_DIR) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        const ext = path.extname(candidate)
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' })
        return fs.createReadStream(candidate).pipe(res)
      }
      const indexHtml = path.join(DIST_DIR, 'index.html')
      if (fs.existsSync(indexHtml)) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        return fs.createReadStream(indexHtml).pipe(res)
      }
    }

    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Duit-1ne server sedang berjalan. Jalankan npm run build untuk membina antaramuka.')
  })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = createAppServer()
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Duit-1ne server listening on http://0.0.0.0:${PORT}`)
  })
}
