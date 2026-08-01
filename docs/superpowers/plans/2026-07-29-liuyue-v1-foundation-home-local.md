# Liuyue v1 Foundation, Home, and Local Library Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 删除商业原型，把应用首屏重构为无需登录、离线可操作的混合首页，并补齐本地扫描、继续收听、本地统计、公共内容和稳定应用外壳。

**Architecture:** 路由和导航只负责页面切换；`Home` 通过纯选择器组合列表、播放器、统计和音源状态；本地扫描在 worker 中分批解析并通过现有列表数据库落盘；收听统计使用纯 reducer 计算，再通过主进程原子存储持久化；公共内容使用仓库内只读许可清单。

**Tech Stack:** Electron、Vue 3、Vue Router、TypeScript、Less、music-metadata、现有列表数据库、Vitest。

---

## Task 0: 在任何数据迁移前建立快照与回滚守卫

**Files:**
- Create: `tests/integration/backup/pre-migration.test.ts`
- Create: `src/main/modules/backup/index.ts`
- Create: `src/main/modules/backup/manifest.ts`
- Create: `src/main/modules/backup/atomicFs.ts`
- Create: `src/main/modules/safeMode/state.ts`
- Modify: `src/main/worker/dbService/db.ts`
- Modify: `src/main/worker/dbService/index.ts`
- Modify: `vitest.config.ts`
- Modify: `src/main/app.ts`
- Modify: `src/main/modules/index.ts`
- Modify: `src/main/utils/store.ts`

- [ ] **Step 1: 写入迁移前快照失败测试**

在临时数据目录测试：

- schema 版本不变时不重复创建快照。
- schema 即将升级时，先创建包含 manifest 和 SHA-256 的完整快照，再执行迁移回调。
- 迁移抛错时自动恢复快照，原设置和数据库字节保持一致。
- 恢复成功后写入安全模式原因 `migration-recovered`，本次启动禁用自定义音源和重型视觉。
- 原子写入失败时不替换原文件。
- SQLite 处于 WAL 模式时通过 DB worker 的 `backup()` API 生成一致副本，禁止直接复制打开的 `.db/.db-wal/.db-shm`。
- Vitest 能解析 `@common`、`@main`、`@renderer` 和 `@root`，集成测试不依赖 Webpack。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/integration/backup/pre-migration.test.ts`

Expected: FAIL，迁移守卫不存在。

- [ ] **Step 3: 实现原子文件和最小快照服务**

`atomicFs.ts` 在目标同目录写临时文件、flush 后替换；替换失败恢复旧文件。`manifest.ts` 记录 schemaVersion、appVersion、createdAt、相对路径、大小和 SHA-256。快照目录固定为 `<data>/snapshots/auto/<timestamp>`。DB worker 新增 `backupDatabase(destination)`，内部使用 better-sqlite3 backup/checkpoint 能力生成一致数据库副本；恢复只允许在 worker 关闭数据库后执行。

- [ ] **Step 4: 将所有启动迁移包进守卫**

在 `initSetting`、`migrateDBData` 和任何新 schema 写回之前调用：

```ts
await runMigrationWithSnapshot({
  fromVersion,
  toVersion,
  migrate,
  onRecovered: () => setSafeModeReason('migration-recovered'),
})
```

迁移失败不得继续使用半迁移数据。恢复失败时停止普通启动并显示数据恢复入口，不静默重建空数据。

- [ ] **Step 5: 让 Store 使用同一原子写入**

`src/main/utils/store.ts` 取消自行拼接临时文件，统一调用 `atomicWriteJson`。损坏 JSON 的 `.bak` 兼容行为保留，但重命名前也要验证目标路径位于应用数据目录。

- [ ] **Step 6: 配置 Vitest 路径别名和隔离 E2E 数据目录**

`vitest.config.ts` 使用 `node:path.resolve` 映射现有四个别名。`setUserDataPath` 在 `LIUYUE_E2E=1` 时只接受系统临时目录下的绝对 `LIUYUE_E2E_DATA_PATH`，并在 Electron ready 前设置 `userData`；生产构建忽略未配套 `LIUYUE_E2E=1` 的覆盖变量。此能力必须在第一次 Playwright 启动前存在。

- [ ] **Step 7: 运行迁移守卫测试**

Run: `npx vitest run tests/integration/backup/pre-migration.test.ts`

Expected: PASS。

- [ ] **Step 8: 提交迁移保护**

```powershell
git add src/main/modules/backup src/main/modules/safeMode/state.ts src/main/app.ts src/main/modules/index.ts src/main/utils/store.ts src/main/worker/dbService vitest.config.ts tests/integration/backup/pre-migration.test.ts
git commit -m "feat: protect all data migrations with snapshots"
```

## Task 1: 锁定免费开源边界并删除商业原型

**Files:**
- Create: `tests/unit/commercial-removal.test.ts`
- Delete: `src/renderer/views/Membership/index.vue`
- Delete: `src/renderer/services/membership/index.ts`
- Delete: `src/renderer/services/membership/paymentAssets.ts`
- Delete: `src/renderer/services/membership/state.ts`
- Delete: `src/renderer/services/membership/types.ts`
- Delete: `tests/unit/membership/payment-assets.test.ts`
- Delete: `tests/unit/membership/state.test.ts`
- Delete: `tests/unit/membership/ui-contract.test.ts`
- Delete: `doc/images/liuyue-membership.png`
- Delete: `resources/payment/README.txt`
- Modify: `package.json`
- Modify: `src/renderer/router.ts`
- Modify: `src/renderer/components/layout/Aside/NavBar.vue`
- Modify: `src/lang/zh-cn.json`
- Modify: `src/lang/zh-tw.json`
- Modify: `src/lang/en-us.json`
- Modify: `README.md`
- Modify: `build-config/build-pack.js`

- [ ] **Step 1: 写入失败的商业残留扫描测试**

Create `tests/unit/commercial-removal.test.ts`:

```ts
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()
const excluded = [
  resolve(root, '.git'),
  resolve(root, 'node_modules'),
  resolve(root, 'build'),
  resolve(root, 'dist'),
  resolve(root, 'docs', 'superpowers'),
]
const productRoots = ['src', 'resources', 'build-config', 'README.md', 'package.json']
const banned = /membership|trialDays|firstMonth|monthly|卡密|会员到期|微信支付|支付宝支付|首月低价/i

const walk = (path: string): string[] => {
  if (excluded.some(item => path.startsWith(item))) return []
  if (!existsSync(path)) return []
  if (!statSync(path).isDirectory()) return [path]
  return readdirSync(path).flatMap(name => walk(resolve(path, name)))
}

describe('free and open-source product boundary', () => {
  it('contains no active commercial prototype', () => {
    const hits = productRoots.flatMap(path => walk(resolve(root, path)))
      .filter(path => /\.(?:ts|js|vue|json|md|txt)$/.test(path))
      .filter(path => banned.test(readFileSync(path, 'utf8')))
    expect(hits).toEqual([])
  })
})
```

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/commercial-removal.test.ts`

Expected: FAIL，输出包含 Membership 页面、价格配置、支付资源或 README。

- [ ] **Step 3: 删除商业文件与入口**

删除上方列出的 Membership 服务、页面、测试、截图和支付目录。在 `router.ts` 删除 `/membership`；在 `NavBar.vue` 删除 Membership 菜单；在 `build-pack.js` 删除 `./resources/payment`。

- [ ] **Step 4: 清理配置和文案**

从 `package.json` 的 `liuyue` 删除整个 `pricing`；把版本保留为 `0.1.0`，直到发布阶段统一升为 `1.0.0`。删除三份语言文件中只服务于商业页面的键。README 明确“免费、开源、无需登录”，不描述会员或付款。

- [ ] **Step 5: 再次运行残留测试**

Run: `npx vitest run tests/unit/commercial-removal.test.ts`

Expected: PASS。

- [ ] **Step 6: 提交商业清理**

```powershell
git add -A
git commit -m "refactor: remove commercial prototype from liuyue"
```

## Task 2: 建立 v1 路由、侧栏和四秒首次须知

**Files:**
- Create: `tests/unit/navigation/app-shell.test.ts`
- Create: `src/renderer/views/Home/index.vue`
- Create: `src/renderer/views/Local/index.vue`
- Create: `src/renderer/views/SourceCenter/index.vue`
- Create: `src/renderer/components/layout/Aside/NavItem.vue`
- Modify: `src/renderer/router.ts`
- Modify: `src/renderer/components/layout/Aside/NavBar.vue`
- Modify: `src/renderer/components/layout/Aside/index.vue`
- Modify: `src/renderer/components/layout/PactModal.vue`
- Modify: `src/renderer/core/useApp/index.ts`
- Create: `src/main/modules/winMain/windowBounds.ts`
- Modify: `src/main/modules/winMain/main.ts`
- Modify: `src/common/defaultSetting.ts`
- Modify: `src/common/constants.ts`
- Modify: `src/common/types/app_setting.d.ts`
- Modify: `src/common/utils/migrateSetting.ts`
- Modify: `src/lang/zh-cn.json`
- Modify: `src/lang/zh-tw.json`
- Modify: `src/lang/en-us.json`
- Create: `tests/unit/window/window-bounds.test.ts`

- [ ] **Step 1: 写入应用外壳契约测试**

`tests/unit/navigation/app-shell.test.ts` 必须断言：

```ts
expect(router).toContain("path: '/home'")
expect(router).toContain("redirect: '/home'")
expect(nav).toMatch(/Home[\s\S]+Search[\s\S]+Local[\s\S]+List[\s\S]+SourceCenter[\s\S]+Download[\s\S]+Setting/)
expect(pact).toContain('4000')
expect(pact).not.toMatch(/login|membership|trial/i)
```

同时断言 `/membership` 不存在、`Setting` 使用底部分组、每个导航项有 `aria-label` 和可见焦点样式。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/navigation/app-shell.test.ts`

Expected: FAIL，当前默认路由仍为 `/search`，缺少 Home、Local 和 SourceCenter。

- [ ] **Step 3: 添加路由和历史路由迁移**

在 `router.ts` 添加：

```ts
{ path: '/home', name: 'Home', component: () => import('./views/Home/index.vue'), meta: { name: 'Home' } }
{ path: '/local', name: 'Local', component: () => import('./views/Local/index.vue'), meta: { name: 'Local' } }
{ path: '/source-center', name: 'SourceCenter', component: () => import('./views/SourceCenter/index.vue'), meta: { name: 'SourceCenter' } }
```

兜底重定向改为 `/home`。将 `src/common/constants.ts` 中 `DEFAULT_SETTING.viewPrevState.url` 改为 `/home`。`useApp/index.ts` 恢复上次路由时，将 `/membership`、不存在的路由和空值迁移为 `/home`。

- [ ] **Step 4: 重构侧栏**

`NavItem.vue` 接收 `to`、`icon`、`label`、`active` 和 `compact`。固定 `44px` 点击区域，图标 `20px`，焦点环不改变尺寸。`NavBar.vue` 按规格顺序始终渲染七个入口，并将设置放到底部。收藏与歌单复用 `/list`；即使下载功能被用户关闭，下载入口仍保留并在页面中显示如何启用。

- [ ] **Step 5: 把首次须知缩短为四秒**

保留 Apache 2.0 与用户责任说明，但首屏只显示摘要和“查看完整许可”入口。首次安装的接受按钮禁用 4 秒，倒计时使用单个可清理定时器；已接受用户不再计时。无登录、试用或促销。

新增设置键：

```ts
'common.pactAcceptedAt': number
```

迁移逻辑：旧 `common.isAgreePact === true` 时保留已接受状态；新安装在确认时写入当前时间。

- [ ] **Step 6: 修复多显示器窗口恢复**

`windowBounds.ts` 导出纯函数 `normalizeWindowBounds(saved, displays)`。恢复窗口时至少保证标题栏和 `320×240` 内容位于某个当前显示器 workArea 内；已拔掉显示器、DPI 变化或负坐标不产生屏外窗口。主 BrowserWindow 改为 `resizable: true`、`maximizable: true` 并设置合理最小尺寸；顶部工具栏保留全局搜索、前进/后退、拖动区、最大化/恢复、全屏和关闭。

- [ ] **Step 7: 运行应用外壳和窗口测试**

Run: `npx vitest run tests/unit/navigation/app-shell.test.ts tests/unit/window/window-bounds.test.ts`

Expected: PASS。

- [ ] **Step 8: 提交应用外壳**

```powershell
git add src/renderer/router.ts src/renderer/views/Home src/renderer/views/Local src/renderer/views/SourceCenter src/renderer/components/layout/Aside src/renderer/components/layout/PactModal.vue src/renderer/core/useApp/index.ts src/main/modules/winMain/windowBounds.ts src/main/modules/winMain/main.ts src/common/defaultSetting.ts src/common/types/app_setting.d.ts src/common/utils/migrateSetting.ts src/lang tests/unit/navigation/app-shell.test.ts tests/unit/window/window-bounds.test.ts
git commit -m "feat: establish liuyue v1 application shell"
```

## Task 3: 建立混合首页状态模型

**Files:**
- Create: `tests/unit/home/home-state.test.ts`
- Create: `src/renderer/views/Home/homeState.ts`
- Create: `src/renderer/views/Home/components/ContinueListening.vue`
- Create: `src/renderer/views/Home/components/RecentTracks.vue`
- Create: `src/renderer/views/Home/components/MyMusic.vue`
- Create: `src/renderer/views/Home/components/SourceStatus.vue`
- Create: `src/renderer/views/Home/components/PublicAudio.vue`
- Create: `src/renderer/views/Home/components/HomeEmptyState.vue`
- Modify: `src/renderer/views/Home/index.vue`

- [ ] **Step 1: 写入首页纯选择器测试**

定义：

```ts
export interface HomeInput {
  resume: LX.ListeningStats.ResumeItem | null
  recent: LX.ListeningStats.RecentItem[]
  localCount: number
  playlistCount: number
  source: LX.UserApi.UserApiStatus
  publicAudio: LX.PublicAudio.Item[]
  online: boolean
}

export interface HomeState {
  showEmptyState: boolean
  showContinue: boolean
  recent: LX.ListeningStats.RecentItem[]
  showSourceImport: boolean
  publicAudio: LX.PublicAudio.Item[]
}
```

测试无本地音乐、无音源、无网络时 `showEmptyState === true`，且空状态同时提供 `scan-local` 与 `import-source`。测试最近播放最多 12 条并保持传入顺序。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/home/home-state.test.ts`

Expected: FAIL，`homeState.ts` 不存在。

- [ ] **Step 3: 实现纯选择器**

`createHomeState(input)` 不读取全局对象、不发请求、不修改数组。公共内容仅在 `online === true` 时返回；离线时模块显示离线状态而非空白。

- [ ] **Step 4: 实现首页模块**

首页顺序固定为继续收听、最近播放、我的音乐、音源状态、公共内容。每个模块是无嵌套卡片的全宽区域；重复歌曲项可用最大 `8px` 圆角。封面悬停只改变阴影、轻微 `translateY(-2px)` 和播放图标透明度，不改变尺寸。

- [ ] **Step 5: 连接现有播放与路由动作**

继续收听调用现有播放器 action 恢复歌曲与进度；最近播放点击复用列表播放入口；快捷入口使用路由跳转。首页不直接解析音频或操作数据库。

- [ ] **Step 6: 运行首页测试**

Run: `npx vitest run tests/unit/home/home-state.test.ts`

Expected: PASS。

- [ ] **Step 7: 提交首页状态和组件**

```powershell
git add src/renderer/views/Home tests/unit/home
git commit -m "feat: add local-first hybrid home"
```

## Task 4: 增加文件夹扫描、重扫和拖放导入

**Files:**
- Create: `tests/unit/local/local-scan.test.ts`
- Create: `src/common/types/local_library.d.ts`
- Create: `src/renderer/services/localLibrary/scan.ts`
- Create: `src/renderer/services/localLibrary/state.ts`
- Create: `src/renderer/views/Local/components/ScanLocations.vue`
- Create: `src/renderer/views/Local/components/ScanProgress.vue`
- Create: `src/renderer/views/Local/components/DuplicateReview.vue`
- Modify: `src/renderer/views/Local/index.vue`
- Modify: `src/renderer/views/List/MyList/actions.ts`
- Modify: `src/common/constants.ts`
- Modify: `src/renderer/store/list/listManage/state.ts`
- Modify: `src/renderer/store/list/listManage/action.ts`
- Modify: `src/main/worker/dbService/modules/list/index.ts`
- Modify: `src/renderer/views/Setting/components/SettingBackup.vue`
- Modify: `src/renderer/worker/main/list.ts`
- Modify: `src/renderer/components/layout/View.vue`
- Modify: `src/common/defaultSetting.ts`
- Modify: `src/common/types/app_setting.d.ts`

- [ ] **Step 1: 写入扫描规则测试**

测试以下纯函数：

```ts
collectAudioPaths(entries, supportedExtensions)
dedupeByCanonicalPath(paths)
mergeScanResult(existing, scanned)
```

要求扩展名不区分大小写；只接受 `mp3/flac/ogg/oga/wav/m4a/aac/opus`；规范路径重复只保留一条；重复歌曲只提示，不删除文件；取消信号停止后续批次。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/local/local-scan.test.ts`

Expected: FAIL，扫描服务不存在。

- [ ] **Step 3: 实现目录枚举与批量解析**

在 renderer worker 中新增 `scanLocalMusicDirectory`，每批最多 100 个路径，使用 `AbortSignal` 风格 token 检查取消。目录枚举拒绝符号链接循环，单个文件失败记录 `{ path, reason }`，不终止整个扫描。

- [ ] **Step 4: 将扫描结果写入本地音乐列表**

在 `LIST_IDS` 增加固定 ID `LOCAL_LIBRARY: 'local_library'`，并在 listManage/数据库中注册为不可删除、不可改名的第一类列表。备份、恢复、导入导出和列表初始化都包含它；旧备份缺少该列表时幂等创建空列表。`mergeScanResult` 更新已存在路径的元数据，新增文件追加，缺失文件标记为 unavailable，不自动删除。

- [ ] **Step 5: 增加本地音乐页面和拖放**

`Local/index.vue` 提供扫描文件夹、重新扫描、添加文件、失败路径和重复项查看。拖入文件/目录只在主内容区响应，先显示将导入的数量，再执行扫描。记录最近最多 8 个扫描目录：

```ts
'localLibrary.scanLocations': string[]
'localLibrary.lastScanAt': number
```

- [ ] **Step 6: 运行本地扫描测试**

Run: `npx vitest run tests/unit/local/local-scan.test.ts`

Expected: PASS。

- [ ] **Step 7: 提交本地扫描**

```powershell
git add src/common/types/local_library.d.ts src/common/defaultSetting.ts src/common/types/app_setting.d.ts src/common/constants.ts src/renderer/services/localLibrary src/renderer/views/Local src/renderer/views/List/MyList/actions.ts src/renderer/store/list/listManage src/main/worker/dbService/modules/list src/renderer/views/Setting/components/SettingBackup.vue src/renderer/worker/main/list.ts src/renderer/components/layout/View.vue tests/unit/local
git commit -m "feat: add resilient local library scanning"
```

## Task 5: 实现本地收听统计和继续收听

**Files:**
- Create: `tests/unit/stats/listening-stats.test.ts`
- Create: `src/common/types/listening_stats.d.ts`
- Create: `src/renderer/services/listeningStats/reducer.ts`
- Create: `src/renderer/services/listeningStats/runtime.ts`
- Create: `src/main/modules/listeningStats/index.ts`
- Modify: `src/main/modules/index.ts`
- Modify: `src/common/ipcNames.ts`
- Modify: `src/renderer/utils/ipc.ts`
- Modify: `src/renderer/core/useApp/usePlayer/index.ts`
- Modify: `src/renderer/views/Home/index.vue`

- [ ] **Step 1: 写入统计 reducer 测试**

状态最少包含：

```ts
interface ListeningStatsData {
  version: 1
  recent: RecentItem[]
  totalsByDay: Record<string, number>
  totalsByTrack: Record<string, number>
  resume: ResumeItem | null
}
```

测试：

- 只累计相邻真实播放进度 `0 < delta <= 2.5s`。
- 暂停、seek、系统挂起和进度倒退不累计。
- 最近播放去重并限制 100 条。
- 继续收听只保存进度大于 10 秒且距离结尾至少 15 秒的歌曲。
- 日期按本地时区计算。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/stats/listening-stats.test.ts`

Expected: FAIL，reducer 不存在。

- [ ] **Step 3: 实现纯 reducer**

导出 `createEmptyStats`、`reduceProgressSample`、`markTrackStarted`、`markTrackEnded` 和 `getTodaySeconds`。所有函数返回新对象，便于确定性测试。

- [ ] **Step 4: 增加主进程原子持久化**

`listeningStats/index.ts` 使用现有 `Store`，键名 `listeningStats`，写入节流为 5 秒；窗口关闭和切歌时立即 flush。注册只允许 `get`、`replace` 的明确 IPC，不暴露路径或任意 key。

- [ ] **Step 5: 接入播放器事件**

`runtime.ts` 订阅现有 play、pause、progress、seek、error 和应用隐藏事件。挂起后第一条进度样本只重置基线。卸载时取消所有监听器和待执行 flush。

- [ ] **Step 6: 接入首页**

继续收听、最近播放、今日时长和常听歌曲从统计服务读取。恢复时先加载歌曲，再 seek；永不自动开始播放。

- [ ] **Step 7: 运行统计测试**

Run: `npx vitest run tests/unit/stats/listening-stats.test.ts`

Expected: PASS。

- [ ] **Step 8: 提交统计服务**

```powershell
git add src/common/types/listening_stats.d.ts src/common/ipcNames.ts src/main/modules/listeningStats src/main/modules/index.ts src/renderer/services/listeningStats src/renderer/utils/ipc.ts src/renderer/core/useApp/usePlayer/index.ts src/renderer/views/Home tests/unit/stats
git commit -m "feat: add private local listening history"
```

## Task 6: 加入许可可核验的公共音频清单

**Files:**
- Create: `tests/unit/public-audio/catalog.test.ts`
- Create: `src/common/types/public_audio.d.ts`
- Create: `src/common/publicAudio/catalog.json`
- Create: `licenses/PUBLIC-AUDIO-NOTICES.zh-CN.md`
- Create: `licenses/PUBLIC-AUDIO-SOURCES.json`
- Create: `scripts/legal/verify-public-audio.mjs`
- Create: `src/renderer/services/publicAudio/catalog.ts`
- Modify: `src/renderer/views/Home/components/PublicAudio.vue`
- Modify: `licenses/OPEN-SOURCE-NOTICES.txt`
- Modify: `build-config/build-pack.js`

- [ ] **Step 1: 写入许可清单测试**

每条记录必须符合：

```ts
interface PublicAudioItem {
  id: string
  title: string
  creator: string
  license: 'CC0-1.0' | 'CC-BY-3.0' | 'CC-BY-4.0' | 'Public-Domain'
  sourcePage: `https://${string}`
  audioUrl: `https://${string}`
  attribution: string
}
```

测试至少 6 条、ID 唯一、只允许上述许可证、`sourcePage` 与 `audioUrl` 均为 HTTPS、CC-BY 的 attribution 非空、没有 Apple/iTunes 预览 URL。`PUBLIC-AUDIO-SOURCES.json` 必须与清单 ID 一一对应，并记录 `licenseUrl`、`verifiedAt`、核验页面标题、证据文件 SHA-256 和归档链接。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/public-audio/catalog.test.ts`

Expected: FAIL，清单不存在。

- [ ] **Step 3: 逐条核验并填写清单**

只选择来源页明确标注 CC0、CC-BY 或 Public Domain 的音频。将每个来源页保存为 `artifacts/legal/public-audio/<id>.html` 或 PDF，并把 SHA-256 写入 `PUBLIC-AUDIO-SOURCES.json`；无法直接核验的条目不进入清单。不要把搜索结果页作为证据。

- [ ] **Step 4: 实现只读加载与错误状态**

`catalog.ts` 在构建时从 `src/common/publicAudio/catalog.json` 导入 JSON，按 ID 返回不可变副本。`PublicAudio.vue` 在播放控件旁显示创作者、许可证和来源页链接，CC-BY 署名不能藏在二级页面。网络失败只影响当前条目，显示重试和打开来源页；不会自动切换到其他来源。

- [ ] **Step 5: 完成署名和打包**

在 `PUBLIC-AUDIO-NOTICES.zh-CN.md` 逐条列出标题、作者、许可和来源。`OPEN-SOURCE-NOTICES.txt` 链接该文件。`verify-public-audio.mjs` 校验证据 SHA-256、清单对应关系并在线确认来源页仍可访问；发布门必须执行该脚本。清单随 renderer 构建进入 `dist`，`build-pack.js` 只需确保新增许可文件随 `licenses/` 一起进入安装包。

- [ ] **Step 6: 运行公共音频测试**

Run:

```powershell
npx vitest run tests/unit/public-audio/catalog.test.ts
node scripts/legal/verify-public-audio.mjs
```

Expected: PASS。

- [ ] **Step 7: 提交公共内容**

```powershell
git add src/common/publicAudio/catalog.json licenses/PUBLIC-AUDIO-NOTICES.zh-CN.md licenses/PUBLIC-AUDIO-SOURCES.json licenses/OPEN-SOURCE-NOTICES.txt artifacts/legal/public-audio scripts/legal/verify-public-audio.mjs src/common/types/public_audio.d.ts src/renderer/services/publicAudio src/renderer/views/Home/components/PublicAudio.vue build-config/build-pack.js tests/unit/public-audio
git commit -m "feat: add verified public audio discovery"
```

## Task 7: 稳定底部播放器、长文本和列表性能

**Files:**
- Create: `tests/unit/layout/player-bar-contract.test.ts`
- Create: `tests/unit/list/virtualized-list.test.ts`
- Modify: `src/renderer/components/layout/PlayBar/index.vue`
- Modify: `src/renderer/components/layout/PlayBar/ControlBtns.vue`
- Modify: `src/renderer/components/base/VirtualizedList.vue`
- Modify: `src/renderer/assets/styles/layout.less`
- Modify: `src/renderer/assets/styles/animate.less`

- [ ] **Step 1: 写入布局与虚拟列表测试**

断言播放条有稳定 CSS 高度、三段 minmax 布局、长标题省略和核心控制固定尺寸。提取虚拟列表计算为纯函数，测试 10,000 项下可见区、overscan、列表变更和滚动边界。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/layout/player-bar-contract.test.ts tests/unit/list/virtualized-list.test.ts`

Expected: FAIL，当前虚拟列表没有独立可测的窗口计算和 overscan。

- [ ] **Step 3: 重构虚拟列表**

创建 `src/renderer/components/base/virtualizedListMath.ts`，导出 `getVisibleRange`。渲染上下各 4 行 overscan；每帧最多更新一次；取消组件内的 `console.log`；ResizeObserver 触发时重算，卸载时断开。

- [ ] **Step 4: 重构底部播放器**

使用稳定 grid tracks：歌曲信息 `minmax(180px, 1fr)`、控制区固定最小宽度、工具区 `minmax(160px, 1fr)`。在窄窗口隐藏专辑、音质文字等次要内容，保留播放、进度、音量、歌词和队列。

- [ ] **Step 5: 运行聚焦测试**

Run: `npx vitest run tests/unit/layout/player-bar-contract.test.ts tests/unit/list/virtualized-list.test.ts`

Expected: PASS。

- [ ] **Step 6: 运行阶段回归**

```powershell
npm test
npm run lint
npm run build
```

Expected: 全部退出码 0。

- [ ] **Step 7: 提交基础体验**

```powershell
git add src/renderer/components/base src/renderer/components/layout/PlayBar src/renderer/assets/styles tests/unit/layout tests/unit/list
git commit -m "refactor: polish core playback and list ergonomics"
```
