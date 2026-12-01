<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ShieldCheck, BookOpen, Lock, QrCode } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const pages = {
  'tentang-kami': {
    badge: 'PROFIL KORPORAT & LESEN SAH',
    title: 'Tentang Duit-1ne Pintar Kewangan Sdn. Bhd.',
    lead: 'Platform pembiayaan mikro digital berlesen & Security Vault generasi baharu di Malaysia.',
    sections: [
      {
        h: 'Misi Kewangan Telus & Selamat',
        p: 'Duit-1ne dibangunkan bagi membantu rakyat Malaysia mendapatkan pembiayaan peribadi pintar secara bertanggungjawab tanpa caj tersembunyi, sambil menyediakan ruang Security Vault gred perusahaan bagi melindungi maklumat akaun bank pelanggan.'
      },
      {
        h: 'Maklumat Pendaftaran & Lesen KPKT',
        p: 'Berdaftar di bawah nama Duit-1ne Pintar Kewangan Sdn. Bhd. (202401038819 / 1584666-W) dengan Nombor Lesen WL8819/14/01-8/310926 yang berkuat kuasa sehingga 31 Disember 2027.'
      },
      {
        h: 'Ibu Pejabat Operasi',
        p: 'Menara Duit-1ne, Aras 18, Tower B, Vertical Business Suite, Avenue 3, Bangsar South, No. 8 Jalan Kerinchi, 59200 Kuala Lumpur.'
      }
    ]
  },
  'polisi-privasi': {
    badge: 'PEMATUHAN PDPA 2010',
    title: 'Polisi Privasi & Perlindungan Data Peribadi',
    lead: 'Semua rekod pemohon, PIN keselamatan 6-digit dan item Security Vault dilindungi dengan penyulitan berlapis.',
    sections: [
      {
        h: 'Pengumpulan Data Minimum',
        p: 'Kami hanya mengumpul maklumat yang diperlukan untuk penilaian kredit pintar, pengesahan e-KYC, penghantaran OTP E-mel dan pemprosesan pembayaran balik pinjaman.'
      },
      {
        h: 'Perlindungan PIN 6-Digit & Vault',
        p: 'PIN keselamatan 6-digit dan kata laluan anda disimpan menggunakan fungsi cincangan kriptografi bergaram (salted scrypt) dan tidak pernah didedahkan dalam bentuk teks biasa.'
      }
    ]
  },
  blog: {
    badge: 'LITERASI KEWANGAN & KESELAMATAN SIBER',
    title: 'Blog Rasmi Duit-1ne',
    lead: 'Panduan mengurus aliran tunai, jadual pembayaran balik 91–180 hari dan keselamatan kata laluan perbankan.',
    sections: [
      {
        h: '1. Cara Merancang Pinjaman Mikro Tanpa Beban Bulanan',
        p: 'Pastikan ansuran bulanan anda tidak melebihi 25% daripada pendapatan bersih bulanan. Gunakan Kalkulator Pinjaman Pintar Duit-1ne untuk menyemak jumlah bayaran balik tepat sebelum memohon.'
      },
      {
        h: '2. Mengapa Anda Perlu Menggunakan PIN 6-Digit & Password Vault Berasingan',
        p: 'Elakkan mengulang kata laluan yang sama pada e-mel dan perbankan internet. Simpan nota kewangan serta kata laluan unik di dalam Duit-1ne Security Vault.'
      }
    ]
  },
  'keselamatan-qr': {
    badge: 'AMARAN KESELAMATAN TRANSAKSI',
    title: 'Notis Penting Pembayaran Kod QR Sekali Guna',
    lead: 'Jangan simpan atau mengulang imbas tangkapan skrin Kod QR lama.',
    sections: [
      {
        h: 'Kod QR Dinamik Sekali Guna',
        p: 'Setiap kod QR pembayaran balik yang dijana di Papan Pemuka Duit-1ne mempunyai token rujukan unik dan masa tamat automatik. Sentiasa jana kod QR baharu pada skrin semasa membuat bayaran.'
      }
    ]
  }
}

const current = computed(() => {
  return pages[route.params.slug] || pages['tentang-kami']
})
</script>

<template>
  <main class="info-page container">
    <div class="info-box glass-card">
      <button type="button" class="btn btn-outline btn-sm back-btn" @click="router.push('/')">
        <ArrowLeft :size="15" />
        <span>Kembali ke Halaman Utama</span>
      </button>

      <div class="info-pill-row">
        <span class="neon-pill">
          <ShieldCheck v-if="route.params.slug === 'tentang-kami'" :size="13" />
          <Lock v-else-if="route.params.slug === 'polisi-privasi'" :size="13" />
          <QrCode v-else-if="route.params.slug === 'keselamatan-qr'" :size="13" />
          <BookOpen v-else :size="13" />
          <span>{{ current.badge }}</span>
        </span>
      </div>

      <h1>{{ current.title }}</h1>
      <p class="lead">{{ current.lead }}</p>

      <div class="info-sections">
        <article v-for="(sec, i) in current.sections" :key="i" class="sec-card">
          <h2>{{ sec.h }}</h2>
          <p>{{ sec.p }}</p>
        </article>
      </div>

      <div class="quick-nav-pills">
        <RouterLink to="/info/tentang-kami" class="btn btn-outline btn-sm">Tentang Kami</RouterLink>
        <RouterLink to="/info/polisi-privasi" class="btn btn-outline btn-sm">Polisi Privasi</RouterLink>
        <RouterLink to="/info/blog" class="btn btn-outline btn-sm">Blog Kewangan</RouterLink>
        <RouterLink to="/info/keselamatan-qr" class="btn btn-outline btn-sm">Notis Kod QR</RouterLink>
      </div>
    </div>
  </main>
</template>

<style scoped>
.info-page {
  position: relative;
  z-index: 2;
  padding: 42px 20px 64px;
}

.info-box {
  max-width: 860px;
  margin: 0 auto;
  padding: 36px;
}

.back-btn {
  margin-bottom: 20px;
}

.info-box h1 {
  margin: 14px 0 8px;
  font-size: clamp(25px, 3.4vw, 36px);
}

.lead {
  margin: 0 0 26px;
  color: var(--muted);
  font-size: 15.5px;
}

.info-sections {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 26px;
}

.sec-card {
  padding: 20px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid var(--border);
}

.sec-card h2 {
  margin: 0 0 8px;
  font-size: 17.5px;
  color: var(--neon);
}

.sec-card p {
  margin: 0;
  color: #e4e4e7;
  font-size: 14.5px;
}

.quick-nav-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
}
</style>
