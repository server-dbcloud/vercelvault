<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import BrandLogo from './BrandLogo.vue'
import { state, copy, setLanguage, clearAuthSession, apiFetch, showToast } from '../store.js'
import { Globe, Menu, X, Shield, LogIn, LayoutDashboard, LogOut, Calculator, FileText, Sparkles } from 'lucide-vue-next'

const router = useRouter()
const langOpen = ref(false)
const t = computed(() => copy[state.lang] || copy.ms)

function chooseLang(code) {
  setLanguage(code)
  langOpen.value = false
}

function goSection(hash) {
  state.sidebarOpen = false
  router.push({ path: '/', hash })
}

function goRoute(path) {
  state.sidebarOpen = false
  router.push(path)
}

async function handleLogout() {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' })
  } catch {
    // ignore
  }
  clearAuthSession()
  state.sidebarOpen = false
  showToast('Anda telah berjaya log keluar daripada Duit-1ne.')
  router.push('/')
}
</script>

<template>
  <header class="navbar-wrap">
    <div class="container navbar-inner">
      <div class="nav-left">
        <button
          type="button"
          class="hamburger-btn"
          aria-label="Buka menu navigasi sampingan"
          @click="state.sidebarOpen = true"
        >
          <Menu :size="20" />
        </button>

        <RouterLink to="/" class="logo-link">
          <BrandLogo />
        </RouterLink>
      </div>

      <nav class="desktop-links" aria-label="Navigasi Utama">
        <RouterLink to="/">{{ t.navHome }}</RouterLink>
        <a href="/#calculator" @click.prevent="goSection('#calculator')">{{ t.navCalc }}</a>
        <a href="/#how-it-works" @click.prevent="goSection('#how-it-works')">{{ t.navHow }}</a>
        <RouterLink to="/vault" class="vault-nav-pill">
          <Shield :size="14" />
          <span>{{ t.navVault }}</span>
        </RouterLink>
        <a href="/#faq" @click.prevent="goSection('#faq')">{{ t.navFaq }}</a>
      </nav>

      <div class="nav-actions">
        <!-- Language Dropdown -->
        <div class="lang-dropdown">
          <button
            type="button"
            class="lang-trigger"
            aria-label="Tukar bahasa paparan"
            @click="langOpen = !langOpen"
          >
            <Globe :size="15" />
            <span>{{ state.lang === 'ms' ? 'BM' : 'EN' }}</span>
          </button>
          <div v-if="langOpen" class="lang-menu">
            <button type="button" :class="{ active: state.lang === 'ms' }" @click="chooseLang('ms')">
              🇲🇾 Bahasa Melayu (BM)
            </button>
            <button type="button" :class="{ active: state.lang === 'en' }" @click="chooseLang('en')">
              🇬🇧 English (EN)
            </button>
          </div>
        </div>

        <template v-if="state.user">
          <RouterLink to="/dashboard" class="btn btn-outline btn-sm">
            <LayoutDashboard :size="15" />
            <span>{{ t.navDashboard }}</span>
          </RouterLink>
          <button type="button" class="btn btn-ghost btn-sm" @click="handleLogout">
            <LogOut :size="15" />
            <span class="hide-xs">Keluar</span>
          </button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="btn btn-neon btn-sm">
            <LogIn :size="15" />
            <span>{{ t.navLogin }}</span>
          </RouterLink>
        </template>
      </div>
    </div>

    <!-- Hamburger Sidebar Drawer -->
    <transition name="drawer-fade">
      <div v-if="state.sidebarOpen" class="sidebar-backdrop" @click.self="state.sidebarOpen = false">
        <aside class="sidebar-drawer" aria-label="Menu Sampingan Duit-1ne">
          <div class="drawer-head">
            <BrandLogo compact />
            <button
              type="button"
              class="drawer-close"
              aria-label="Tutup menu sampingan"
              @click="state.sidebarOpen = false"
            >
              <X :size="20" />
            </button>
          </div>

          <div class="drawer-badge">
            <Sparkles :size="14" />
            <span>Platform Pinjaman &amp; Security Vault</span>
          </div>

          <div class="drawer-nav">
            <button type="button" @click="goRoute('/')">
              <span>Halaman Utama Duit-1ne</span>
            </button>
            <button type="button" @click="goSection('#calculator')">
              <Calculator :size="16" />
              <span>Kalkulator Pinjaman Pintar</span>
            </button>
            <button type="button" @click="goRoute('/dashboard')">
              <LayoutDashboard :size="16" />
              <span>Mohon &amp; Bayar Balik Pinjaman</span>
            </button>
            <button type="button" @click="goRoute('/vault')">
              <Shield :size="16" />
              <span>Duit-1ne Password &amp; Note Vault</span>
            </button>
            <button type="button" @click="goSection('#terms')">
              <FileText :size="16" />
              <span>Terma &amp; Syarat Pembiayaan</span>
            </button>
            <button type="button" @click="goRoute('/info/tentang-kami')">
              <span>Tentang Kami &amp; Lesen</span>
            </button>
            <button type="button" @click="goRoute('/info/polisi-privasi')">
              <span>Polisi Privasi (PDPA)</span>
            </button>
            <button type="button" @click="goRoute('/info/blog')">
              <span>Blog Kewangan Pintar</span>
            </button>
          </div>

          <div class="drawer-footer">
            <template v-if="state.user">
              <div class="signed-box">
                <div class="signed-name">{{ state.user.fullName }}</div>
                <div class="signed-meta mono">{{ state.user.phone }} • {{ state.user.email }}</div>
              </div>
              <button type="button" class="btn btn-outline" style="width: 100%" @click="handleLogout">
                Log Keluar Akaun
              </button>
            </template>
            <template v-else>
              <button type="button" class="btn btn-neon" style="width: 100%" @click="goRoute('/login')">
                Log Masuk (Telefon + PIN 6-Digit)
              </button>
              <button type="button" class="btn btn-outline" style="width: 100%; margin-top: 8px" @click="goRoute('/register')">
                Daftar Akaun Baharu
              </button>
            </template>
          </div>
        </aside>
      </div>
    </transition>
  </header>
</template>

<style scoped>
.navbar-wrap {
  position: sticky;
  top: 0;
  z-index: 80;
  background: rgba(5, 5, 7, 0.8);
  backdrop-filter: blur(18px);
  border-bottom: 1px solid var(--border);
}

.navbar-inner {
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hamburger-btn {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-strong);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text);
  transition: border-color 0.2s ease, background 0.2s ease;
}

.hamburger-btn:hover {
  border-color: var(--neon);
  background: rgba(0, 229, 153, 0.1);
}

.desktop-links {
  display: flex;
  align-items: center;
  gap: 22px;
  font-size: 14px;
  font-weight: 500;
  color: var(--muted);
}

.desktop-links a:hover,
.desktop-links a.router-link-exact-active {
  color: var(--text);
}

.vault-nav-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid rgba(0, 229, 153, 0.35);
  background: rgba(0, 229, 153, 0.08);
  color: var(--neon) !important;
  font-size: 13px;
  font-weight: 600;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.lang-dropdown {
  position: relative;
}

.lang-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 11px;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  background: rgba(255, 255, 255, 0.03);
  font-size: 12.5px;
  font-weight: 600;
}

.lang-trigger:hover {
  border-color: var(--neon);
}

.lang-menu {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  min-width: 185px;
  background: #0d1016;
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  padding: 6px;
  box-shadow: 0 16px 38px rgba(0, 0, 0, 0.65);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lang-menu button {
  text-align: left;
  padding: 9px 11px;
  border-radius: 8px;
  border: none;
  background: transparent;
  font-size: 13px;
  color: var(--muted);
}

.lang-menu button:hover,
.lang-menu button.active {
  background: rgba(0, 229, 153, 0.12);
  color: var(--text);
}

/* Sidebar Drawer */
.sidebar-backdrop {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(6px);
}

.sidebar-drawer {
  width: min(340px, 88vw);
  height: 100vh;
  background: #090b10;
  border-right: 1px solid var(--border-strong);
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow-y: auto;
}

.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.drawer-close {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.04);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.drawer-badge {
  margin: 16px 0 12px;
  padding: 8px 12px;
  border-radius: 10px;
  background: rgba(0, 229, 153, 0.09);
  border: 1px solid rgba(0, 229, 153, 0.3);
  color: var(--neon);
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.drawer-nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.drawer-nav button {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  text-align: left;
  padding: 11px 12px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: rgba(255, 255, 255, 0.02);
  font-size: 14px;
  font-weight: 500;
  color: #e4e4e7;
}

.drawer-nav button:hover {
  border-color: rgba(0, 229, 153, 0.35);
  background: rgba(0, 229, 153, 0.08);
  color: #ffffff;
}

.drawer-footer {
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.signed-box {
  margin-bottom: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
}

.signed-name {
  font-weight: 700;
  font-size: 14px;
}

.signed-meta {
  font-size: 11.5px;
  color: var(--muted);
  margin-top: 2px;
}

.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 0.2s ease;
}

.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}

@media (max-width: 960px) {
  .desktop-links {
    display: none;
  }
}

@media (max-width: 520px) {
  .hide-xs {
    display: none;
  }
}
</style>
