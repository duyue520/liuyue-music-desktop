# Liuyue v1 QA, Packaging, and GitHub Release Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 对 v1 的全部功能、视觉、性能、数据和安装行为进行可重复验证，生成 Windows 10/11 x64 安装版与便携版，推送源码并发布可公开下载的 `v1.0.0`。

**Architecture:** Vitest 覆盖纯逻辑和主进程集成，Playwright Electron 覆盖真实应用流程、视口、Canvas/WebGL 和键盘操作；发布脚本把所有门串联为 `verify:release`；GitHub Actions 只构建 Windows x64 Setup/Portable，生成 SHA-256 并上传 Release。

**Tech Stack:** Vitest、Playwright Electron、PowerShell、Webpack、electron-builder、GitHub Actions、GitHub CLI。

---

## Task 1: 建立确定性 E2E fixture 和应用驱动器

**Files:**
- Create: `tests/unit/fixtures/audio-fixture.test.ts`
- Create: `tests/unit/fixtures/library-fixture.test.ts`
- Create: `tests/fixtures/createAudioFixture.ts`
- Create: `tests/fixtures/createLibraryFixture.ts`
- Modify: `tests/e2e/helpers/electronApp.ts`
- Create: `tests/e2e/helpers/resetAppData.ts`
- Create: `tests/e2e/app-startup.spec.ts`
- Modify: `package.json`

- [ ] **Step 1: 写入 fixture 单元测试**

生成 3 秒单声道 WAV，不下载任何音乐；生成 10,000 条虚拟本地歌曲元数据但不创建 10,000 个音频文件。测试 WAV 头、时长、唯一 ID、长中英文标题和缺失封面条目。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/fixtures`

Expected: FAIL，fixture 工具不存在。

- [ ] **Step 3: 实现 fixture 工具**

所有文件写入系统临时目录，并返回清理函数。E2E 每个 worker 使用独立 `LIUYUE_E2E_DATA_PATH`，禁止读取用户真实 `%APPDATA%`。

- [ ] **Step 4: 实现 Electron 驱动器**

`launchLiuyue` 复用 `playwright.config.ts` 的 globalSetup 已生成的生产构建，绝不在单个测试内重建或删除 `dist/build`。它使用 `_electron.launch({ args: ['dist/main.js'] })`，注入 `LIUYUE_E2E=1`、独立测试数据路径和明确测试开关。返回 firstWindow、app、dataPath 和 cleanup；整个套件保持 `workers: 1`，除非以后实现可证明安全的单实例测试绕过。

- [ ] **Step 5: 写入启动测试**

覆盖首次 4 秒协议、第二次启动不再出现、默认 `/home`、无需登录、无网络空首页的扫描/导入动作和退出后无残留进程。

- [ ] **Step 6: 运行启动 E2E**

Run: `npm run test:e2e -- tests/e2e/app-startup.spec.ts`

Expected: PASS。

- [ ] **Step 7: 提交 E2E 基础设施**

```powershell
git add tests/fixtures tests/e2e package.json
git commit -m "test: add isolated electron e2e harness"
```

## Task 2: 自动化核心用户流程

**Files:**
- Create: `tests/e2e/local-library.spec.ts`
- Create: `tests/e2e/playlists.spec.ts`
- Create: `tests/e2e/lyrics-and-playback.spec.ts`
- Create: `tests/e2e/source-center.spec.ts`
- Create: `tests/e2e/settings-backup.spec.ts`
- Create: `tests/e2e/open-api.spec.ts`
- Create: `tests/e2e/fullscreen.spec.ts`

- [ ] **Step 1: 编写本地音乐和列表流程**

覆盖扫描文件夹、添加文件、重复提示、失败路径、播放/暂停/seek/音量、收藏、创建歌单、拖动排序、删除列表项不删除磁盘文件、公共音频在播放按钮旁显示创作者/许可证/来源链接、退出恢复队列但不自动播放。

- [ ] **Step 2: 编写歌词和全屏流程**

覆盖同名 LRC、自定义歌词导入、偏移、翻译/逐字开关、桌面歌词入口、F11、Esc、工具栏全屏、最大化/恢复和长文本布局。

- [ ] **Step 3: 编写音源中心流程**

只使用仓库内无网络 fixture script。覆盖文件/URL 快照导入、风险确认、哈希、启停、健康检查、超时、崩溃自动停用和本地播放不受影响。

- [ ] **Step 4: 编写设置、备份与 API 流程**

覆盖设置搜索、主题切换、分组恢复默认、快照创建/校验/恢复、API token 鉴权/重生/关闭和 LAN 未确认拒绝。

- [ ] **Step 5: 运行核心流程**

```powershell
npm run test:e2e -- tests/e2e/local-library.spec.ts tests/e2e/playlists.spec.ts tests/e2e/lyrics-and-playback.spec.ts tests/e2e/source-center.spec.ts tests/e2e/settings-backup.spec.ts tests/e2e/open-api.spec.ts tests/e2e/fullscreen.spec.ts
```

Expected: 全部通过；失败时保留 trace、截图和应用日志。

- [ ] **Step 6: 提交核心 E2E**

```powershell
git add tests/e2e
git commit -m "test: cover liuyue core user journeys"
```

## Task 3: 建立五视口与 150% 缩放视觉验收

**Files:**
- Create: `tests/e2e/visual-regression.spec.ts`
- Create: `tests/e2e/helpers/visualAssertions.ts`
- Create: `tests/e2e/__snapshots__/.gitkeep`
- Create: `artifacts/qa/v1.0.0/screenshots/.gitkeep`

- [ ] **Step 1: 定义固定矩阵**

视口：

```ts
[
  { width: 1024, height: 640, launchArgs: [] },
  { width: 1366, height: 768, launchArgs: [] },
  { width: 1920, height: 1080, launchArgs: [] },
  { width: 2560, height: 1440, launchArgs: [] },
  { width: 1280, height: 800, launchArgs: ['--force-device-scale-factor=1.5'] },
]
```

Electron 窗口通过 BrowserWindow/Playwright 调整到目标宽高；150% 用启动参数创建独立应用实例，不能把不存在的 `scaleFactor` 当作 `page.setViewportSize` 选项。

页面：空首页、有内容首页、本地列表、设置、音源中心、播放详情、队列和协议 modal。

- [ ] **Step 2: 实现重叠和溢出断言**

对导航、播放条、按钮、标题、歌词、modal 和队列读取 bounding boxes。核心控件之间不得相交；可滚动文本必须在容器内；按钮文字不得截断。

- [ ] **Step 3: 实现主题对比度检查**

覆盖默认深色、默认浅色、五套新主题和用户自定义背景。正文目标 WCAG 4.5:1，大字 3:1；不合格时调整遮罩/文本令牌，不为单页写硬编码颜色。

- [ ] **Step 4: 生成基线并人工查看**

Run:

```powershell
npm run test:e2e -- tests/e2e/visual-regression.spec.ts --update-snapshots
```

逐张使用 `view_image` 查看。重点检查主题是否一色到底、卡片嵌套、文字重叠、错误裁切、空白 canvas 和破图。

- [ ] **Step 5: 运行视觉回归**

Run: `npm run test:e2e -- tests/e2e/visual-regression.spec.ts`

Expected: 所有矩阵通过，像素差在固定阈值内，结构断言无重叠。

- [ ] **Step 6: 提交视觉基线**

```powershell
git add tests/e2e/visual-regression.spec.ts tests/e2e/helpers/visualAssertions.ts tests/e2e/__snapshots__ artifacts/qa/v1.0.0/screenshots
git commit -m "test: add liuyue visual regression matrix"
```

## Task 4: 验证一万首列表、舞台帧率和资源稳定性

**Files:**
- Create: `tests/e2e/performance.spec.ts`
- Create: `tests/e2e/helpers/performanceProbe.ts`
- Create: `artifacts/qa/v1.0.0/performance.json`

- [ ] **Step 1: 测试一万首列表**

加载 10,000 条 fixture，测量首次可交互、连续滚动、搜索、选择和拖动排序。断言 DOM 行数不超过可见行加 8 行 overscan，滚动过程无未处理异常。

- [ ] **Step 2: 测试标准舞台帧耗**

在 1920×1080、standard 模式播放 fixture 30 秒，记录每帧耗时。断言中位 FPS `>= 55`、P95 frame cost `<= 25ms`。测试环境明显低于参考基线时记录硬件与结果并标记环境限制，但不得把门自动改绿。

- [ ] **Step 3: 测试自动增强与降级**

注入可控负载验证 2 秒降级、8 秒恢复和 15 秒冷却；删除负载后画面恢复增强但不重建歌词/播放器。

- [ ] **Step 4: 测试隐藏和 100 次切歌**

隐藏窗口后 2 秒内 RAF 计数停止。连续切换 100 首，断言活跃纹理、Canvas、ResizeObserver、事件监听器和 frame callback 回到稳定上限；内存不出现单调增长。稳定播放 5 分钟后的主进程与所有子进程工作集总和必须不超过 650MB；超限时自动保存 heap/资源快照并使测试失败。

- [ ] **Step 5: 保存性能证据**

将硬件、Electron 版本、视口、DPR、中位 FPS、P95、峰值内存、进程树工作集和资源计数写入 `performance.json`。正式发布门必须在四核、8GB、Intel UHD 620 或同等级集显、1080p 的参考机执行一次；其他机器结果只作补充，不能代替参考机门。

- [ ] **Step 6: 运行性能测试**

Run: `npm run test:e2e -- tests/e2e/performance.spec.ts`

Expected: 所有硬门通过；若不通过，先使用 performance trace 和资源计数定位，不直接降低效果或阈值。

- [ ] **Step 7: 提交性能测试**

```powershell
git add tests/e2e/performance.spec.ts tests/e2e/helpers/performanceProbe.ts artifacts/qa/v1.0.0/performance.json
git commit -m "test: verify liuyue stage performance"
```

## Task 5: 加入安装、便携和卸载安全测试

**Files:**
- Create: `tests/packaging/build-config.test.ts`
- Create: `tests/packaging/install-smoke.ps1`
- Create: `tests/packaging/portable-smoke.ps1`
- Create: `tests/packaging/uninstall-safety.test.ts`
- Create: `tests/packaging/uninstall-safety.ps1`
- Create: `tests/packaging/nsis/uninstall-harness.nsi`
- Modify: `build-config/build-pack.js`
- Create: `resources/installer.nsh`

- [ ] **Step 1: 写入打包配置测试**

断言：

- 只发布 Windows x64 setup 和 portable。
- artifact 名为 `liuyue-v1.0.0-x64-Setup.exe` 与 `liuyue-v1.0.0-x64-portable.exe`。
- extraResources 包含 LICENSE、NOTICE、开源声明和公共音频清单，不含 payment。
- 安装/卸载名称、快捷方式和协议为流月/liuyue。

- [ ] **Step 2: 写入卸载路径测试**

在 `resources/installer.nsh` 定义实际 NSIS 宏并让测试 harness 直接 include 它。拒绝磁盘根、用户主目录、无 `.liuyue-install-marker`、包含未知顶层文件的目录；默认保留用户数据；只有用户显式勾选且 userData 目录 marker 匹配时才删除。TypeScript 测试只检查 builder/宏契约，不能代替实际宏执行。

- [ ] **Step 3: 运行测试并确认失败**

Run: `npx vitest run tests/packaging`

Expected: FAIL，旧配置仍包含其他平台/架构和商业 EULA/payment。

- [ ] **Step 4: 更新 electron-builder 配置**

移除 Linux/macOS/Win7 发布路径对 v1 工作流的影响；保留开发脚本兼容，但 `release:win:x64` 只打 setup + portable。在 `build-pack.js` 的 NSIS 配置中显式加入 `include: './resources/installer.nsh'`。中文用户须知不得覆盖 Apache 2.0 权利。

- [ ] **Step 5: 实现 smoke 脚本**

`install-smoke.ps1` 静默安装到临时目录、启动、验证窗口标题/进程/APPDATA、退出并卸载；`portable-smoke.ps1` 启动 portable、验证 `portable` 子目录并确认 APPDATA 未产生相同数据。`uninstall-safety.ps1` 编译并运行 `uninstall-harness.nsi`，逐一验证磁盘根、模拟用户主目录、缺少 marker、混合内容目录和用户数据未确认五个拒绝案例，再用真实安装 marker 验证允许案例。

- [ ] **Step 6: 运行打包测试**

```powershell
npx vitest run tests/packaging
npm run build
npm run pack:win:setup:x64
npm run pack:win:portable:x64
powershell -ExecutionPolicy Bypass -File tests/packaging/install-smoke.ps1
powershell -ExecutionPolicy Bypass -File tests/packaging/portable-smoke.ps1
powershell -ExecutionPolicy Bypass -File tests/packaging/uninstall-safety.ps1
```

Expected: 全部退出码 0。

- [ ] **Step 7: 提交打包安全**

```powershell
git add build-config resources/installer.nsh tests/packaging
git commit -m "build: harden liuyue windows packaging"
```

## Task 6: 重建 CI 和 GitHub Release 工作流

**Files:**
- Create: `.github/workflows/ci.yml`
- Create: `.github/workflows/release-windows.yml`
- Create: `scripts/release/generate-checksums.ps1`
- Create: `scripts/release/verify-artifacts.ps1`
- Delete: `.github/workflows/release.yml`
- Delete: `.github/workflows/build-test.yml`
- Delete: `.github/workflows/beta-pack.yml`
- Delete: `.github/workflows/publish-version-info.yml`
- Modify: `package.json`

- [ ] **Step 1: 写入 workflow 契约测试**

新增 `tests/packaging/workflow.test.ts`，断言 CI 触发 `main` push/PR，release 触发 `v*` tag 或手动 dispatch；Node 22；运行 test/lint/build/E2E；只上传两个 x64 EXE 和 SHA-256；不引用 BT_TOKEN、master/dev、Win7、macOS、Linux job 或上游 repository dispatch。旧 `beta-pack.yml` 与 `publish-version-info.yml` 必须删除。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/packaging/workflow.test.ts`

Expected: FAIL，当前工作流仍指向 master/dev 并构建多平台。

- [ ] **Step 3: 创建 CI workflow**

`ci.yml` 在 `windows-latest` 执行 `npm ci`、`npm test`、`npm run lint`、`npm run build` 和非视觉 E2E。缓存 npm/Electron，但不缓存用户数据。

- [ ] **Step 4: 创建发布 workflow**

`release-windows.yml` 先运行全部门，再打 setup/portable，执行校验脚本，生成 `SHA256SUMS.txt`，上传 artifact；tag 事件使用 `softprops/action-gh-release` 或 GitHub CLI 上传到同名 Release。

- [ ] **Step 5: 增加本地发布验证脚本**

`verify-artifacts.ps1` 校验文件名、PE x64、大小非零、版本资源、SHA-256 与清单一致，并拒绝额外 EXE/7z。

- [ ] **Step 6: 运行 workflow 测试**

Run: `npx vitest run tests/packaging/workflow.test.ts`

Expected: PASS。

- [ ] **Step 7: 提交 CI**

```powershell
git add .github/workflows scripts/release package.json tests/packaging/workflow.test.ts
git commit -m "ci: publish verified windows x64 releases"
```

## Task 7: 完成中文文档、许可和最终产品截图

**Files:**
- Modify: `README.md`
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `LICENSE`
- Modify: `NOTICE`
- Modify: `licenses/OPEN-SOURCE-NOTICES.txt`
- Modify: `licenses/LIUYUE-EULA.zh-CN.txt`
- Create: `docs/使用说明.zh-CN.md`
- Create: `docs/隐私说明.zh-CN.md`
- Create: `docs/音源中心说明.zh-CN.md`
- Create: `docs/开放API.zh-CN.md`
- Create: `docs/CHANGELOG.zh-CN.md`
- Create: `docs/releases/v1.0.0.zh-CN.md`
- Modify: `doc/images/liuyue-main.png`
- Create: `doc/images/liuyue-stage.png`
- Create: `doc/images/liuyue-source-center.png`

- [ ] **Step 1: 先将发布候选版本升为 1.0.0**

Run:

```powershell
npm version 1.0.0 --no-git-tag-version
npm test
npm run build
```

Expected: package 与 lockfile 均为 `1.0.0`；从此步骤开始的截图、安装包和 QA 证据都来自同一版本。

- [ ] **Step 2: 写入文档契约测试**

更新 smoke tests：README 只含中文产品说明；链接目标仓库 Releases；截图文件存在；Apache/NOTICE/上游归属存在；商业词残留为零；EULA 明确不限制 Apache 2.0 权利。

- [ ] **Step 3: 运行测试并确认失败**

Run: `npx vitest run tests/smoke`

Expected: FAIL，README、截图和用户须知尚未同步 v1。

- [ ] **Step 4: 从发布候选构建采集截图**

使用 Playwright 在 `1920×1080` 采集首页、沉浸舞台和音源中心。截图只能来自最终应用，不能使用设计稿；测试音频封面使用项目自有品牌占位。

- [ ] **Step 5: 更新中文文档**

文档覆盖安装/便携、扫描本地音乐、歌单/歌词、主题、舞台模式、音源风险、API token、备份恢复、安全模式和问题反馈。README 不再展示旧会员截图。

- [ ] **Step 6: 更新许可和依赖归属**

保留 Apache 2.0 原文、NOTICE 上游信息；增加 Three.js 与真正引入的兼容依赖；素材和公共音频分别链接清单。不要把 Apache LICENSE 改成自有封闭许可。

- [ ] **Step 7: 运行文档测试**

Run: `npx vitest run tests/smoke`

Expected: PASS。

- [ ] **Step 8: 提交版本、截图和文档**

```powershell
git add README.md package.json package-lock.json LICENSE NOTICE licenses docs doc/images tests/smoke
git commit -m "docs: prepare liuyue v1 public release"
```

## Task 8: 建立单命令发布门并执行完整验证

**Files:**
- Create: `scripts/verify-release.ps1`
- Create: `artifacts/qa/v1.0.0/qa-summary.zh-CN.md`
- Create: `artifacts/qa/v1.0.0/windows-10-smoke.zh-CN.md`
- Create: `artifacts/qa/v1.0.0/windows-11-smoke.zh-CN.md`
- Create: `artifacts/qa/v1.0.0/reference-performance.zh-CN.md`
- Modify: `package.json`

- [ ] **Step 1: 增加发布命令**

`package.json`：

```json
"verify:release": "powershell -ExecutionPolicy Bypass -File scripts/verify-release.ps1",
"release:win:x64": "npm run build && npm run pack:win:setup:x64 && npm run pack:win:portable:x64"
```

- [ ] **Step 2: 编写验证脚本**

按顺序执行：

1. `npm test`
2. `npm run lint`
3. `npm run build`
4. `npm run test:e2e`
5. `npm run release:win:x64`
6. 安装/便携 smoke
7. 生成 SHA-256
8. 验证 artifacts
9. 执行 `node scripts/legal/verify-public-audio.mjs`
10. 扫描商业残留、自动更新残留和未跟踪产品文件

任一步失败立即退出非零。摘要记录命令、时间、退出码、产物名和哈希。

- [ ] **Step 3: 执行完整发布门**

Run: `npm run verify:release`

Expected: 退出码 0，生成两个 EXE、`SHA256SUMS.txt` 和 QA 摘要。

- [ ] **Step 4: 检查产物**

```powershell
Get-ChildItem build\*.exe,build\SHA256SUMS.txt | Select-Object Name,Length
Get-FileHash build\*.exe -Algorithm SHA256
Get-Content build\SHA256SUMS.txt
```

Expected: 清单哈希与实际哈希一致，只有 Setup 与 Portable 两个 EXE。

- [ ] **Step 5: 在全新 Windows 10 与 Windows 11 环境验收**

分别使用全新本地用户/VM 安装 Setup 和运行 Portable，完成协议、首页、本地扫描、播放、歌词、主题、舞台、全屏、音源 fixture、备份、开放 API、退出恢复和卸载。记录 Windows edition/build、硬件、安装包 SHA-256、步骤结果和截图到两个 smoke 文档；两个环境的数据目录都必须保持隔离。

- [ ] **Step 6: 在参考性能机执行硬门**

在四核、8GB、Intel UHD 620 或同等级集显、1920×1080 机器运行 `tests/e2e/performance.spec.ts`。记录硬件证据、中位 FPS、P95、5 分钟进程树内存和 100 次切歌资源计数到 `reference-performance.zh-CN.md`。缺少该证据不得发布。

- [ ] **Step 7: 请求最终代码审查**

使用 `requesting-code-review` 审查 `origin/main...HEAD`。修复所有 P0/P1/P2，重新执行 `npm run verify:release`。

- [ ] **Step 8: 提交发布门证据**

```powershell
git add package.json scripts/verify-release.ps1 artifacts/qa/v1.0.0
git commit -m "test: certify liuyue v1 release candidate"
```

## Task 9: 合并、推送并创建 v1.0.0 Release

**Files:**
- Verify: `package.json`
- Verify: `package-lock.json`

- [ ] **Step 1: 确认候选版本已经是 1.0.0**

Run:

```powershell
node -p "require('./package.json').version"
npm test
npm run build
```

Expected: 输出 `1.0.0`，package 与 lockfile 一致，测试和构建通过。

- [ ] **Step 2: 最后一次执行完整发布门**

Run: `npm run verify:release`

Expected: 产物名包含 `v1.0.0`，全部验证通过。

- [ ] **Step 3: 合并到 main**

Run:

```powershell
git switch main
git pull --ff-only origin main
git merge --no-ff feat/liuyue-v1-complete-redesign -m "merge: liuyue v1.0.0 complete redesign"
```

Expected: 合并成功，无冲突；若远端有新提交，重新跑 `npm run verify:release`。

- [ ] **Step 4: 推送 main**

Run:

```powershell
git push origin main
```

Expected: GitHub `main` 指向本地合并提交。

- [ ] **Step 5: 创建并推送 tag**

Run:

```powershell
git tag -a v1.0.0 -m "流月音乐桌面版 v1.0.0"
git push origin v1.0.0
```

Expected: release workflow 启动。

- [ ] **Step 6: 验证 GitHub Release**

Run:

```powershell
$commit = git rev-list -n 1 v1.0.0
$runId = gh run list --workflow release-windows.yml --commit $commit --limit 1 --json databaseId --jq '.[0].databaseId'
gh run watch $runId --exit-status
gh release view v1.0.0 --json url,assets,body
```

Expected: Release 公开；assets 含 Setup EXE、Portable EXE 和 `SHA256SUMS.txt`；正文为 `docs/releases/v1.0.0.zh-CN.md`。

- [ ] **Step 7: 下载回验**

Run:

```powershell
$dir = Join-Path $env:TEMP 'liuyue-v1-release-check'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
gh release download v1.0.0 --dir $dir
& scripts/release/verify-artifacts.ps1 -ArtifactDir $dir
```

Expected: 从 GitHub 实际下载的公开文件哈希与 Release 清单一致。

- [ ] **Step 8: 最终状态检查**

```powershell
git status --short
git log -1 --oneline
git ls-remote --tags origin v1.0.0
```

Expected: 工作区为空；main 已推送；远端 tag 存在。
