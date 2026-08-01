# Liuyue v1 Complete Redesign Master Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将当前 `v0.1.0` 体验版完整升级为可公开发布的 `v1.0.0` 免费开源 Windows 10/11 x64 音乐播放器，并完成自动化测试、安装版、便携版、校验文件和 GitHub Release。

**Architecture:** 保留现有 Electron、Vue 3、播放器、歌词、列表数据库和自定义音源协议；在其上新增混合首页、本地统计、主题运行时、Three.js/Canvas 沉浸舞台、帧调度、安全音源中心、鉴权开放 API、数据快照与发布流水线。大改分四个可独立回归的子计划，严格按顺序执行。

**Tech Stack:** Electron 40、Vue 3、Vue Router、TypeScript、Less、Three.js、Web Audio API、Canvas 2D、Vitest、Playwright Electron、Webpack、electron-builder、GitHub Actions。

---

## 计划地位

本计划只实现以下已评审规格：

- `docs/superpowers/specs/2026-07-29-liuyue-v1-complete-redesign-design.zh-CN.md`

以下旧计划仅保留为历史记录，不得继续执行其中的会员、支付、卡密、试用或收费音源内容：

- `docs/superpowers/plans/2026-07-29-liupai-cloud-membership.md`
- `docs/superpowers/plans/2026-07-29-liupai-desktop-release.md`
- `docs/superpowers/plans/2026-07-29-liuyue-first-release.md`

## 子计划与执行顺序

1. `docs/superpowers/plans/2026-07-29-liuyue-v1-foundation-home-local.md`
   - 清理商业原型。
   - 建立 `/home`、新导航、本地音乐入口、收听统计和公共内容。
   - 完成应用外壳与基础无障碍。
2. `docs/superpowers/plans/2026-07-29-liuyue-v1-theme-stage-performance.md`
   - 扩展主题模型。
   - 加入五套原创主题。
   - 实现 Three.js 沉浸舞台、Canvas 降级和自动性能治理。
3. `docs/superpowers/plans/2026-07-29-liuyue-v1-source-data-security.md`
   - 将自定义音源提升为独立音源中心。
   - 强化沙箱、网络桥接、健康检查和故障回退。
   - 加入开放 API 鉴权、数据快照、便携目录和安全模式。
4. `docs/superpowers/plans/2026-07-29-liuyue-v1-qa-release.md`
   - 建立 Electron E2E、视觉、Canvas/WebGL、性能和安装测试。
   - 生成最终截图、中文文档、安装版、便携版和 SHA-256。
   - 推送 `main`，创建 `v1.0.0` GitHub Release。

后一个子计划只能在前一个子计划的完成门通过后开始。测试修复不得通过删除断言、放宽性能阈值或跳过目标视口实现。

## 规格覆盖矩阵

| 规格章节 | 主要实施任务 |
| --- | --- |
| 1 文档地位、2 产品边界 | Master 计划地位；Foundation Task 1 |
| 3 总体架构 | 四个子计划的 Architecture 与模块任务 |
| 4 应用外壳与导航 | Foundation Task 2、Task 7 |
| 5 混合首页 | Foundation Task 3、Task 6 |
| 6 本地音乐与个人数据 | Foundation Task 4、Task 5、Task 7 |
| 7 沉浸播放舞台 | Theme Task 5–10 |
| 8 主题融合系统 | Theme Task 2–4 |
| 9 动效与性能运行时 | Theme Task 6、Task 10；QA Task 4 |
| 10 音源中心与隔离执行 | Source Task 1–5 |
| 11 设置、开放 API、快捷操作 | Source Task 6、Task 10 |
| 12 数据、备份与恢复 | Foundation Task 0；Source Task 8–9 |
| 13 更新、构建与发布 | Source Task 7；QA Task 5–9 |
| 14 许可与第三方素材 | Foundation Task 6；Theme Task 3；QA Task 7 |
| 15 旧商业逻辑清理 | Foundation Task 1 |
| 16 错误处理 | Foundation Task 3–6；Theme Task 4、8；Source Task 2–9 |
| 17 测试与验收 | 各任务 TDD 步骤；QA Task 1–8 |
| 18 完成定义 | 本计划最终完成条件；QA Task 9 |

## 全局实现规则

- 所有产品代码先写失败测试，再写最小实现，再重构。
- 每个提交只覆盖一个可解释的行为边界。
- 不复制 Mineradio 的 GPL 源码、资源、名称或界面。
- 不直接复制 Vue Bits、Inspira UI、Uiverse、Origin UI 或 Aceternity Pro 代码；只独立实现已批准的交互效果，并记录真正引入的依赖许可。
- 不打包未核验授权的音乐、动漫截图、角色、Logo、混淆音源或第三方平台绕过逻辑。
- 自定义音源只保存用户导入的本地快照；不随应用发布任何第三方音源脚本。
- 保留 `LICENSE`、`NOTICE` 和 `licenses/OPEN-SOURCE-NOTICES.txt` 中必要归属。
- 用户已有的非本任务改动不回滚；遇到重叠文件先重新读取再编辑。
- 所有新图片先记录来源、作者、许可证和生成方式，再进入 `src/common/theme/images/`。
- 所有 `requestAnimationFrame`、定时器、事件监听器、Three.js 对象和对象 URL 必须有对称清理路径。

## 基线与分支

### Task 1: 建立可复现基线

**Files:**
- Modify: `docs/superpowers/plans/2026-07-29-liuyue-v1-master.md`
- Create: `artifacts/qa/baseline/.gitkeep`
- Test: existing `tests/**/*.test.ts`

- [ ] **Step 1: 确认工作区和提交基线**

Run:

```powershell
git status --short
git rev-parse --short HEAD
git remote -v
```

Expected: 工作区为空；基线至少包含设计规格提交 `63c6ea5`；`origin` 指向 `duyue520/liuyue-music-desktop`。

- [ ] **Step 2: 运行当前测试并保存真实结果**

Run:

```powershell
npm ci
npm test
npm run lint
```

Expected: 当前测试与 lint 都退出码为 0。已知基线曾在 `src/renderer/utils/fullscreen.ts` 暴露 lint 问题；若仍存在，将失败名称和原始输出写入 `artifacts/qa/baseline/test-failures.txt`，先按 `systematic-debugging` 做最小基线修复并单独提交，再开始功能开发。

- [ ] **Step 3: 运行当前生产构建**

Run:

```powershell
npm run build
```

Expected: 退出码为 0，`dist/main.js` 与渲染进程产物存在。

- [ ] **Step 4: 创建执行分支**

Run:

```powershell
git switch -c feat/liuyue-v1-complete-redesign
```

Expected: 当前分支为 `feat/liuyue-v1-complete-redesign`。若分支已存在，使用 `git switch feat/liuyue-v1-complete-redesign`，不删除已有分支。

- [ ] **Step 5: 提交基线记录（仅在产生文件时）**

```powershell
git add artifacts/qa/baseline
git commit -m "test: record liuyue v1 baseline"
```

Expected: 没有基线失败文件时跳过提交。

## 阶段完成门

### Task 2: 验收阶段一

**Files:**
- Test: `tests/unit/commercial-removal.test.ts`
- Test: `tests/unit/navigation/app-shell.test.ts`
- Test: `tests/unit/home/home-state.test.ts`
- Test: `tests/unit/local/local-scan.test.ts`
- Test: `tests/unit/stats/listening-stats.test.ts`
- Test: `tests/unit/public-audio/catalog.test.ts`

- [ ] **Step 1: 运行阶段一聚焦测试**

```powershell
npx vitest run tests/unit/commercial-removal.test.ts tests/unit/navigation/app-shell.test.ts tests/unit/home/home-state.test.ts tests/unit/local/local-scan.test.ts tests/unit/stats/listening-stats.test.ts tests/unit/public-audio/catalog.test.ts
```

Expected: 全部通过；会员、支付、卡密、试用和价格残留扫描为零。

- [ ] **Step 2: 运行全量测试、lint 和构建**

```powershell
npm test
npm run lint
npm run build
```

Expected: 三条命令均退出码 0。

### Task 3: 验收阶段二

**Files:**
- Test: `tests/unit/theme/theme-runtime.test.ts`
- Test: `tests/unit/stage/audio-features.test.ts`
- Test: `tests/unit/stage/frame-scheduler.test.ts`
- Test: `tests/unit/stage/resource-lifecycle.test.ts`
- Test: `tests/e2e/playback-stage.spec.ts`

- [ ] **Step 1: 运行主题和舞台单元测试**

```powershell
npx vitest run tests/unit/theme tests/unit/stage
```

Expected: 主题令牌、音频平滑、等级切换、缓存上限和资源释放测试全部通过。

- [ ] **Step 2: 运行 Electron 舞台 E2E**

```powershell
npm run test:e2e -- tests/e2e/playback-stage.spec.ts
```

Expected: WebGL 舞台非空且连续帧发生变化；强制 WebGL 失败时 Canvas 2D 舞台仍可播放、显示歌词和控制。

- [ ] **Step 3: 运行全量测试、lint 和构建**

```powershell
npm test
npm run lint
npm run build
```

Expected: 三条命令均退出码 0。

### Task 4: 验收阶段三

**Files:**
- Test: `tests/unit/source-center`
- Test: `tests/integration/source-center`
- Test: `tests/integration/open-api`
- Test: `tests/integration/backup`
- Test: `tests/integration/data-path`
- Test: `tests/integration/update`

- [ ] **Step 1: 运行安全聚焦测试**

```powershell
npx vitest run tests/unit/source-center tests/integration/source-center tests/integration/open-api tests/integration/backup tests/integration/data-path tests/integration/update
```

Expected: 沙箱契约、哈希快照、请求限制、健康检查、API 鉴权、快照回滚和安装/便携目录隔离全部通过。

- [ ] **Step 2: 运行全量测试、lint 和构建**

```powershell
npm test
npm run lint
npm run build
```

Expected: 三条命令均退出码 0。

### Task 5: 验收阶段四与发布候选

**Files:**
- Test: `tests/e2e`
- Test: `tests/packaging`
- Create: `artifacts/qa/v1.0.0/qa-summary.zh-CN.md`

- [ ] **Step 1: 运行发布候选验证脚本**

```powershell
npm run verify:release
```

Expected: 单元、集成、E2E、视觉、性能、残留扫描、构建和打包全部通过；脚本生成 `artifacts/qa/v1.0.0/qa-summary.zh-CN.md`。

- [ ] **Step 2: 检查工作区和提交范围**

```powershell
git status --short
git log --oneline --decorate origin/main..HEAD
git diff --check origin/main...HEAD
```

Expected: 工作区为空；没有空白错误；提交只覆盖 v1 规格。

- [ ] **Step 3: 请求代码审查**

使用 `requesting-code-review` 对 `origin/main...HEAD` 执行完整审查。任何 P0/P1/P2 发现必须修复并重新运行 `npm run verify:release`。

## 最终完成条件

只有以下项目全部有证据时才可把任务标记为完成：

- [ ] 规格 1–18 节均映射到实现文件和自动化测试。
- [ ] `npm test`、`npm run lint`、`npm run build` 全部通过。
- [ ] 五个规定视口和 150% 缩放的视觉回归通过。
- [ ] Three.js 非空像素、帧变化、Canvas 降级和隐藏暂停测试通过。
- [ ] 一万首列表测试通过。
- [ ] 标准舞台参考基线中位 FPS 不低于 55，P95 帧耗不高于 25ms。
- [ ] 连续切换 100 首歌曲后资源计数不持续增长。
- [ ] 安装版和便携版数据目录互不污染。
- [ ] 全新 Windows 10 与 Windows 11 x64 用户环境验收记录完整。
- [ ] 参考四核/8GB/UHD 620 级别机器性能硬门通过，进程树内存不超过 650MB。
- [ ] 当前源码、产品界面、README 和发布说明中的商业残留为零。
- [ ] `build/` 中存在 x64 Setup EXE、x64 Portable EXE 和 SHA-256 文件。
- [ ] 最终截图来自发布候选构建。
- [ ] 分支合并并推送至 `duyue520/liuyue-music-desktop` 的 `main`。
- [ ] GitHub `v1.0.0` Release 可公开下载两个 EXE 和 SHA-256。
