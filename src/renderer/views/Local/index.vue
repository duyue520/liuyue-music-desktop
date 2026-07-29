<template>
  <main class="scroll" :class="$style.local">
    <input ref="folderInput" :class="$style.fileInput" type="file" webkitdirectory directory multiple :accept="accept" @change="handleFolderInput" />
    <input ref="fileInput" :class="$style.fileInput" type="file" multiple :accept="accept" @change="handleFileInput" />

    <header :class="$style.header">
      <div>
        <p :class="$style.eyebrow">LOCAL LIBRARY</p>
        <h1>本地音乐</h1>
      </div>
      <p v-if="state.lastScanAt" :class="$style.lastScan">上次扫描 {{ formatScanTime(state.lastScanAt) }}</p>
    </header>

    <ScanLocations
      :recent-paths="state.recentPaths"
      :dragging="isDragging"
      :preview-count="state.dragPreviewCount"
      :scanning="state.isScanning"
      @choose-folder="openFolderPicker"
      @choose-files="openFilePicker"
      @rescan="openFolderPicker"
      @drag-over="handleDragOver"
      @drag-leave="handleDragLeave"
      @drop="handleDrop"
    />

    <ScanProgress
      :visible="state.isScanning || state.progress.total > 0"
      :scanning="state.isScanning"
      :progress="state.progress"
      @cancel="cancelScan"
    />

    <section :class="$style.library" aria-live="polite">
      <div :class="$style.libraryHeading">
        <div>
          <p :class="$style.label">已发现</p>
          <h2>{{ state.paths.length }} 个本地音频文件</h2>
        </div>
        <span>支持 MP3、FLAC、OGG、OGA、WAV、M4A、AAC、OPUS</span>
      </div>
      <div v-if="!state.paths.length" :class="$style.empty">
        <svg-icon name="nav-local" />
        <p>选择文件夹、添加文件，或将音频拖到扫描区域。</p>
      </div>
      <ul v-else :class="$style.pathList">
        <li v-for="path in state.paths.slice(0, 12)" :key="path" :title="path">{{ path }}</li>
      </ul>
      <p v-if="state.paths.length > 12" :class="$style.more">其余 {{ state.paths.length - 12 }} 个文件已等待后续媒体库整合。</p>
    </section>

    <DuplicateReview :duplicates="state.duplicates" :failures="state.failures" />
  </main>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from '@common/utils/vueTools'
import { normalizeLocalLibraryPaths } from '@common/utils/migrateSetting'
import { appSetting, updateSetting } from '@renderer/store/setting'
import { collectAudioPathsAsync, mergeScanResult, supportedAudioExtensions } from '@renderer/services/localLibrary/scan'
import { createLocalLibraryState, updateRecentPaths } from '@renderer/services/localLibrary/state'
import DuplicateReview from './components/DuplicateReview.vue'
import ScanLocations from './components/ScanLocations.vue'
import ScanProgress from './components/ScanProgress.vue'

type LocalFile = File & { path?: string }

const folderInput = ref<HTMLInputElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const controller = ref<AbortController | null>(null)
const accept = computed(() => [...supportedAudioExtensions].map(extension => `.${extension}`).join(','))
const state = createLocalLibraryState({
  paths: normalizeLocalLibraryPaths(appSetting['local.libraryPaths']),
  recentPaths: appSetting['local.recentPaths'],
  lastScanAt: appSetting['local.lastScanAt'],
})

const getFilePath = (file: LocalFile) => file.path?.trim() ?? file.name

const getLocation = (path: string) => {
  const index = Math.max(path.lastIndexOf('\\'), path.lastIndexOf('/'))
  return index > 0 ? path.slice(0, index) : path
}

const saveScanMetadata = (paths: string[]) => {
  const libraryPaths = normalizeLocalLibraryPaths(state.paths)
  const recentPaths = updateRecentPaths(state.recentPaths, paths.map(getLocation))
  const lastScanAt = Date.now()
  state.paths = libraryPaths
  state.recentPaths = recentPaths
  state.lastScanAt = lastScanAt
  appSetting['local.libraryPaths'] = libraryPaths
  appSetting['local.recentPaths'] = recentPaths
  appSetting['local.lastScanAt'] = lastScanAt
  updateSetting({
    'local.libraryPaths': libraryPaths,
    'local.recentPaths': recentPaths,
    'local.lastScanAt': lastScanAt,
  })
}

const scanFiles = async(files: FileList | File[]) => {
  if (state.isScanning) return
  const selectedFiles = Array.from(files)
  if (!selectedFiles.length) return

  const abortController = new AbortController()
  controller.value = abortController
  state.isScanning = true
  state.progress = { processed: 0, accepted: 0, total: selectedFiles.length }

  const scanned = await collectAudioPathsAsync(selectedFiles.map(file => getFilePath(file as LocalFile)), supportedAudioExtensions, {
    batchSize: 50,
    signal: abortController.signal,
    onBatch: progress => { state.progress = progress },
  })
  const merged = mergeScanResult({
    paths: state.paths,
    duplicates: state.duplicates,
    failures: state.failures,
    cancelled: false,
  }, scanned)

  state.paths = merged.paths
  state.duplicates = merged.duplicates
  state.failures = merged.failures
  state.progress = { processed: selectedFiles.length, accepted: scanned.paths.length, total: selectedFiles.length }
  state.isScanning = false
  controller.value = null
  if (!scanned.cancelled) saveScanMetadata(selectedFiles.map(file => getFilePath(file as LocalFile)))
}

const openFolderPicker = () => folderInput.value?.click()
const openFilePicker = () => fileInput.value?.click()
const cancelScan = () => controller.value?.abort()

const handleFolderInput = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files) void scanFiles(input.files)
  input.value = ''
}

const handleFileInput = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files) void scanFiles(input.files)
  input.value = ''
}

const handleDragOver = (event: DragEvent) => {
  isDragging.value = true
  state.dragPreviewCount = event.dataTransfer?.files.length ?? 0
}

const handleDragLeave = () => {
  isDragging.value = false
  state.dragPreviewCount = 0
}

const handleDrop = (event: DragEvent) => {
  isDragging.value = false
  state.dragPreviewCount = event.dataTransfer?.files.length ?? 0
  if (event.dataTransfer?.files) void scanFiles(event.dataTransfer.files)
  state.dragPreviewCount = 0
}

const formatScanTime = (time: number) => new Date(time).toLocaleString()

onBeforeUnmount(() => controller.value?.abort())
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.local { height: 100%; box-sizing: border-box; overflow-y: auto; padding: 24px 28px 32px; }
.fileInput { position: absolute; width: 1px; height: 1px; overflow: hidden; opacity: 0; pointer-events: none; }
.header { display: flex; min-height: 66px; align-items: center; justify-content: space-between; gap: 18px; border-bottom: 1px solid var(--color-primary-light-500-alpha-500); }
.header h1 { margin-top: 4px; font-size: 24px; line-height: 1.2; }
.eyebrow, .label { color: var(--color-font-label); font-size: 10px; font-weight: 600; }
.lastScan { color: var(--color-font-label); font-size: 12px; }
.library { padding: 22px 0 0; }
.libraryHeading { display: flex; align-items: end; justify-content: space-between; gap: 14px; }
.libraryHeading h2 { margin-top: 5px; color: var(--color-font); font-size: 17px; }
.libraryHeading > span { color: var(--color-font-label); font-size: 11px; text-align: right; }
.empty { display: flex; min-height: 150px; align-items: center; justify-content: center; flex-flow: column nowrap; gap: 10px; border-bottom: 1px solid var(--color-primary-light-500-alpha-500); color: var(--color-font-label); font-size: 13px; text-align: center; }
.empty :global(.svg-icon) { width: 30px; height: 30px; color: var(--color-primary); }
.pathList { max-height: 280px; margin-top: 14px; overflow: auto; border-top: 1px solid var(--color-primary-light-500-alpha-500); }
.pathList li { overflow: hidden; padding: 10px 2px; border-bottom: 1px solid var(--color-primary-light-500-alpha-500); color: var(--color-font); font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
.more { margin-top: 10px; color: var(--color-font-label); font-size: 12px; }
@media (max-width: 720px) { .local { padding: 18px; } .header, .libraryHeading { align-items: flex-start; flex-flow: column nowrap; } .libraryHeading > span { text-align: left; } }
</style>
