import test from 'node:test'
import assert from 'node:assert/strict'
import { createAppServer } from '../server/index.mjs'

test('Duit-1ne API: Phone+PIN login, Register+OTP+Welcome Email, Loan & Vault Rich Canvas Note', async () => {
  const server = createAppServer()
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  const base = `http://127.0.0.1:${port}`

  try {
    // 1. Health check
    const healthRes = await fetch(`${base}/api/health`)
    assert.equal(healthRes.status, 200)

    // 2. Returning user Phone + 6-Digit PIN must fail if mandatory checkbox not ticked
    const failLogin = await fetch(`${base}/api/auth/login-phone-pin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '0123456789', pin: '123456', agreed: false })
    })
    assert.equal(failLogin.status, 400)

    // 3. Returning user Phone + 6-Digit PIN succeeds when checkbox ticked
    const okLogin = await fetch(`${base}/api/auth/login-phone-pin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '0123456789', pin: '123456', agreed: true, remember: true })
    })
    assert.equal(okLogin.status, 200)
    const loginData = await okLogin.json()
    assert.ok(loginData.token)

    // 4. Register new user with mandatory 6-digit PIN -> verify OTP -> receive Welcome Email
    const uniqueSuffix = Date.now().toString().slice(-5)
    const regStart = await fetch(`${base}/api/auth/register/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Nur Aina Test',
        username: `aina_${uniqueSuffix}`,
        email: `aina_${uniqueSuffix}@duit-1ne.my`,
        phone: `01988${uniqueSuffix}`,
        password: 'StrongPassword123',
        confirmPassword: 'StrongPassword123',
        pin: '654321',
        loanDraft: { principal: 1500, days: 91 }
      })
    })
    assert.equal(regStart.status, 200)
    const regStartData = await regStart.json()
    assert.ok(regStartData.otpPreview)

    const regVerify = await fetch(`${base}/api/auth/register/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pendingId: regStartData.pendingId,
        otp: regStartData.otpPreview
      })
    })
    assert.equal(regVerify.status, 201)
    const regVerifyData = await regVerify.json()
    assert.ok(regVerifyData.welcomeEmail.subject.includes('Selamat Datang'))

    // 5. Save Vault item with Rich Note + Artist Canvas Objects
    const vaultSave = await fetch(`${base}/api/vault/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${regVerifyData.token}`
      },
      body: JSON.stringify({
        record: {
          title: 'CIMB Clicks Utama',
          category: 'Logins',
          username: 'aina.cimb',
          secret: 'Cimb#2026!',
          noteHtml: '<p><strong>Akaun Gaji</strong></p>',
          canvasObjects: [{ id: 'c1', type: 'sticker', text: 'VERIFIED VAULT', color: '#00E599', x: 20, y: 20 }]
        }
      })
    })
    assert.equal(vaultSave.status, 200)
  } finally {
    server.close()
  }
})
