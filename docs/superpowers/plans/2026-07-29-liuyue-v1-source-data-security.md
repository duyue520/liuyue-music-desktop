# Liuyue v1 Source Center, Data, and Security Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将现有自定义音源弹窗升级为可诊断的独立音源中心，并完成沙箱、网络边界、开放 API 鉴权、数据快照、迁移恢复、安装/便携目录隔离和安全模式。

**Architecture:** 音源脚本导入后压缩保存为不可变本地快照，并记录 SHA-256、来源和风险提示；沙箱 preload 只暴露白名单 API，网络、加密与压缩能力通过主进程受控 IPC 完成；开放 API 使用 Bearer token、速率限制和明确 CORS；`BackupService` 在迁移前创建版本化快照并保留最近 7 个。

**Tech Stack:** Electron sandbox、Node.js crypto/fs/http、Vue 3、TypeScript、Vitest、现有 Store/IPC/worker 架构。

---

## Task 1: 扩展音源元数据、哈希与不可变快照

**Files:**
- Create: `tests/unit/source-center/source-metadata.test.ts`
- Modify: `src/common/types/user_api.d.ts`
- Modify: `src/main/modules/userApi/utils.ts`
- Modify: `src/main/modules/userApi/index.ts`
- Modify: `src/renderer/store/index.ts`

- [ ] **Step 1: 写入元数据测试**

`UserApiInfo` 增加：

```ts
interface UserApiSnapshotMeta {
  sha256: string
  importedAt: number
  importKind: 'file' | 'url'
  importLocation: string
  enabled: boolean
  lastHealthCheckAt: number | null
  lastLatencyMs: number | null
  lastError: string
}
```

测试 SHA-256 为 64 位小写十六进制；相同原始脚本得到相同哈希；重复哈希拒绝导入；导入失败不改变旧列表；旧记录通过迁移守卫后默认 `enabled: false`；迁移抛错时由 Foundation Task 0 的快照恢复原字节。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/source-center/source-metadata.test.ts`

Expected: FAIL，当前元数据没有哈希和健康状态。

- [ ] **Step 3: 实现版本化存储**

保存结构：

```ts
{ version: 2, userApis: UserApiInfoFull[] }
```

哈希在压缩前对 UTF-8 原文计算。迁移旧数组格式时必须调用 `runMigrationWithSnapshot`，保留脚本和展示字段，但默认停用并要求用户重新确认；禁止在快照完成前通过 `saveData()` 写回新结构。

- [ ] **Step 4: 修复删除和重复判断**

删除逻辑只按 ID 过滤，不修改调用方 `ids`；重复判断比较 SHA-256，不比较压缩字符串；写入失败时内存列表回滚。

- [ ] **Step 5: 运行元数据测试**

Run: `npx vitest run tests/unit/source-center/source-metadata.test.ts`

Expected: PASS。

- [ ] **Step 6: 提交音源快照模型**

```powershell
git add src/common/types/user_api.d.ts src/main/modules/userApi src/renderer/store/index.ts tests/unit/source-center/source-metadata.test.ts
git commit -m "feat: store immutable source snapshots"
```

## Task 2: 增加网址下载导入和风险扫描

**Files:**
- Create: `tests/unit/source-center/source-import.test.ts`
- Create: `src/main/modules/userApi/importSource.ts`
- Create: `src/main/modules/userApi/riskScan.ts`
- Modify: `src/common/ipcNames.ts`
- Modify: `src/renderer/utils/ipc.ts`
- Modify: `src/main/modules/userApi/index.ts`

- [ ] **Step 1: 写入导入与风险测试**

测试：

- 只接受 `https:`；本地开发 fixture 可显式允许 `http://127.0.0.1`。
- 最多 3 次重定向，每次仍校验协议。
- 每次请求和重定向前解析 DNS，并拒绝 IPv4/IPv6 loopback、RFC1918、CGNAT、link-local、ULA、unspecified 和 multicast 地址。
- 自定义 lookup 将已批准 IP 固定到该连接，并验证 socket 的 `remoteAddress`，防止 DNS rebinding。
- 超时 10 秒，响应体上限 2MB。
- 非 JavaScript MIME 仍可解析，但显示风险提示。
- 扫描 `eval`、`Function`、混淆长行、动态 URL、Cookie、WebSocket 和远程更新声明并返回提示。
- 扫描结果只作提示，不显示“安全认证”。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/source-center/source-import.test.ts`

Expected: FAIL，导入模块不存在。

- [ ] **Step 3: 实现受限下载器**

`downloadSourceSnapshot(url, signal)` 使用 `undici`，限制协议、重定向、DNS/IP、超时和最大响应体。用户代理只在用户明确配置后使用；即使使用代理，目标 URL 主机仍先执行私网地址检查。下载完成后把原文传给现有 import；运行时永不再次访问原 URL。

- [ ] **Step 4: 实现静态风险提示**

`scanSourceRisk(script)` 返回 `{ code, severity, message, evidenceLine }[]`，证据只包含最多 120 字符，不回显敏感 Cookie。导入确认界面必须先展示能力和风险。

- [ ] **Step 5: 暴露明确 IPC**

只新增 `import_user_api_url`，参数 `{ url }`，返回下载后的 `ImportUserApi` 和风险列表。不得增加任意 URL fetch IPC。

- [ ] **Step 6: 运行导入测试**

Run: `npx vitest run tests/unit/source-center/source-import.test.ts`

Expected: PASS。

- [ ] **Step 7: 提交网址导入**

```powershell
git add src/main/modules/userApi src/common/ipcNames.ts src/renderer/utils/ipc.ts tests/unit/source-center/source-import.test.ts
git commit -m "feat: add reviewed source snapshot imports"
```

## Task 3: 强化音源沙箱和受控网络桥接

**Files:**
- Create: `tests/integration/source-center/sandbox-contract.test.ts`
- Create: `src/main/modules/userApi/networkBridge.ts`
- Create: `src/main/modules/userApi/utilityBridge.ts`
- Modify: `src/main/modules/userApi/main.ts`
- Modify: `src/main/modules/userApi/renderer/preload.js`
- Modify: `src/main/modules/userApi/rendererEvent/rendererEvent.ts`
- Modify: `src/main/modules/userApi/rendererEvent/name.js`

- [ ] **Step 1: 写入沙箱静态契约**

断言 BrowserWindow 配置精确包含：

```ts
contextIsolation: true
sandbox: true
nodeIntegration: false
nodeIntegrationInWorker: false
webgl: false
images: false
```

断言 deny navigation、redirect、webview、window open、permission request；preload 不导入 `needle`、`fs`、`child_process` 或暴露 `ipcRenderer`。

- [ ] **Step 2: 写入网络桥接集成测试**

本地 fixture server 覆盖：

- 10 秒超时。
- 默认最大正文 8MB，音源响应可按 action 降到更小。
- 取消请求后 socket 关闭。
- 拒绝 `file:`、`data:`、`javascript:`、IPv4/IPv6 loopback、RFC1918、CGNAT、link-local、ULA、unspecified 和 multicast 地址；每次重定向重新校验并固定已解析 IP，socket 地址必须命中批准集合；测试 fixture 通过专用测试开关放行。
- 记录每个音源已经访问的公共域名并允许用户清空；新域名首次出现时进入诊断记录，不自动扩大到私网。
- 响应头只返回白名单字段。

- [ ] **Step 3: 运行测试并确认失败**

Run:

```powershell
npx vitest run tests/integration/source-center/sandbox-contract.test.ts
```

Expected: FAIL，当前 `sandbox: false` 且 preload 承担过多 Node 能力。

- [ ] **Step 4: 移动 Node 能力到主进程**

`networkBridge.ts` 实现白名单异步 request/cancel；`utilityBridge.ts` 实现已有 AES、RSA、随机字节、MD5、inflate/deflate 和 Buffer 转换。为了保持现有音源协议中同步工具函数的签名，utility bridge 使用逐操作命名的窄 `sendSync` channel，输入输出各限制为 2MB；禁止通用方法名、任意 channel 或任意文件访问。每个 IPC handler 必须验证 `event.sender === activeSourceWindow.webContents` 和 source ID；失效窗口、主窗口或其他 renderer 调用一律拒绝。每个网络请求带 source ID 与 request key，只接受当前启用音源，结果大小受限。

- [ ] **Step 5: 缩小 sandbox preload**

preload 只使用 Electron sandbox 允许的 API，向脚本暴露兼容的 `lx` 对象；所有 Node 能力通过明确 channel `invoke`。不要暴露通用 channel 名或任意参数透传。

- [ ] **Step 6: 强化窗口会话**

音源窗口使用独立 partition；关闭时清理缓存、认证与存储；崩溃时移除监听器。权限 handler 对所有来源返回 false，不对非目标 webContents 放行。

- [ ] **Step 7: 运行沙箱和网络测试**

Run: `npx vitest run tests/integration/source-center`

Expected: PASS。

- [ ] **Step 8: 提交沙箱强化**

```powershell
git add src/main/modules/userApi tests/integration/source-center
git commit -m "security: sandbox custom source execution"
```

## Task 4: 实现健康检查、自动停用与本地回退

**Files:**
- Create: `tests/unit/source-center/source-health.test.ts`
- Create: `src/main/modules/userApi/health.ts`
- Modify: `src/main/modules/userApi/index.ts`
- Modify: `src/main/modules/userApi/rendererEvent/rendererEvent.ts`
- Modify: `src/renderer/core/music/index.ts`
- Modify: `src/renderer/store/index.ts`

- [ ] **Step 1: 写入健康状态机测试**

测试：

- 初始化 12 秒未完成为 timeout。
- 手动健康检查记录时间和 latency。
- 连续 3 次请求失败自动停用当前源。
- 成功请求将连续失败计数清零。
- 自动停用后当前播放本地文件不受影响，在线歌曲给出重试/切源/本地内容/日志动作。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/source-center/source-health.test.ts`

Expected: FAIL，健康状态机不存在。

- [ ] **Step 3: 实现健康状态机与 watchdog**

使用注入时钟和纯 reducer 保存 initializing/healthy/degraded/disabled。BrowserWindow 的 `render-process-gone`、`unresponsive` 和初始化 timeout 进入同一失败路径。

- [ ] **Step 4: 接入播放回退**

在线 URL 获取失败时不清空当前本地播放队列；错误对象包括 actions。禁止自动选择未经用户启用的其他音源。

- [ ] **Step 5: 运行健康测试**

Run: `npx vitest run tests/unit/source-center/source-health.test.ts`

Expected: PASS。

- [ ] **Step 6: 提交健康检查**

```powershell
git add src/main/modules/userApi src/renderer/core/music/index.ts src/renderer/store/index.ts tests/unit/source-center/source-health.test.ts
git commit -m "feat: add source health and local fallback"
```

## Task 5: 构建独立音源中心页面

**Files:**
- Create: `tests/unit/source-center/source-center-ui.test.ts`
- Create: `src/renderer/views/SourceCenter/components/SourceCard.vue`
- Create: `src/renderer/views/SourceCenter/components/ImportSourceModal.vue`
- Create: `src/renderer/views/SourceCenter/components/SourceHealthBadge.vue`
- Create: `src/renderer/views/SourceCenter/components/SourceDiagnostics.vue`
- Modify: `src/renderer/views/SourceCenter/index.vue`
- Modify: `src/renderer/views/Setting/components/UserApiModal.vue`
- Modify: `src/renderer/views/Setting/index.vue`
- Modify: `src/lang/zh-cn.json`
- Modify: `src/lang/zh-tw.json`
- Modify: `src/lang/en-us.json`

- [ ] **Step 1: 写入 UI 契约测试**

断言卡片显示名称、版本、作者、说明、SHA-256、导入来源、启用状态、最近检查、响应时间和最后错误；按钮覆盖导入文件、导入网址、启停、切换、删除、健康检查和诊断；当脚本发出更新提示时显示新版本、更新日志和“审查新快照”，不静默替换；不显示“官方”“安全认证”或收费词。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/source-center/source-center-ui.test.ts`

Expected: FAIL，独立页面尚未实现。

- [ ] **Step 3: 实现导入流程**

文件和 URL 使用同一确认 modal：先解析元数据与风险，再由用户确认保存。失败时保留当前源并显示具体错误。删除使用二次确认但不恐吓。

- [ ] **Step 4: 实现状态与空状态**

无音源时显示导入文件和导入 URL 两个动作，并明确“流月不内置第三方音源”。健康检查中按钮显示 spinner 但保持稳定宽度。

- [ ] **Step 5: 收敛旧设置入口**

`UserApiModal.vue` 只保留迁移跳转或删除；设置“音源”分组跳转独立页面，不维护第二套管理状态。

- [ ] **Step 6: 实现用户批准的音源更新**

更新提示只保存候选 URL 和日志。用户点击后重新经过 URL 下载、风险扫描、SHA-256 展示和确认；新快照使用新 ID 暂存，健康检查成功后才切换，旧快照保留到用户确认删除。失败时继续使用旧快照。

- [ ] **Step 7: 运行 UI 测试**

Run: `npx vitest run tests/unit/source-center/source-center-ui.test.ts`

Expected: PASS。

- [ ] **Step 8: 提交音源中心**

```powershell
git add src/renderer/views/SourceCenter src/renderer/views/Setting src/lang tests/unit/source-center/source-center-ui.test.ts
git commit -m "feat: build transparent source center"
```

## Task 6: 为开放 API 增加 token、速率限制和 LAN 确认

**Files:**
- Create: `tests/integration/open-api/auth.test.ts`
- Create: `src/main/modules/openApi/auth.ts`
- Create: `src/main/modules/openApi/rateLimit.ts`
- Modify: `src/common/types/open_api.d.ts`
- Modify: `src/main/modules/openApi/index.ts`
- Modify: `src/renderer/views/Setting/components/SettingOpenAPI.vue`
- Modify: `src/renderer/core/useApp/useOpenAPI.ts`
- Modify: `src/common/defaultSetting.ts`
- Modify: `src/common/types/app_setting.d.ts`

- [ ] **Step 1: 写入开放 API 集成测试**

使用随机端口测试：

- 默认未启动。
- 无 token 返回 401，错误 token 返回 403，正确 Bearer token 返回 200。
- 每 IP 每 10 秒最多 60 次，超限返回 429 和 `Retry-After`。
- 默认只允许 `Origin: null`、无 Origin 和用户配置的明确 Origin；不再返回 `Access-Control-Allow-Origin: *`。
- token 可撤销并重生，旧 token 立即失效。
- `bindLan` 未带一次性确认 nonce 时拒绝启动。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/integration/open-api/auth.test.ts`

Expected: FAIL，当前 API 无鉴权且 CORS 为 `*`。

- [ ] **Step 3: 实现 token 管理**

首次启用时用 `randomBytes(32).toString('base64url')` 生成 token，只在主进程存储。设置页默认遮挡，只提供复制、重生和关闭。

- [ ] **Step 4: 实现请求鉴权与速率限制**

所有路由先验证 Bearer token，再进入 action。OPTIONS 只回复允许的方法/头；请求体和 URL 长度有限制；不记录 token。

- [ ] **Step 5: 实现 LAN 单独确认**

用户打开 LAN 开关时显示监听地址和风险摘要；确认后主进程签发一次性 nonce，只用于一次启动。关闭服务时清除 nonce。

- [ ] **Step 6: 运行开放 API 测试**

Run: `npx vitest run tests/integration/open-api/auth.test.ts`

Expected: PASS。

- [ ] **Step 7: 提交开放 API 安全**

```powershell
git add src/main/modules/openApi src/common/types/open_api.d.ts src/common/defaultSetting.ts src/common/types/app_setting.d.ts src/renderer/views/Setting/components/SettingOpenAPI.vue src/renderer/core/useApp/useOpenAPI.ts tests/integration/open-api
git commit -m "security: authenticate the local open api"
```

## Task 7: 移除客户端补丁并改为外部 GitHub Release 更新

**Files:**
- Create: `tests/integration/update/external-update.test.ts`
- Create: `src/main/modules/update/externalUpdate.ts`
- Modify: `src/main/modules/winMain/index.ts`
- Delete: `src/main/modules/winMain/autoUpdate.ts`
- Modify: `src/renderer/core/useApp/useUpdate.ts`
- Modify: `src/renderer/components/layout/UpdateModal.vue`
- Modify: `src/renderer/utils/ipc.ts`
- Modify: `src/common/ipcNames.ts`
- Modify: `src/renderer/views/Setting/components/SettingUpdate.vue`
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: 写入外部更新集成测试**

使用注入的本地 release fixture 测试：

- 只请求 `duyue520/liuyue-music-desktop` 的最新 Release 元数据。
- 新版本只返回版本号、说明和 HTTPS Release URL。
- 只有用户点击“打开 GitHub Release”才调用 `shell.openExternal`。
- 检查失败只更新非阻断状态，不暂停播放、不弹出下载错误。
- 产品代码中不存在 `downloadUpdate`、`quitAndInstall`、`autoUpdater` 和更新包写入。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/integration/update/external-update.test.ts`

Expected: FAIL，现有代码仍注册 electron-updater 下载和安装。

- [ ] **Step 3: 删除自动下载与安装通道**

删除 `autoUpdate.ts`，从 winMain 注册和 IPC 移除 check/download/install/progress channels。运行 `npm uninstall electron-updater`，同步更新 lockfile。保留版本比较和“忽略此版本”纯 UI 能力。

- [ ] **Step 4: 实现外部 Release 检查**

`externalUpdate.ts` 用 8 秒超时读取 GitHub Releases API，验证 `html_url` 主机为 `github.com` 且仓库路径匹配。返回结构化状态；打开外链前再次验证 URL。不得下载资产或调用安装器。

- [ ] **Step 5: 更新界面**

UpdateModal 和设置页只显示“已是最新版本”“发现新版本”“检查失败”和“打开 GitHub Release”。播放期间检查失败不抢焦点；自动检查默认每天最多一次。

- [ ] **Step 6: 运行外部更新测试和残留扫描**

```powershell
npx vitest run tests/integration/update/external-update.test.ts
Get-ChildItem src -Recurse -Include *.ts,*.js,*.vue | Select-String -Pattern 'quitAndInstall|downloadUpdate|autoUpdater'
```

Expected: 测试 PASS，残留扫描为空。

- [ ] **Step 7: 提交外部更新**

```powershell
git add -A
git commit -m "refactor: use external github release updates"
```

## Task 8: 实现版本化快照、七份保留和恢复

**Files:**
- Create: `tests/integration/backup/backup-service.test.ts`
- Modify: `src/main/modules/backup/index.ts`
- Modify: `src/main/modules/backup/manifest.ts`
- Modify: `src/main/modules/backup/atomicFs.ts`
- Modify: `src/main/modules/index.ts`
- Modify: `src/main/utils/store.ts`
- Modify: `src/main/worker/dbService/db.ts`
- Modify: `src/main/worker/dbService/index.ts`
- Modify: `src/common/ipcNames.ts`
- Modify: `src/renderer/utils/ipc.ts`
- Modify: `src/renderer/views/Setting/components/SettingBackup.vue`

- [ ] **Step 1: 写入快照集成测试**

在临时目录测试：

- 快照 manifest 包含 schemaVersion、appVersion、createdAt 和文件 SHA-256。
- 第 8 个自动快照创建后只保留最近 7 个自动快照，手动导出不被删除。
- 写入失败不替换原文件。
- 恢复前自动创建 rollback 快照。
- 损坏哈希拒绝恢复。
- 同一迁移执行两次结果相同。
- 任一设置、数据库或音源 schema 迁移失败时自动恢复升级前快照，并以安全模式继续。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/integration/backup/backup-service.test.ts`

Expected: FAIL，BackupService 不存在。

- [ ] **Step 3: 提取原子文件 helper**

扩展 Foundation Task 0 的 `atomicFs.ts`：在同目录写 `.tmp`、flush、rename；Windows 目标存在时使用备份交换，失败时还原。所有关键 JSON 和数据库迁移都使用该 helper，不建立第二套原子写入。

- [ ] **Step 4: 实现快照服务**

快照覆盖设置、列表数据库、统计、音源、主题、歌词偏移和窗口状态。路径固定为 `<data>/snapshots/auto/<timestamp>` 与 `<data>/snapshots/manual/<timestamp>`。SQLite 列表数据库必须通过 DB worker 的 `backupDatabase` API 产生一致副本；恢复时先停止 renderer 数据访问并关闭 worker/database，原子替换数据库后再重建 worker，禁止直接复制打开的 WAL 文件。

- [ ] **Step 5: 更新备份 UI**

显示最近快照、创建手动快照、导出、导入、校验和恢复。恢复明确提示将重启；任何失败都保留当前数据并展示日志位置。

- [ ] **Step 6: 运行快照测试**

Run: `npx vitest run tests/integration/backup/backup-service.test.ts`

Expected: PASS。

- [ ] **Step 7: 提交备份服务**

```powershell
git add src/main/modules/backup src/main/modules/index.ts src/main/utils/store.ts src/common/ipcNames.ts src/renderer/utils/ipc.ts src/renderer/views/Setting/components/SettingBackup.vue tests/integration/backup
git commit -m "feat: add versioned local data snapshots"
```

## Task 9: 隔离安装版/便携版数据并加入安全模式

**Files:**
- Create: `tests/integration/data-path/data-path.test.ts`
- Create: `tests/integration/data-path/safe-mode.test.ts`
- Create: `src/main/utils/dataPath.ts`
- Create: `src/main/modules/safeMode/index.ts`
- Modify: `src/main/modules/safeMode/state.ts`
- Modify: `src/main/app.ts`
- Modify: `src/main/index.ts`
- Modify: `src/main/modules/index.ts`
- Modify: `src/renderer/core/useApp/index.ts`
- Modify: `src/renderer/router.ts`

- [ ] **Step 1: 写入数据路径测试**

测试：

```ts
resolveDataPath({ portable: false, appData: 'C:\\Users\\u\\AppData\\Roaming' })
// -> C:\Users\u\AppData\Roaming\liuyue-music-desktop

resolveDataPath({ portable: true, executableDir: 'D:\\Liuyue' })
// -> D:\Liuyue\portable
```

拒绝磁盘根、用户主目录和空路径作为可删除安装目录。

- [ ] **Step 2: 写入安全模式测试**

连续 3 次启动在 60 秒内未写入 healthy marker 时，下次启动进入 safe mode；安全模式禁用自定义音源和 Three.js/enhanced，路由到设置诊断页；成功运行 60 秒后重置失败计数。

- [ ] **Step 3: 运行测试并确认失败**

Run: `npx vitest run tests/integration/data-path`

Expected: FAIL，路径 resolver 和安全模式不存在。

- [ ] **Step 4: 实现数据路径**

安装版在 Electron ready 前设置 `app.setPath('userData', resolvedPath)`；便携版依据 electron-builder 的 portable 环境变量和 executableDir。两个模式写入各自 marker，绝不互相迁移。

- [ ] **Step 5: 实现安全模式**

主进程把 `{ enabled, reason }` 通过现有 env params 传给 renderer；`useApp` 在安全模式不启动 userApi 和重型舞台，并打开 `/setting?name=SettingDiagnostics`。

- [ ] **Step 6: 运行路径和安全模式测试**

Run: `npx vitest run tests/integration/data-path`

Expected: PASS。

- [ ] **Step 7: 提交数据路径和安全模式**

```powershell
git add src/main/utils/dataPath.ts src/main/modules/safeMode src/main/app.ts src/main/index.ts src/main/modules/index.ts src/renderer/core/useApp/index.ts src/renderer/router.ts tests/integration/data-path
git commit -m "feat: isolate data paths and add safe mode"
```

## Task 10: 重组设置并完成安全阶段回归

**Files:**
- Create: `tests/unit/settings/settings-groups.test.ts`
- Create: `src/renderer/views/Setting/settingSearch.ts`
- Create: `src/renderer/views/Setting/components/SettingAppearance.vue`
- Create: `src/renderer/views/Setting/components/SettingPrivacy.vue`
- Create: `src/renderer/views/Setting/components/SettingDiagnostics.vue`
- Modify: `src/renderer/views/Setting/index.vue`
- Modify: `src/lang/zh-cn.json`
- Modify: `src/lang/zh-tw.json`
- Modify: `src/lang/en-us.json`

- [ ] **Step 1: 写入设置分组测试**

断言十组固定顺序：常规、播放、外观与主题、歌词与桌面歌词、音源、本地音乐与下载、快捷键、数据与隐私、开放 API、关于与更新。关键字搜索返回匹配设置；每组有恢复默认 action；二元项不使用文本按钮。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/settings/settings-groups.test.ts`

Expected: FAIL，当前设置仍为 16 个旧分组且没有搜索。

- [ ] **Step 3: 重组设置**

复用现有设置组件内容，不复制状态。`settingSearch.ts` 使用中文关键词、别名和组件 ID 建索引。恢复默认只传该组允许的键。

- [ ] **Step 4: 加入隐私和诊断页**

隐私页说明统计只存本地、音源脚本独立运行、开放 API 状态；诊断页显示 stage renderer/level/FPS、数据路径、安全模式、音源状态和日志目录，不显示 token。

- [ ] **Step 5: 运行设置测试与安全回归**

```powershell
npx vitest run tests/unit/settings tests/unit/source-center tests/integration/source-center tests/integration/open-api tests/integration/backup tests/integration/data-path
npm run lint
npm run build
```

Expected: 全部退出码 0。

- [ ] **Step 6: 提交设置重组**

```powershell
git add src/renderer/views/Setting src/lang/zh-cn.json tests/unit/settings
git commit -m "refactor: organize liuyue settings and diagnostics"
```
