<script setup>
import BrandLogo from './BrandLogo.vue'
import { useRouter } from 'vue-router'

const router = useRouter()

function goHash(hash) {
  router.push({ path: '/', hash })
}
</script>

<template>
  <footer class="site-footer">
    <div class="footer-glow-line" aria-hidden="true"></div>

    <div class="container footer-grid">
      <div class="footer-company">
        <BrandLogo />
        <p class="company-legal-name">
          <strong>Duit-1ne Pintar Kewangan Sdn. Bhd.</strong>
          <span class="mono">(No. Pendaftaran: 202401038819 / 1584666-W)</span>
        </p>

        <ul class="license-list">
          <li>
            <span class="dot"></span>
            <span>Nombor Lesen KPKT: <strong class="mono">WL8819/14/01-8/310926</strong></span>
          </li>
          <li>
            <span class="dot"></span>
            <span>Tempoh Sah Lesen: <strong>01/01/2026 – 31/12/2027</strong></span>
          </li>
          <li>
            <span class="dot"></span>
            <span>Tempoh Pinjaman: <strong>91 – 180 hari</strong> • APR Maksimum: <strong>18.00% setahun</strong></span>
          </li>
        </ul>

        <div class="office-address">
          <div class="addr-title">Alamat Ibu Pejabat Berdaftar</div>
          <p>
            Menara Duit-1ne, Aras 18, Tower B, Vertical Business Suite, Avenue 3, Bangsar South,
            No. 8 Jalan Kerinchi, 59200 Kuala Lumpur, Wilayah Persekutuan Kuala Lumpur, Malaysia.
          </p>
        </div>
      </div>

      <div class="footer-col">
        <h4>Perkhidmatan Utama</h4>
        <ul>
          <li><a href="/#calculator" @click.prevent="goHash('#calculator')">Kalkulator Pinjaman Pintar</a></li>
          <li><RouterLink to="/dashboard">Permohonan Pinjaman Baharu</RouterLink></li>
          <li><RouterLink to="/dashboard">Pembayaran Balik Ansuran</RouterLink></li>
          <li><RouterLink to="/vault">Duit-1ne Password &amp; Note Vault</RouterLink></li>
          <li><RouterLink to="/login">Log Masuk (Telefon &amp; PIN 6-Digit)</RouterLink></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Syarikat &amp; Pematuhan</h4>
        <ul>
          <li><a href="/#terms" @click.prevent="goHash('#terms')">Terma &amp; Syarat Pembiayaan</a></li>
          <li><RouterLink to="/info/tentang-kami">Tentang Kami</RouterLink></li>
          <li><RouterLink to="/info/polisi-privasi">Polisi Privasi &amp; PDPA</RouterLink></li>
          <li><RouterLink to="/info/blog">Blog &amp; Literasi Kewangan</RouterLink></li>
          <li><RouterLink to="/info/keselamatan-qr">Notis Keselamatan Kod QR</RouterLink></li>
        </ul>
      </div>

      <div class="footer-col example-col">
        <h4>Contoh Pengiraan Telus</h4>
        <div class="calc-sample-card">
          <p>
            Pelanggan memohon pinjaman sebanyak <strong>RM 2,000</strong> untuk tempoh
            <strong>90 hari (3 bulan)</strong>.
          </p>
          <div class="sample-math mono">
            <div>Faedah: RM 2,000 × 90 × 0.05% = <span>RM 90.00</span></div>
            <div>Jumlah Bayaran: RM 2,000 + RM 90 = <span>RM 2,090.00</span></div>
            <div>Ansuran Bulanan: <span>RM 696.67 / bulan</span></div>
          </div>
          <div class="qr-warning">
            <span class="live-indicator"></span>
            <span>Kod QR pembayaran balik adalah unik sekali guna sahaja. Jangan simpan tangkapan skrin QR lama.</span>
          </div>
        </div>
      </div>
    </div>

    <div class="container footer-bottom">
      <div class="copyright">
        © 2026 Duit-1ne Pintar Kewangan Sdn. Bhd. Hak cipta terpelihara.
      </div>
      <div class="footer-status">
        <span class="status-led"></span>
        <span class="mono">SEMUA SISTEM PINJAMAN &amp; ENKRIPSI VAULT AKTIF</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  position: relative;
  z-index: 5;
  margin-top: 84px;
  background: rgba(6, 7, 10, 0.92);
  border-top: 1px solid var(--border);
  padding: 58px 0 32px;
  overflow: hidden;
}

.footer-glow-line {
  position: absolute;
  top: 0;
  left: -30%;
  width: 60%;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--neon), var(--cyan), transparent);
  animation: sweepLine 7s linear infinite;
}

@keyframes sweepLine {
  0% {
    left: -60%;
  }
  100% {
    left: 100%;
  }
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.5fr 0.9fr 0.9fr 1.25fr;
  gap: 32px;
}

.company-legal-name {
  margin: 14px 0 12px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 14px;
}

.company-legal-name span {
  font-size: 12px;
  color: var(--muted);
}

.license-list {
  list-style: none;
  padding: 0;
  margin: 0 0 16px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 13px;
  color: #d4d4d8;
}

.license-list li {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--neon);
  box-shadow: 0 0 8px var(--neon);
  flex-shrink: 0;
}

.office-address {
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border);
}

.addr-title {
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--neon);
  margin-bottom: 4px;
}

.office-address p {
  margin: 0;
  font-size: 12.5px;
  color: var(--muted);
  line-height: 1.55;
}

.footer-col h4 {
  margin: 0 0 14px;
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #fafafa;
}

.footer-col ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.footer-col a {
  font-size: 13.5px;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: color 0.18s ease, transform 0.18s ease;
}

.footer-col a:hover {
  color: var(--neon);
  transform: translateX(4px);
}

.calc-sample-card {
  padding: 15px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-strong);
  font-size: 12.8px;
  color: #d4d4d8;
}

.calc-sample-card p {
  margin: 0 0 10px;
}

.sample-math {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 10px;
  border-radius: 9px;
  background: rgba(0, 0, 0, 0.45);
  border: 1px solid rgba(0, 229, 153, 0.2);
  font-size: 11.5px;
}

.sample-math span {
  color: var(--neon);
  font-weight: 700;
}

.qr-warning {
  margin-top: 10px;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 11.8px;
  color: var(--muted);
}

.live-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--warn);
  margin-top: 4px;
  flex-shrink: 0;
  animation: blinkWarn 1.8s infinite;
}

@keyframes blinkWarn {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

.footer-bottom {
  margin-top: 38px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  font-size: 12.5px;
  color: var(--muted);
}

.footer-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: #d4d4d8;
}

.status-led {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--neon);
  box-shadow: 0 0 10px var(--neon);
}

@media (max-width: 1024px) {
  .footer-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 640px) {
  .footer-grid {
    grid-template-columns: 1fr;
  }
}
</style>

