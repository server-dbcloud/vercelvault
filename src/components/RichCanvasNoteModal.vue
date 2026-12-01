<script setup>
import { ref, onMounted, nextTick } from 'vue'
import {
  Bold,
  Italic,
  Underline,
  List,
  Type,
  Sticker,
  Shapes,
  Smile,
  Trash2,
  Check,
  X
} from 'lucide-vue-next'

const props = defineProps({
  initialHtml: {
    type: String,
    default: ''
  },
  initialObjects: {
    type: Array,
    default: () => []
  },
  recordTitle: {
    type: String,
    default: 'Nota Vault'
  }
})

const emit = defineEmits(['save', 'close'])

const editorRef = ref(null)
const canvasStageRef = ref(null)

const objects = ref(
  JSON.parse(JSON.stringify(props.initialObjects || []))
)
const selectedId = ref(objects.value[0]?.id || '')

const stickerPresets = [
  { text: 'VERIFIED VAULT', color: '#00E599' },
  { text: 'RAHSIA BANK', color: '#22D3EE' },
  { text: 'AUTO-DEBIT', color: '#FAFAFA' },
  { text: 'PENTING!', color: '#FBBF24' }
]

const shapePresets = [
  { shape: 'rect', label: 'Kotak Neon', color: '#00E599' },
  { shape: 'pill', label: 'Kapsul Putih', color: '#FAFAFA' },
  { shape: 'diamond', label: 'Lencana Siber', color: '#22D3EE' }
]

const emojiPresets = ['🛡️', '🔐', '💳', '💰', '⚡', '✅', '📌', '🏦', '🚀', '⭐']

const customTextValue = ref('Nota Tambahan Baru')
const activeStickerOpen = ref(false)
const activeShapeOpen = ref(false)
const activeEmojiOpen = ref(false)

let dragging = null

onMounted(async () => {
  await nextTick()
  if (editorRef.value) {
    editorRef.value.innerHTML =
      props.initialHtml ||
      '<p>Tulis nota keselamatan atau maklumat tambahan rekod ini di sini...</p>'
  }
})

function execFormat(cmd) {
  document.execCommand(cmd, false, null)
  if (editorRef.value) editorRef.value.focus()
}

function addTextLayer() {
  const id = 'txt-' + Date.now()
  objects.value.push({
    id,
    type: 'text',
    text: customTextValue.value || 'Teks Kanvas',
    x: 26 + ((objects.value.length * 18) % 180),
    y: 26 + ((objects.value.length * 16) % 90),
    color: '#FAFAFA'
  })
  selectedId.value = id
}

function addStickerLayer(preset) {
  const id = 'stk-' + Date.now()
  objects.value.push({
    id,
    type: 'sticker',
    text: preset.text,
    color: preset.color,
    x: 40 + ((objects.value.length * 22) % 200),
    y: 34 + ((objects.value.length * 18) % 90)
  })
  selectedId.value = id
  activeStickerOpen.value = false
}

function addShapeLayer(preset) {
  const id = 'shp-' + Date.now()
  objects.value.push({
    id,
    type: 'shape',
    shape: preset.shape,
    label: preset.label,
    color: preset.color,
    w: 165,
    h: 52,
    x: 34 + ((objects.value.length * 20) % 190),
    y: 30 + ((objects.value.length * 18) % 85)
  })
  selectedId.value = id
  activeShapeOpen.value = false
}

function addEmojiLayer(emoji) {
  const id = 'emj-' + Date.now()
  objects.value.push({
    id,
    type: 'emoji',
    emoji,
    size: 30,
    x: 60 + ((objects.value.length * 25) % 240),
    y: 30 + ((objects.value.length * 18) % 90)
  })
  selectedId.value = id
  activeEmojiOpen.value = false
}

function removeSelected() {
  if (!selectedId.value) return
  objects.value = objects.value.filter((o) => o.id !== selectedId.value)
  selectedId.value = objects.value[0]?.id || ''
}

function startDrag(obj, e) {
  selectedId.value = obj.id
  const stage = canvasStageRef.value
  if (!stage) return
  const rect = stage.getBoundingClientRect()
  const pt = e.touches && e.touches[0] ? e.touches[0] : e
  dragging = {
    obj,
    offsetX: pt.clientX - rect.left - obj.x,
    offsetY: pt.clientY - rect.top - obj.y,
    stageW: rect.width,
    stageH: rect.height
  }
  window.addEventListener('pointermove', onDragMove)
  window.addEventListener('pointerup', stopDrag)
}

function onDragMove(e) {
  if (!dragging || !canvasStageRef.value) return
  const rect = canvasStageRef.value.getBoundingClientRect()
  const nx = Math.max(6, Math.min(rect.width - 90, e.clientX - rect.left - dragging.offsetX))
  const ny = Math.max(6, Math.min(rect.height - 42, e.clientY - rect.top - dragging.offsetY))
  dragging.obj.x = Math.round(nx)
  dragging.obj.y = Math.round(ny)
}

function stopDrag() {
  dragging = null
  window.removeEventListener('pointermove', onDragMove)
  window.removeEventListener('pointerup', stopDrag)
}

function handleSave() {
  const html = editorRef.value ? editorRef.value.innerHTML : ''
  emit('save', {
    noteHtml: html,
    canvasObjects: objects.value
  })
}
</script>

<template>
  <div class="editor-backdrop" @click.self="emit('close')">
    <div class="editor-modal glass-card" role="dialog" aria-modal="true" aria-label="Rich Text & Artist Note Editor">
      <div class="editor-header">
        <div>
          <span class="mono neon-kicker">RICH TEXT &amp; ARTIST CANVAS EDITOR</span>
          <h3>Edit Field Nota — {{ recordTitle }}</h3>
        </div>
        <button type="button" class="close-btn" aria-label="Tutup Editor" @click="emit('close')">
          <X :size="18" />
        </button>
      </div>

      <!-- Studio Toolbar: Rich Text + Add Text, Add Sticker, Add Shape, Add Emoji -->
      <div class="studio-toolbar">
        <div class="tool-group">
          <button type="button" class="tool-btn" title="Bold" @click="execFormat('bold')">
            <Bold :size="15" />
          </button>
          <button type="button" class="tool-btn" title="Italic" @click="execFormat('italic')">
            <Italic :size="15" />
          </button>
          <button type="button" class="tool-btn" title="Underline" @click="execFormat('underline')">
            <Underline :size="15" />
          </button>
          <button type="button" class="tool-btn" title="Senarai" @click="execFormat('insertUnorderedList')">
            <List :size="15" />
          </button>
        </div>

        <div class="tool-divider"></div>

        <!-- Artist Tools -->
        <div class="artist-group">
          <button type="button" class="artist-btn" @click="addTextLayer">
            <Type :size="15" />
            <span>Add Text</span>
          </button>

          <div class="pop-wrap">
            <button
              type="button"
              class="artist-btn"
              @click="activeStickerOpen = !activeStickerOpen; activeShapeOpen = false; activeEmojiOpen = false"
            >
              <Sticker :size="15" />
              <span>Add Sticker</span>
            </button>
            <div v-if="activeStickerOpen" class="pop-menu">
              <button
                v-for="stk in stickerPresets"
                :key="stk.text"
                type="button"
                class="stk-choice mono"
                :style="{ borderColor: stk.color, color: stk.color }"
                @click="addStickerLayer(stk)"
              >
                {{ stk.text }}
              </button>
            </div>
          </div>

          <div class="pop-wrap">
            <button
              type="button"
              class="artist-btn"
              @click="activeShapeOpen = !activeShapeOpen; activeStickerOpen = false; activeEmojiOpen = false"
            >
              <Shapes :size="15" />
              <span>Add Shape</span>
            </button>
            <div v-if="activeShapeOpen" class="pop-menu">
              <button
                v-for="shp in shapePresets"
                :key="shp.shape"
                type="button"
                class="stk-choice"
                @click="addShapeLayer(shp)"
              >
                ◆ {{ shp.label }}
              </button>
            </div>
          </div>

          <div class="pop-wrap">
            <button
              type="button"
              class="artist-btn"
              @click="activeEmojiOpen = !activeEmojiOpen; activeStickerOpen = false; activeShapeOpen = false"
            >
              <Smile :size="15" />
              <span>Add Emoji</span>
            </button>
            <div v-if="activeEmojiOpen" class="pop-menu emoji-grid">
              <button
                v-for="em in emojiPresets"
                :key="em"
                type="button"
                class="emoji-choice"
                @click="addEmojiLayer(em)"
              >
                {{ em }}
              </button>
            </div>
          </div>

          <button
            v-if="selectedId"
            type="button"
            class="artist-btn danger"
            title="Padam Elemen Dipilih"
            @click="removeSelected"
          >
            <Trash2 :size="14" />
            <span>Padam Elemen</span>
          </button>
        </div>
      </div>

      <!-- Quick custom text input for selected or next Add Text -->
      <div class="quick-text-bar">
        <label class="mono">Teks Lapisan:</label>
        <input
          v-model="customTextValue"
          type="text"
          class="input-box quick-inp"
          placeholder="Taip label teks sebelum klik Add Text..."
        />
      </div>

      <!-- Rich Text Area -->
      <div class="section-caption mono">BAHAGIAN 1 — NOTA TEKS KAYA (RICH TEXT)</div>
      <div
        ref="editorRef"
        class="rich-editable"
        contenteditable="true"
        spellcheck="false"
      ></div>

      <!-- Interactive Visual Artist Board -->
      <div class="section-caption mono">
        BAHAGIAN 2 — KANVAS VISUAL INTERAKTIF (SERET TEXT, STICKER, SHAPE &amp; EMOJI)
      </div>
      <div ref="canvasStageRef" class="canvas-stage">
        <div v-if="objects.length === 0" class="empty-stage">
          Klik <strong>Add Text</strong>, <strong>Add Sticker</strong>, <strong>Add Shape</strong> atau
          <strong>Add Emoji</strong> di atas untuk menghias nota keselamatan anda.
        </div>

        <div
          v-for="obj in objects"
          :key="obj.id"
          class="stage-item"
          :class="{ selected: selectedId === obj.id }"
          :style="{ left: obj.x + 'px', top: obj.y + 'px' }"
          @pointerdown.stop="startDrag(obj, $event)"
        >
          <!-- Text Layer -->
          <div v-if="obj.type === 'text'" class="layer-text" contenteditable="true" @input="obj.text = $event.target.innerText">
            {{ obj.text }}
          </div>

          <!-- Sticker Layer -->
          <div
            v-else-if="obj.type === 'sticker'"
            class="layer-sticker mono"
            :style="{ borderColor: obj.color, color: obj.color }"
          >
            ★ {{ obj.text }}
          </div>

          <!-- Shape Layer -->
          <div
            v-else-if="obj.type === 'shape'"
            class="layer-shape"
            :class="obj.shape"
            :style="{ borderColor: obj.color, color: obj.color }"
          >
            <span>{{ obj.label }}</span>
          </div>

          <!-- Emoji Layer -->
          <div v-else-if="obj.type === 'emoji'" class="layer-emoji" :style="{ fontSize: (obj.size || 30) + 'px' }">
            {{ obj.emoji }}
          </div>
        </div>
      </div>

      <div class="editor-footer">
        <button type="button" class="btn btn-outline" @click="emit('close')">Batal</button>
        <button type="button" class="btn btn-neon" @click="handleSave">
          <Check :size="16" />
          <span>Simpan Nota &amp; Kanvas ke Vault</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.editor-backdrop {
  position: fixed;
  inset: 0;
  z-index: 300;
  background: rgba(0, 0, 0, 0.78);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.editor-modal {
  width: 100%;
  max-width: 780px;
  max-height: 92vh;
  overflow-y: auto;
  padding: 24px;
  background: #0b0e14;
  border: 1px solid rgba(0, 229, 153, 0.4);
}

.editor-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.neon-kicker {
  font-size: 10.5px;
  color: var(--neon);
  letter-spacing: 0.1em;
}

.editor-header h3 {
  margin: 4px 0 0;
  font-size: 19px;
}

.close-btn {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.04);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.studio-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid var(--border-strong);
  margin-bottom: 12px;
}

.tool-group,
.artist-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.tool-divider {
  width: 1px;
  height: 24px;
  background: var(--border-strong);
}

.tool-btn {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: rgba(0, 0, 0, 0.35);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.tool-btn:hover {
  border-color: var(--neon);
  color: var(--neon);
}

.artist-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 11px;
  border-radius: 8px;
  border: 1px solid rgba(0, 229, 153, 0.35);
  background: rgba(0, 229, 153, 0.1);
  color: #fafafa;
  font-size: 12.5px;
  font-weight: 600;
}

.artist-btn:hover {
  background: rgba(0, 229, 153, 0.2);
}

.artist-btn.danger {
  border-color: rgba(251, 113, 133, 0.45);
  background: rgba(251, 113, 133, 0.12);
  color: var(--danger);
}

.pop-wrap {
  position: relative;
}

.pop-menu {
  position: absolute;
  left: 0;
  top: calc(100% + 6px);
  z-index: 30;
  min-width: 185px;
  padding: 8px;
  border-radius: 10px;
  background: #11151e;
  border: 1px solid var(--border-strong);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.75);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pop-menu.emoji-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  min-width: 210px;
}

.stk-choice {
  padding: 7px 10px;
  border-radius: 7px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.03);
  font-size: 11.5px;
  font-weight: 700;
  text-align: left;
}

.emoji-choice {
  font-size: 20px;
  padding: 5px;
  border-radius: 7px;
  border: none;
  background: rgba(255, 255, 255, 0.03);
}

.emoji-choice:hover {
  background: rgba(0, 229, 153, 0.18);
}

.quick-text-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  font-size: 12px;
  color: var(--muted);
}

.quick-inp {
  padding: 7px 11px;
  font-size: 13px;
}

.section-caption {
  font-size: 11px;
  color: var(--muted);
  margin-bottom: 6px;
}

.rich-editable {
  min-height: 92px;
  padding: 12px 14px;
  border-radius: 10px;
  background: rgba(5, 7, 10, 0.9);
  border: 1px solid var(--border-strong);
  font-size: 14px;
  margin-bottom: 14px;
}

.rich-editable:focus {
  outline: none;
  border-color: var(--neon);
}

.canvas-stage {
  position: relative;
  height: 185px;
  border-radius: 12px;
  background:
    radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.12) 1px, transparent 0) 0 0 / 20px 20px,
    #07090d;
  border: 1px dashed rgba(0, 229, 153, 0.4);
  overflow: hidden;
  margin-bottom: 18px;
}

.empty-stage {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  text-align: center;
  font-size: 13px;
  color: var(--muted);
  pointer-events: none;
}

.stage-item {
  position: absolute;
  cursor: grab;
  user-select: none;
  padding: 3px;
  border-radius: 8px;
}

.stage-item.selected {
  outline: 1.5px dashed var(--neon);
}

.layer-text {
  padding: 6px 11px;
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.22);
  font-size: 13px;
  font-weight: 600;
}

.layer-sticker {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1.8px solid var(--neon);
  background: rgba(0, 229, 153, 0.12);
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
}

.layer-shape {
  min-width: 135px;
  padding: 10px 14px;
  border: 2px solid var(--neon);
  background: rgba(0, 229, 153, 0.08);
  text-align: center;
  font-size: 12px;
  font-weight: 700;
  border-radius: 10px;
}

.layer-shape.pill {
  border-radius: 999px;
}

.layer-shape.diamond {
  transform: skewX(-10deg);
}

.layer-emoji {
  line-height: 1;
}

.editor-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
