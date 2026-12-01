<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import RichCanvasNoteModal from '../components/RichCanvasNoteModal.vue'
import { state, apiFetch, showToast } from '../store.js'
import {
  Shield,
  Plus,
  Search,
  Eye,
  EyeOff,
  Copy,
  Edit3,
  Trash2,
  Star,
  KeyRound,
  RefreshCw,
  FileText
} from 'lucide-vue-next'

const router = useRouter()

const categories = ['All', 'Logins', 'Payment Cards', 'Secure Notes', 'Identities']
const selectedCategory = ref('All')
const searchQuery = ref('')
const revealedSecrets = ref({})

// Local demo fallback when visitor inspects Vault before logging in
const guestDemoRecords = ref([
  {
    id: 'guest-rec-1',
    title: 'Maybank2u — Akaun Pembayaran Balik Duit-1ne',
    category: 'Logins',
    username: 'pelanggan.duit1ne',
    secret: 'M2u#NeonVault!2026',
    url: 'https://www.maybank2u.com.my',
    favourite: true,
    noteHtml:
      '<p><strong>Nota Penting:</strong> Klik butang <em>Edit field</em> di sebelah Note untuk menambah Text, Sticker, Shape &amp; Emoji seperti aplikasi pelukis!</p>',
    canvasObjects: [
      { id: 'g1', type: 'sticker', text: 'VERIFIED VAULT', color: '#00E599', x: 24, y: 24 },
      { id: 'g2', type: 'shape', shape: 'pill', label: 'Auto-Debit 28hb', color: '#FAFAFA', x: 205, y: 20 },
      { id: 'g3', type: 'emoji', emoji: '🛡️', size: 28, x: 375, y: 20 }
    ],
    customFields: [{ id: 'gcf1', label: 'PIN Kecemasan', value: '884920', hidden: true }]
  },
  {
    id: 'guest-rec-2',
    title: 'Nota Jadual Pinjaman & Dokumen Gaji',
    category: 'Secure Notes',
    username: 'Kontrak #D1N-90DAYS',
    secret: 'APR 18.00% Maks | Tiada Caj Tersembunyi',
    url: '',
    favourite: false,
    noteHtml: '<p>Rekod peribadi penyata bank 3 bulan dan slip pengesahan majikan.</p>',
    canvasObjects: [
      { id: 'g4', type: 'text', text: 'Lulus Segera RM 2,000', x: 26, y: 26, color: '#FAFAFA' },
      { id: 'g5', type: 'emoji', emoji: '⚡', size: 28, x: 235, y: 22 }
    ],
    customFields: []
  }
])

const allRecords = computed(() => {
  return state.user ? state.user.vaultRecords || [] : guestDemoRecords.value
})

const filteredRecords = computed(() => {
  return allRecords.value.filter((rec) => {
    const catMatch = selectedCategory.value === 'All' || rec.category === selectedCategory.value
    const q = searchQuery.value.trim().toLowerCase()
    const textMatch =
      !q ||
      rec.title.toLowerCase().includes(q) ||
      (rec.username || '').toLowerCase().includes(q) ||
      (rec.category || '').toLowerCase().includes(q)
    return catMatch && textMatch
  })
})

const selectedRecordId = ref('')
const activeRecord = computed(() => {
  const found = filteredRecords.value.find((r) => r.id === selectedRecordId.value)
  return found || filteredRecords.value[0] || null
})

// Create / Edit Record Form State
const showFormModal = ref(false)
const draftRecord = ref(createBlankRecord())

// Rich Text + Artist Canvas Modal State (triggered from "Edit field" next to Note!)
const noteEditorOpen = ref(false)
const noteEditorTarget = ref(null) // 'active' or 'draft'

// Password Generator
const pwdLength = ref(18)
const generatedPassword = ref('D1n!99#kLp2@Vx8QmZ')

function createBlankRecord() {
  return {
    id: '',
    title: '',
    category: 'Logins',
    username: '',
    secret: '',
    url: '',
    favourite: false,
    noteHtml: '<p>Catatan keselamatan baharu...</p>',
    canvasObjects: [
      { id: 'init-stk', type: 'sticker', text: 'VERIFIED VAULT', color: '#00E599', x: 22, y: 22 }
    ],
    customFields: []
  }
}

function generateStrongPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*'
  const bytes = new Uint32Array(pwdLength.value)
  window.crypto.getRandomValues(bytes)
  let out = ''
  for (let i = 0; i < pwdLength.value; i++) {
    out += chars[bytes[i] % chars.length]
  }
  generatedPassword.value = out
}

async function copyValue(val, label = 'Maklumat') {
  try {
    await navigator.clipboard.writeText(String(val || ''))
    showToast(`${label} telah disalin ke papan keratan!`)
  } catch {
    showToast('Tidak dapat menyalin secara automatik.', 'error')
  }
}

function toggleSecret(id) {
  revealedSecrets.value[id] = !revealedSecrets.value[id]
}

function openCreateModal() {
  draftRecord.value = createBlankRecord()
  showFormModal.value = true
}

function openEditModal(rec) {
  draftRecord.value = JSON.parse(JSON.stringify(rec))
  showFormModal.value = true
}

function addCustomField() {
  draftRecord.value.customFields.push({
    id: 'cf-' + Date.now(),
    label: 'Medan Tambahan',
    value: '',
    hidden: false
  })
}

// Open Artist Rich Note Editor from "Edit field" button on Note section!
function openNoteEditorForActive() {
  if (!activeRecord.value) return
  noteEditorTarget.value = 'active'
  noteEditorOpen.value = true
}

function openNoteEditorForDraft() {
  noteEditorTarget.value = 'draft'
  noteEditorOpen.value = true
}

async function handleSaveRichNote(payload) {
  if (noteEditorTarget.value === 'draft') {
    draftRecord.value.noteHtml = payload.noteHtml
    draftRecord.value.canvasObjects = payload.canvasObjects
    noteEditorOpen.value = false
    showToast('Nota & Kanvas dikemas kini dalam borang!')
    return
  }

  if (!activeRecord.value) return
  const updated = {
    ...JSON.parse(JSON.stringify(activeRecord.value)),
    noteHtml: payload.noteHtml,
    canvasObjects: payload.canvasObjects
  }

  await persistVaultRecord(updated)
  noteEditorOpen.value = false
}

async function persistVaultRecord(recordToSave) {
  if (!state.user) {
    const idx = guestDemoRecords.value.findIndex((r) => r.id === recordToSave.id)
    if (idx >= 0) {
      guestDemoRecords.value[idx] = recordToSave
    } else {
      recordToSave.id = 'guest-' + Date.now()
      guestDemoRecords.value.unshift(recordToSave)
    }
    selectedRecordId.value = recordToSave.id
    showToast('Disimpan dalam mod pratonton! Log masuk untuk simpanan kekal ke akaun.')
    return
  }

  try {
    const res = await apiFetch('/api/vault/save', {
      method: 'POST',
      body: JSON.stringify({ record: recordToSave })
    })
    state.user = res.user
    selectedRecordId.value = res.record.id
    showToast(`Rekod "${res.record.title}" berjaya disimpan ke Security Vault!`)
  } catch (err) {
    showToast(err.message, 'error')
  }
}

async function submitRecordForm() {
  await persistVaultRecord(draftRecord.value)
  showFormModal.value = false
}

async function deleteRecord(rec) {
  if (!state.user) {
    guestDemoRecords.value = guestDemoRecords.value.filter((r) => r.id !== rec.id)
    showToast('Rekod pratonton dipadam.')
    return
  }
  try {
    const res = await apiFetch('/api/vault/delete', {
      method: 'POST',
      body: JSON.stringify({ id: rec.id })
    })
    state.user = res.user
    showToast('Rekod vault telah dipadam.')
  } catch (err) {
    showToast(err.message, 'error')
  }
}
</script>

<template>
  <main class="vault-page container">
    <!-- Top Vault Banner -->
    <div class="vault-top glass-card">
      <div>
        <span class="neon-pill">
          <Shield :size="13" />
          <span>KEEPER / BITWARDEN-STYLE PASSWORD &amp; CANVAS VAULT</span>
        </span>
        <h1>Duit-1ne Security Vault</h1>
        <p>
          Simpan kata laluan bank, kad pembayaran dan nota sulit anda. Setiap bahagian <strong>Note</strong> dilengkapi
          butang <strong>Edit field</strong> dengan <em>Rich Text &amp; Artist Canvas</em> (Add Text, Add Sticker, Add
          Shape &amp; Add Emoji).
        </p>
      </div>

      <div class="vault-top-actions">
        <button v-if="!state.user" type="button" class="btn btn-outline" @click="router.push('/login?redirect=/vault')">
          Log Masuk Simpan Kekal
        </button>
        <button type="button" class="btn btn-neon" @click="openCreateModal">
          <Plus :size="17" />
          <span>Tambah Item Vault</span>
        </button>
      </div>
    </div>

    <div class="vault-workspace">
      <!-- Sidebar Categories + Password Generator -->
      <aside class="vault-sidebar glass-card">
        <div class="search-wrap">
          <Search :size="15" class="s-ic" />
          <input
            v-model="searchQuery"
            type="search"
            class="input-box search-inp"
            placeholder="Cari akaun, kad atau nota..."
          />
        </div>

        <div class="cat-list">
          <button
            v-for="cat in categories"
            :key="cat"
            type="button"
            class="cat-btn"
            :class="{ active: selectedCategory === cat }"
            @click="selectedCategory = cat"
          >
            <span>{{ cat }}</span>
            <span class="mono count-pill">
              {{
                cat === 'All'
                  ? allRecords.length
                  : allRecords.filter((r) => r.category === cat).length
              }}
            </span>
          </button>
        </div>

        <!-- Built-in Password Generator -->
        <div class="pwd-gen-box">
          <div class="gen-head">
            <KeyRound :size="15" class="neon-ic" />
            <span>Penjana Kata Laluan Kriptografi</span>
          </div>
          <div class="gen-output mono">{{ generatedPassword }}</div>
          <div class="gen-controls">
            <input v-model.number="pwdLength" type="range" min="12" max="32" @input="generateStrongPassword" />
            <span class="mono">{{ pwdLength }}</span>
          </div>
          <div class="gen-btns">
            <button type="button" class="btn btn-outline btn-sm" @click="generateStrongPassword">
              <RefreshCw :size="13" />
              <span>Jana</span>
            </button>
            <button type="button" class="btn btn-neon btn-sm" @click="copyValue(generatedPassword, 'Kata laluan')">
              <Copy :size="13" />
              <span>Salin</span>
            </button>
          </div>
        </div>
      </aside>

      <!-- Middle Record List -->
      <section class="vault-list glass-card">
        <div class="list-header mono">REKOD DISIMPAN ({{ filteredRecords.length }})</div>
        <div v-if="filteredRecords.length === 0" class="empty-vault">
          Tiada item sepadan ditemui dalam kategori ini.
        </div>

        <button
          v-for="rec in filteredRecords"
          :key="rec.id"
          type="button"
          class="record-item"
          :class="{ active: activeRecord && activeRecord.id === rec.id }"
          @click="selectedRecordId = rec.id"
        >
          <div class="rec-item-top">
            <span class="rec-cat mono">{{ rec.category }}</span>
            <Star v-if="rec.favourite" :size="14" class="fav-star" />
          </div>
          <div class="rec-title">{{ rec.title }}</div>
          <div class="rec-sub mono">{{ rec.username || 'Tiada ID pengguna' }}</div>
        </button>
      </section>

      <!-- Right Detail Pane with Note + "Edit field" Artist Button -->
      <section v-if="activeRecord" class="vault-detail glass-card">
        <div class="detail-head">
          <div>
            <span class="mono detail-cat">{{ activeRecord.category }}</span>
            <h2>{{ activeRecord.title }}</h2>
          </div>
          <div class="detail-actions">
            <button type="button" class="btn btn-outline btn-sm" @click="openEditModal(activeRecord)">
              <Edit3 :size="14" />
              <span>Kemaskini Rekod</span>
            </button>
            <button
              type="button"
              class="btn btn-ghost btn-sm"
              aria-label="Padam rekod vault"
              @click="deleteRecord(activeRecord)"
            >
              <Trash2 :size="15" />
            </button>
          </div>
        </div>

        <!-- Standard Credential Fields -->
        <div class="cred-grid">
          <div class="cred-field">
            <div class="cred-lbl">Username / ID Akaun</div>
            <div class="cred-val-row">
              <span class="mono">{{ activeRecord.username || '—' }}</span>
              <button
                type="button"
                class="icon-mini"
                aria-label="Salin Username"
                title="Salin Username"
                @click="copyValue(activeRecord.username, 'Username')"
              >
                <Copy :size="14" />
              </button>
            </div>
          </div>

          <div class="cred-field">
            <div class="cred-lbl">Kata Laluan / Rahsia Penyulitan</div>
            <div class="cred-val-row">
              <span class="mono">
                {{ revealedSecrets[activeRecord.id] ? activeRecord.secret : '••••••••••••••••••' }}
              </span>
              <div class="mini-group">
                <button
                  type="button"
                  class="icon-mini"
                  aria-label="Papar atau sembunyikan kata laluan"
                  @click="toggleSecret(activeRecord.id)"
                >
                  <EyeOff v-if="revealedSecrets[activeRecord.id]" :size="14" />
                  <Eye v-else :size="14" />
                </button>
                <button
                  type="button"
                  class="icon-mini"
                  aria-label="Salin kata laluan"
                  @click="copyValue(activeRecord.secret, 'Kata laluan')"
                >
                  <Copy :size="14" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Custom Fields -->
        <div v-if="activeRecord.customFields?.length" class="custom-fields-view">
          <div v-for="cf in activeRecord.customFields" :key="cf.id" class="cred-field">
            <div class="cred-lbl">{{ cf.label }}</div>
            <div class="cred-val-row">
              <span class="mono">{{ cf.hidden && !revealedSecrets[cf.id] ? '••••••••' : cf.value }}</span>
              <div class="mini-group">
                <button
                  v-if="cf.hidden"
                  type="button"
                  class="icon-mini"
                  :aria-label="`Papar ${cf.label}`"
                  @click="toggleSecret(cf.id)"
                >
                  <Eye :size="14" />
                </button>
                <button
                  type="button"
                  class="icon-mini"
                  :aria-label="`Salin ${cf.label}`"
                  @click="copyValue(cf.value, cf.label)"
                >
                  <Copy :size="14" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- NOTE SECTION WITH REQUIRED "Edit field" BUTTON -->
        <div class="note-field-panel">
          <div class="note-panel-header">
            <div class="note-title-left">
              <FileText :size="16" class="neon-ic" />
              <strong>Note (Nota Kaya &amp; Kanvas Visual)</strong>
            </div>

            <!-- Required "Edit field" button on every Note field! -->
            <button type="button" class="btn btn-neon btn-sm" @click="openNoteEditorForActive">
              <Edit3 :size="14" />
              <span>Edit field</span>
            </button>
          </div>

          <div class="note-html-render" v-html="activeRecord.noteHtml || '<p>Tiada catatan teks.</p>'"></div>

          <!-- Render Saved Canvas Objects (Text, Sticker, Shape, Emoji) -->
          <div v-if="activeRecord.canvasObjects?.length" class="saved-canvas-preview">
            <div
              v-for="obj in activeRecord.canvasObjects"
              :key="obj.id"
              class="preview-obj"
              :style="{ left: obj.x + 'px', top: obj.y + 'px' }"
            >
              <span v-if="obj.type === 'text'" class="pv-text">{{ obj.text }}</span>
              <span
                v-else-if="obj.type === 'sticker'"
                class="pv-sticker mono"
                :style="{ borderColor: obj.color, color: obj.color }"
              >
                ★ {{ obj.text }}
              </span>
              <span
                v-else-if="obj.type === 'shape'"
                class="pv-shape"
                :class="obj.shape"
                :style="{ borderColor: obj.color, color: obj.color }"
              >
                {{ obj.label }}
              </span>
              <span v-else-if="obj.type === 'emoji'" class="pv-emoji" :style="{ fontSize: (obj.size || 28) + 'px' }">
                {{ obj.emoji }}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Modal: Create / Edit Vault Item (Also has Note + "Edit field" + "Custom field" + "Create") -->
    <div v-if="showFormModal" class="modal-backdrop" @click.self="showFormModal = false">
      <form class="vault-form-modal glass-card" @submit.prevent="submitRecordForm">
        <h3>{{ draftRecord.id ? 'Kemaskini Rekod Vault' : 'Cipta Rekod Vault Baharu' }}</h3>

        <div class="two-cols">
          <div>
            <label class="field-label">Tajuk Item</label>
            <input v-model="draftRecord.title" type="text" class="input-box" placeholder="Contoh: Akaun CIMB Clicks" required />
          </div>
          <div>
            <label class="field-label">Kategori</label>
            <select v-model="draftRecord.category" class="input-box">
              <option>Logins</option>
              <option>Payment Cards</option>
              <option>Secure Notes</option>
              <option>Identities</option>
            </select>
          </div>
        </div>

        <div class="two-cols">
          <div>
            <label class="field-label">Username / ID</label>
            <input v-model="draftRecord.username" type="text" class="input-box mono" placeholder="nama.pengguna" />
          </div>
          <div>
            <label class="field-label">Password / Nombor Kad / Rahsia</label>
            <input v-model="draftRecord.secret" type="text" class="input-box mono" placeholder="Kata laluan sulit" />
          </div>
        </div>

        <!-- Note Field inside Form with "Edit field" button -->
        <div class="form-note-box">
          <div class="note-panel-header">
            <span class="field-label" style="margin: 0">Note (Nota &amp; Kanvas Pelukis)</span>
            <button type="button" class="btn btn-neon btn-sm" @click="openNoteEditorForDraft">
              <Edit3 :size="14" />
              <span>Edit field</span>
            </button>
          </div>
          <div class="note-mini-preview" v-html="draftRecord.noteHtml"></div>
          <div class="mono canvas-count">
            Elemen Kanvas (Text/Sticker/Shape/Emoji): {{ draftRecord.canvasObjects?.length || 0 }} lapisan
          </div>
        </div>

        <!-- Custom Fields Adder -->
        <div class="custom-section">
          <div class="custom-head">
            <span class="field-label" style="margin: 0">Medan Tambahan (Custom Fields)</span>
            <button type="button" class="btn btn-outline btn-sm" @click="addCustomField">
              + Custom field
            </button>
          </div>

          <div v-for="(cf, idx) in draftRecord.customFields" :key="cf.id" class="cf-row">
            <input v-model="cf.label" type="text" class="input-box" placeholder="Nama Medan" />
            <input v-model="cf.value" type="text" class="input-box mono" placeholder="Nilai" />
            <button type="button" class="btn btn-ghost btn-sm" @click="draftRecord.customFields.splice(idx, 1)">
              ✕
            </button>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-outline" @click="showFormModal = false">Batal</button>
          <button type="submit" class="btn btn-neon">
            {{ draftRecord.id ? 'Save Changes' : 'Create' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Rich Text + Artist Canvas Modal -->
    <RichCanvasNoteModal
      v-if="noteEditorOpen"
      :record-title="noteEditorTarget === 'draft' ? draftRecord.title || 'Item Baharu' : activeRecord?.title"
      :initial-html="noteEditorTarget === 'draft' ? draftRecord.noteHtml : activeRecord?.noteHtml"
      :initial-objects="noteEditorTarget === 'draft' ? draftRecord.canvasObjects : activeRecord?.canvasObjects"
      @close="noteEditorOpen = false"
      @save="handleSaveRichNote"
    />
  </main>
</template>

<style scoped>
.vault-page {
  position: relative;
  z-index: 2;
  padding: 36px 20px 64px;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.vault-top {
  padding: 26px 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.vault-top h1 {
  margin: 10px 0 6px;
  font-size: clamp(24px, 3vw, 32px);
}

.vault-top p {
  margin: 0;
  color: var(--muted);
  max-width: 680px;
  font-size: 14px;
}

.vault-top-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.vault-workspace {
  display: grid;
  grid-template-columns: 270px 310px 1fr;
  gap: 18px;
  align-items: start;
}

.vault-sidebar,
.vault-list,
.vault-detail {
  padding: 18px;
}

.search-wrap {
  position: relative;
  margin-bottom: 14px;
}

.s-ic {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted);
}

.search-inp {
  padding-left: 36px;
}

.cat-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 18px;
}

.cat-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 12px;
  border-radius: 9px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--muted);
  font-size: 13.5px;
  font-weight: 600;
}

.cat-btn.active,
.cat-btn:hover {
  background: rgba(0, 229, 153, 0.11);
  border-color: rgba(0, 229, 153, 0.35);
  color: #fafafa;
}

.count-pill {
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
}

.pwd-gen-box {
  padding: 14px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.45);
  border: 1px solid var(--border);
}

.gen-head {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 8px;
}

.neon-ic {
  color: var(--neon);
}

.gen-output {
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  font-size: 12px;
  color: var(--neon);
  word-break: break-all;
  margin-bottom: 8px;
}

.gen-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 12px;
}

.gen-controls input {
  flex: 1;
  accent-color: #00e599;
}

.gen-btns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 7px;
}

/* Middle List */
.list-header {
  font-size: 11px;
  color: var(--muted);
  margin-bottom: 10px;
}

.record-item {
  width: 100%;
  text-align: left;
  padding: 12px;
  border-radius: 11px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.02);
  margin-bottom: 9px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.record-item.active {
  border-color: var(--neon);
  background: rgba(0, 229, 153, 0.09);
}

.rec-item-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.rec-cat {
  font-size: 10.5px;
  color: var(--neon);
}

.fav-star {
  color: var(--warn);
}

.rec-title {
  font-weight: 700;
  font-size: 14px;
}

.rec-sub {
  font-size: 12px;
  color: var(--muted);
}

/* Right Detail */
.detail-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 18px;
}

.detail-cat {
  font-size: 11px;
  color: var(--neon);
}

.detail-head h2 {
  margin: 4px 0 0;
  font-size: 21px;
}

.detail-actions {
  display: flex;
  gap: 8px;
}

.cred-grid,
.custom-fields-view {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 14px;
}

.cred-field {
  padding: 11px 14px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid var(--border);
}

.cred-lbl {
  font-size: 11.5px;
  color: var(--muted);
  margin-bottom: 4px;
}

.cred-val-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  font-size: 13.5px;
}

.mini-group {
  display: flex;
  gap: 6px;
}

.icon-mini {
  width: 30px;
  height: 30px;
  border-radius: 7px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.04);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.icon-mini:hover {
  border-color: var(--neon);
  color: var(--neon);
}

/* Note Section */
.note-field-panel {
  margin-top: 16px;
  padding: 16px;
  border-radius: 14px;
  background: rgba(0, 229, 153, 0.04);
  border: 1px solid rgba(0, 229, 153, 0.32);
}

.note-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.note-title-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.note-html-render {
  padding: 12px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.45);
  border: 1px solid var(--border);
  font-size: 13.8px;
  color: #e4e4e7;
  margin-bottom: 12px;
}

.saved-canvas-preview {
  position: relative;
  height: 125px;
  border-radius: 10px;
  background:
    radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.1) 1px, transparent 0) 0 0 / 18px 18px,
    #07090d;
  border: 1px dashed var(--border-strong);
  overflow: hidden;
}

.preview-obj {
  position: absolute;
}

.pv-text {
  padding: 4px 9px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  font-size: 12px;
}

.pv-sticker {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1.5px solid var(--neon);
  background: rgba(0, 229, 153, 0.12);
  font-size: 11px;
  font-weight: 800;
}

.pv-shape {
  display: inline-block;
  padding: 6px 12px;
  border: 1.8px solid var(--neon);
  border-radius: 8px;
  font-size: 11.5px;
  font-weight: 700;
}

.pv-shape.pill {
  border-radius: 999px;
}

/* Form Modal */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 240;
  background: rgba(0, 0, 0, 0.78);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.vault-form-modal {
  width: 100%;
  max-width: 620px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.vault-form-modal h3 {
  margin: 0;
  font-size: 20px;
}

.two-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.form-note-box {
  padding: 13px;
  border-radius: 12px;
  background: rgba(0, 229, 153, 0.06);
  border: 1px solid rgba(0, 229, 153, 0.3);
}

.note-mini-preview {
  font-size: 13px;
  color: #d4d4d8;
  margin-bottom: 6px;
}

.canvas-count {
  font-size: 11.5px;
  color: var(--neon);
}

.custom-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.custom-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cf-row {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 8px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 6px;
}

@media (max-width: 1060px) {
  .vault-workspace {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .two-cols,
  .cf-row {
    grid-template-columns: 1fr;
  }
}
</style>
