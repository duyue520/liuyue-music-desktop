# Liuyue v1 Theme Fusion, Playback Stage, and Performance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建立统一主题运行时和完整沉浸播放舞台，使普通电脑默认拥有流畅的 B 级体验，并在帧预算充足时自动启用 C 级增强效果。

**Architecture:** `ThemeRuntime` 把兼容主题迁移为舞台令牌并负责图片预加载/交叉淡入；`AudioFeatureRuntime` 只输出平滑的低中高频和节拍；`FrameScheduler` 根据真实帧耗决定标准/增强层；`PlaybackStage` 通过可替换 renderer 使用 Three.js，失败时无缝切换 Canvas 2D。DOM 歌词和控制层始终独立于 WebGL。

**Tech Stack:** Vue 3、TypeScript、Less、Three.js、Web Audio API、Canvas 2D、Vitest、Playwright Electron。

---

## Task 1: 添加 Three.js 与可测试的舞台类型

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `src/main/modules/winMain/main.ts`
- Create: `src/common/types/playback_stage.d.ts`
- Create: `tests/unit/stage/stage-contract.test.ts`

- [ ] **Step 1: 写入舞台接口契约测试**

断言类型文件定义：

```ts
type StageMode = 'auto' | 'standard' | 'enhanced'
type StageLevel = 'standard' | 'enhanced'
type StageRendererKind = 'webgl' | 'canvas2d'

interface AudioFeatures {
  low: number
  mid: number
  high: number
  beat: number
  rms: number
}
```

并要求 `package.json` 只增加 `three`，不增加 React、Tailwind 或 GPL 依赖。测试还必须断言主 BrowserWindow 没有 `webgl: false`，而音源沙箱窗口仍保持 WebGL 禁用。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/stage/stage-contract.test.ts`

Expected: FAIL，类型和 Three.js 依赖不存在。

- [ ] **Step 3: 安装依赖并创建类型**

Run:

```powershell
npm install three
```

Expected: `package.json` 和 lockfile 更新；安装后 `npm ls three` 退出码为 0。

- [ ] **Step 4: 为主窗口启用 WebGL**

从 `src/main/modules/winMain/main.ts` 的主 BrowserWindow webPreferences 删除 `webgl: false` 或显式设为 true。不要改动音源执行窗口的 `webgl: false`。WebGL 创建失败仍由后续 Canvas fallback 处理。

- [ ] **Step 5: 运行契约测试**

Run: `npx vitest run tests/unit/stage/stage-contract.test.ts`

Expected: PASS。

- [ ] **Step 6: 提交舞台依赖**

```powershell
git add package.json package-lock.json src/common/types/playback_stage.d.ts src/main/modules/winMain/main.ts tests/unit/stage/stage-contract.test.ts
git commit -m "build: add three runtime for playback stage"
```

## Task 2: 扩展主题令牌并保持旧主题兼容

**Files:**
- Create: `tests/unit/theme/theme-runtime.test.ts`
- Create: `src/renderer/services/themeRuntime/types.ts`
- Create: `src/renderer/services/themeRuntime/migrate.ts`
- Create: `src/renderer/services/themeRuntime/tokens.ts`
- Modify: `src/common/types/theme.d.ts`
- Modify: `src/common/theme/createThemes.js`
- Modify: `src/common/theme/index.json`
- Modify: `src/renderer/store/utils.ts`
- Modify: `src/renderer/views/Setting/components/ThemeEditModal/index.vue`
- Rename: `tests/unit/theme/theme-compatibility.test.mjs` to `tests/unit/theme/theme-compatibility.test.ts`

- [ ] **Step 1: 写入主题迁移失败测试**

测试旧主题只含 `themeColors/extInfo` 时，`migrateTheme` 自动补齐：

```ts
interface StageThemeTokens {
  backgroundUrl: string
  thumbnailUrl: string
  surfaceLight: string
  surfaceDark: string
  accentPrimary: string
  accentSecondary: string
  warning: string
  text: string
  textContrastTarget: number
  overlayOpacity: number
  blurPx: number
  spectrum: string
  lyricActive: string
  particle: string
  progressTrack: string
  progressFill: string
  coverLightMix: number
  standard: { particleCount: number; rippleCount: number }
  enhanced: { particleCount: number; rippleCount: number }
}
```

要求 `coverLightMix` 限制在 `0..0.2`，默认 `0.12`；旧主题 ID 和用户自定义主题保持可用。

- [ ] **Step 2: 运行主题测试并确认失败**

Run: `npx vitest run tests/unit/theme`

Expected: FAIL，迁移器和新令牌不存在；同时确认改名后的兼容测试会被 Vitest 执行。

- [ ] **Step 3: 实现主题迁移和令牌解析**

`migrateTheme` 不修改输入；颜色解析失败时回退到当前主题主色；图片 URL 为空时使用品牌占位；文字对比度目标默认 4.5。`applyThemeTokens` 一次性设置 CSS 变量，禁止先清空旧变量。

- [ ] **Step 4: 扩展主题编辑器**

增加封面环境光 `0–20%` 滑块、舞台频谱/歌词/粒子颜色和背景遮罩；没有授权图片时可使用纯色或用户本地图片。二元设置使用开关。

- [ ] **Step 5: 运行主题测试**

Run: `npx vitest run tests/unit/theme`

Expected: PASS。

- [ ] **Step 6: 提交主题模型**

```powershell
git add src/common/types/theme.d.ts src/common/theme src/renderer/services/themeRuntime src/renderer/store/utils.ts src/renderer/views/Setting/components/ThemeEditModal tests/unit/theme
git commit -m "feat: add compatible stage theme tokens"
```

## Task 3: 制作五套原创主题并建立素材清单

**Files:**
- Create: `src/common/theme/images/liuyue_moon_river.webp`
- Create: `src/common/theme/images/starry_encounter.webp`
- Create: `src/common/theme/images/rain_city_skylight.webp`
- Create: `src/common/theme/images/crimson_night.webp`
- Create: `src/common/theme/images/azure_technique.webp`
- Create: `src/common/theme/images/thumbs/liuyue_moon_river.webp`
- Create: `src/common/theme/images/thumbs/starry_encounter.webp`
- Create: `src/common/theme/images/thumbs/rain_city_skylight.webp`
- Create: `src/common/theme/images/thumbs/crimson_night.webp`
- Create: `src/common/theme/images/thumbs/azure_technique.webp`
- Create: `licenses/THEME-ASSETS.zh-CN.md`
- Create: `tests/unit/theme/theme-assets.test.ts`
- Modify: `src/common/theme/createThemes.js`
- Modify: `src/common/theme/index.json`
- Modify: `licenses/OPEN-SOURCE-NOTICES.txt`

- [ ] **Step 1: 写入素材清单测试**

测试五个主题 ID、原图、缩略图和 `THEME-ASSETS.zh-CN.md` 条目一一对应；图片不得包含官方动漫名称、角色名或第三方 Logo 元数据；每张 WebP 原图不超过 1.8MB，缩略图不超过 180KB。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/theme/theme-assets.test.ts`

Expected: FAIL，五套新素材不存在。

- [ ] **Step 3: 生成原创风景素材**

使用 `imagegen` 分别生成：

- 流月星河：月河、银蓝星光、安静城市远景。
- 星河相逢：双流星、暮色站台、青绿与珊瑚点缀。
- 雨城天光：雨后玻璃、云隙光、青灰与暖黄。
- 赤焰夜行：抽象赤焰、夜色山脊、青绿冷光平衡。
- 玄蓝术式：抽象几何能量纹、深玄蓝、白金高光。

要求 16:9、无文字、无人物角色、无现有作品标识。生成后用图片工具转换为 WebP；缩略图保持同一构图。

- [ ] **Step 4: 视觉检查素材**

逐张使用 `view_image` 检查：主题主体清晰、没有破损文字或角色、五套配色不读成单一紫蓝主题。任何不合格图片重新生成，不用 CSS 滤镜掩盖问题。

- [ ] **Step 5: 填写主题配置和许可**

五个显示名固定为“流月星河、星河相逢、雨城天光、赤焰夜行、玄蓝术式”。`THEME-ASSETS.zh-CN.md` 记录生成日期、生成工具、提示摘要、编辑步骤和项目内使用许可。

- [ ] **Step 6: 更新主题生成器**

把五个主题加入 `createThemes.js` 的源配置，确保原图和 `thumbs/` 都进入构建产物，然后运行：

```powershell
npm run build:theme
```

Expected: 重新生成的 `index.json` 包含五个新主题且保留所有旧主题 ID。

- [ ] **Step 7: 运行素材测试**

Run: `npx vitest run tests/unit/theme/theme-assets.test.ts`

Expected: PASS。

- [ ] **Step 8: 提交主题素材**

```powershell
git add src/common/theme/images src/common/theme/createThemes.js src/common/theme/index.json licenses/THEME-ASSETS.zh-CN.md licenses/OPEN-SOURCE-NOTICES.txt tests/unit/theme/theme-assets.test.ts
git commit -m "feat: add original liuyue theme collection"
```

## Task 4: 实现无闪烁主题切换运行时

**Files:**
- Create: `tests/unit/theme/theme-transition.test.ts`
- Create: `src/renderer/services/themeRuntime/imageLoader.ts`
- Create: `src/renderer/services/themeRuntime/transition.ts`
- Create: `src/renderer/components/common/ThemeBackdrop.vue`
- Modify: `src/renderer/App.vue`
- Modify: `src/renderer/components/layout/PlayDetail/index.vue`

- [ ] **Step 1: 写入加载竞态测试**

测试：

- 新背景解码完成前保持旧背景。
- 后发请求使先发请求失效，旧加载结果不能覆盖新主题。
- 加载失败保留旧背景并返回可显示错误。
- 切换完成后释放旧 object URL。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/theme/theme-transition.test.ts`

Expected: FAIL，图片加载器不存在。

- [ ] **Step 3: 实现可取消加载器**

`loadThemeImage(url, generation)` 使用 `Image.decode()`；每次切换递增 generation；只提交当前 generation。跨层淡入固定 420ms，系统 reduced-motion 时改为 120ms 不位移。

- [ ] **Step 4: 实现全应用 ThemeBackdrop**

两个绝对定位背景层只负责背景与遮罩，主页面不再各自拼接背景。首页、侧栏、列表、底部播放条和播放详情读取相同 CSS 令牌，进度条使用 `progressTrack/progressFill`。失败提示进入诊断区，不弹阻断对话框。

- [ ] **Step 5: 运行主题切换测试**

Run: `npx vitest run tests/unit/theme/theme-transition.test.ts`

Expected: PASS。

- [ ] **Step 6: 提交主题切换运行时**

```powershell
git add src/renderer/services/themeRuntime src/renderer/components/common/ThemeBackdrop.vue src/renderer/App.vue src/renderer/components/layout/PlayDetail/index.vue tests/unit/theme/theme-transition.test.ts
git commit -m "feat: add flicker-free theme transitions"
```

## Task 5: 实现音频特征运行时

**Files:**
- Create: `tests/unit/stage/audio-features.test.ts`
- Create: `src/renderer/services/playbackStage/audioFeatures.ts`
- Create: `src/renderer/services/playbackStage/audioFeatureRuntime.ts`
- Modify: `src/renderer/plugins/player/index.ts`

- [ ] **Step 1: 写入平滑与归一化测试**

测试静音返回接近 0；稳定低频不会尖跳；突发峰值被限制；不同整体响度的相似频谱得到接近输出；所有值保持 `0..1`；输入数组不被修改。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/stage/audio-features.test.ts`

Expected: FAIL，音频特征模块不存在。

- [ ] **Step 3: 实现纯音频映射**

`extractFeatures(data, previous, dt, sampleRate, fftSize)` 使用 `binHz = sampleRate / fftSize` 映射低频 `20–250Hz`、中频 `250–4000Hz`、高频 `4000Hz+`，应用 EMA、动态峰值包络、软限制和 beat 衰减。禁止按固定 bin 猜频段。

- [ ] **Step 4: 实现运行时**

运行时复用现有 `getAnalyser()`；只分配一份 `Uint8Array`；播放且舞台可见时采样，暂停/隐藏时停止；重新显示先重置 `dt`。

- [ ] **Step 5: 运行音频特征测试**

Run: `npx vitest run tests/unit/stage/audio-features.test.ts`

Expected: PASS。

- [ ] **Step 6: 提交音频特征**

```powershell
git add src/renderer/services/playbackStage src/renderer/plugins/player/index.ts tests/unit/stage/audio-features.test.ts
git commit -m "feat: add normalized audio feature runtime"
```

## Task 6: 实现帧调度和自动标准/增强切换

**Files:**
- Create: `tests/unit/stage/frame-scheduler.test.ts`
- Create: `src/renderer/services/playbackStage/frameBudget.ts`
- Create: `src/renderer/services/playbackStage/frameScheduler.ts`
- Create: `src/renderer/services/playbackStage/visibility.ts`
- Modify: `src/common/defaultSetting.ts`
- Modify: `src/common/types/app_setting.d.ts`

- [ ] **Step 1: 写入状态机测试**

测试精确规则：

- 自动模式起始为 standard。
- 连续 2 秒平均帧耗超预算时关闭 enhanced。
- 连续 8 秒充足才恢复 enhanced。
- 每次切换后 15 秒冷却。
- standard DPR 上限 1.25，enhanced 上限 1.5，并受总像素预算约束。
- document hidden、窗口最小化或无播放时停止非必要帧门。
- reduced-motion 保留频谱与歌词，但禁用大位移和高密度粒子。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/stage/frame-scheduler.test.ts`

Expected: FAIL，状态机不存在。

- [ ] **Step 3: 实现纯预算状态机**

`reduceFrameBudget(state, sample)` 使用注入时钟，不读取 `performance.now()`。保存 2 秒和 8 秒窗口、最近切换时间、显示器刷新估算和当前等级。

- [ ] **Step 4: 实现多帧门调度器**

统一一个顶层 RAF；交互/歌词层按显示器节奏，频谱 60/45fps，粒子 45/30fps，背景 30/20fps。回调返回解除函数；卸载后回调数必须为零。

- [ ] **Step 5: 添加设置**

```ts
'player.stageMode': 'auto' | 'standard' | 'enhanced'
'player.coverLightMix': number
```

默认 `auto` 和 `0.12`。旧 `player.audioVisualization` 迁移为舞台启用状态，不删除用户已有偏好。

- [ ] **Step 6: 运行帧调度测试**

Run: `npx vitest run tests/unit/stage/frame-scheduler.test.ts`

Expected: PASS。

- [ ] **Step 7: 提交性能运行时**

```powershell
git add src/renderer/services/playbackStage src/common/defaultSetting.ts src/common/types/app_setting.d.ts tests/unit/stage/frame-scheduler.test.ts
git commit -m "feat: add adaptive playback frame scheduler"
```

## Task 7: 实现 Three.js renderer 与资源生命周期

**Files:**
- Create: `tests/unit/stage/resource-lifecycle.test.ts`
- Create: `src/renderer/services/playbackStage/renderers/types.ts`
- Create: `src/renderer/services/playbackStage/renderers/resourceRegistry.ts`
- Create: `src/renderer/services/playbackStage/renderers/threeRenderer.ts`
- Create: `src/renderer/services/playbackStage/renderers/createRenderer.ts`
- Create: `src/renderer/components/layout/PlayDetail/PlaybackStage.vue`

- [ ] **Step 1: 写入资源注册表测试**

测试几何体、材质、纹理、renderer 和监听器只释放一次；主题切换释放旧主题资源；连续 100 次 `replaceCover` 后活跃封面纹理不超过 2；dispose 后注册表为空。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/stage/resource-lifecycle.test.ts`

Expected: FAIL，资源注册表不存在。

- [ ] **Step 3: 实现 Three.js 场景**

场景包含全屏透明 canvas、主题环境平面、双封面平面、底部频谱 instancing、粒子 points 和涟漪。不要把 canvas 放进装饰卡片。封面双缓冲：新纹理解码成功后 360ms 交叉淡入，再释放旧纹理。

- [ ] **Step 4: 映射音频特征**

低频只影响封面 `scale 1..1.035`、底部光环和涟漪；中频影响歌词环境亮度；高频影响频谱和小粒子；beat 只触发短暂 emissive pulse。所有变换基于固定基值，不能累计漂移。

- [ ] **Step 5: 处理 WebGL 生命周期**

监听 `webglcontextlost` 并 `preventDefault`，立即请求 fallback；页面隐藏停止渲染；resize 使用 ResizeObserver；dispose 调用 `renderer.dispose()`、`forceContextLoss()`，释放纹理/材质/几何体并移除 canvas。

- [ ] **Step 6: 运行资源测试**

Run: `npx vitest run tests/unit/stage/resource-lifecycle.test.ts`

Expected: PASS。

- [ ] **Step 7: 提交 Three.js renderer**

```powershell
git add src/renderer/services/playbackStage/renderers src/renderer/components/layout/PlayDetail/PlaybackStage.vue tests/unit/stage/resource-lifecycle.test.ts
git commit -m "feat: add immersive three playback renderer"
```

## Task 8: 实现 Canvas 2D 降级

**Files:**
- Create: `tests/unit/stage/canvas-fallback.test.ts`
- Create: `src/renderer/services/playbackStage/renderers/canvasRenderer.ts`
- Modify: `src/renderer/services/playbackStage/renderers/createRenderer.ts`
- Modify: `src/renderer/components/layout/PlayDetail/PlaybackStage.vue`

- [ ] **Step 1: 写入降级决策测试**

测试 WebGL 创建抛错、上下文丢失和强制测试标志都返回 Canvas renderer；Canvas 初始化失败时仍保留 DOM 背景、歌词和控制，不抛到主窗口。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/stage/canvas-fallback.test.ts`

Expected: FAIL，Canvas renderer 不存在。

- [ ] **Step 3: 实现 2D 舞台**

Canvas 绘制主题遮罩、频谱、波形、涟漪和轻量粒子；使用与 Three.js 相同的 AudioFeatures 和 ThemeTokens；DPR 上限与当前等级一致；隐藏时停止。

- [ ] **Step 4: 实现无阻断诊断提示**

降级后在舞台工具菜单显示“已使用兼容舞台”，提供查看诊断；不在切歌时重复弹窗。

- [ ] **Step 5: 运行降级测试**

Run: `npx vitest run tests/unit/stage/canvas-fallback.test.ts`

Expected: PASS。

- [ ] **Step 6: 提交 Canvas 降级**

```powershell
git add src/renderer/services/playbackStage/renderers src/renderer/components/layout/PlayDetail/PlaybackStage.vue tests/unit/stage/canvas-fallback.test.ts
git commit -m "feat: add canvas playback stage fallback"
```

## Task 9: 重构播放详情、空间歌词和舞台工具

**Files:**
- Create: `tests/unit/stage/play-detail-contract.test.ts`
- Create: `src/renderer/components/layout/PlayDetail/StageCover.vue`
- Create: `src/renderer/components/layout/PlayDetail/StageLyrics.vue`
- Create: `src/renderer/components/layout/PlayDetail/StageTools.vue`
- Modify: `src/renderer/components/layout/PlayDetail/index.vue`
- Modify: `src/renderer/components/layout/PlayDetail/LyricPlayer.vue`
- Modify: `src/renderer/components/layout/PlayDetail/PlayBar.vue`
- Modify: `src/renderer/components/common/AudioVisualizer.vue`
- Modify: `src/renderer/views/Setting/components/SettingPlayDetail.vue`
- Modify: `src/lang/zh-cn.json`
- Modify: `src/lang/zh-tw.json`
- Modify: `src/lang/en-us.json`

- [ ] **Step 1: 写入播放详情契约测试**

断言：

- `PlaybackStage` 是全屏背景层。
- 歌词为 DOM 文本并有 `aria-live="off"`，不绘制到不可访问纹理。
- 队列、歌词工具、音效使用图标按钮和 tooltip。
- 当前主题背景不被专辑封面 URL 替换。
- 旧 `AudioVisualizer` 不再创建第二个独立 RAF。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npx vitest run tests/unit/stage/play-detail-contract.test.ts`

Expected: FAIL，当前播放详情仍为封面+歌词双栏。

- [ ] **Step 3: 实现空间歌词**

当前行、前后两行使用稳定容器和 `translateZ` 视觉层级；长歌词自动换行，最大宽度受视口约束；歌词切换不改变控制区位置。reduced-motion 时只做颜色/透明度变化。

- [ ] **Step 4: 实现封面和工具层**

封面使用双层图片与原 renderer 同步切换；破图保留旧图或品牌占位。工具层可展开队列、歌词偏移/翻译/逐字开关和音效，不嵌套卡片。

- [ ] **Step 5: 合并旧可视化**

将 `AudioVisualizer.vue` 改为兼容包装或删除其独立绘制循环，统一读取 PlaybackStage；确保其他调用点不产生双重频谱。

- [ ] **Step 6: 添加舞台设置**

设置页增加自动/标准/增强分段控件、封面环境光滑块和诊断信息。界面不提供普通产品 A 模式；系统减少动态作为无障碍覆盖。

- [ ] **Step 7: 运行聚焦测试**

Run: `npx vitest run tests/unit/stage/play-detail-contract.test.ts`

Expected: PASS。

- [ ] **Step 8: 提交播放详情**

```powershell
git add src/renderer/components/layout/PlayDetail src/renderer/components/common/AudioVisualizer.vue src/renderer/views/Setting/components/SettingPlayDetail.vue src/lang tests/unit/stage/play-detail-contract.test.ts
git commit -m "feat: rebuild immersive playback detail"
```

## Task 10: 完成舞台视觉、Canvas 像素与性能初验

**Files:**
- Create: `tests/e2e/playback-stage.spec.ts`
- Create: `tests/e2e/helpers/electronApp.ts`
- Create: `tests/e2e/helpers/canvasProbe.ts`
- Create: `tests/e2e/globalSetup.ts`
- Create: `playwright.config.ts`
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: 安装 Playwright 并增加脚本**

Run:

```powershell
npm install --save-dev @playwright/test
```

增加：

```json
"test:e2e": "playwright test",
"test:e2e:headed": "playwright test --headed"
```

- [ ] **Step 2: 配置单次构建和串行 Electron**

`globalSetup.ts` 只构建一次；`playwright.config.ts` 设置 `workers: 1`，避免 Electron 单实例锁和 `dist/build` 清理冲突。`electronApp.ts` 不运行构建，只启动已经存在的 `dist/main.js`，并为每次启动设置 `LIUYUE_E2E=1` 与系统临时目录下独立 `LIUYUE_E2E_DATA_PATH`。

- [ ] **Step 3: 写入舞台 E2E**

使用 Playwright `_electron.launch` 启动 `dist/main.js`，加载仓库生成的短 WAV fixture。测试 `1024×640` 与 `1920×1080`：

- canvas 非空像素比例大于 2%。
- 相隔 500ms 的两帧像素哈希不同。
- 长歌名和长歌词不与控制区重叠。
- 主题背景仍是当前主题。
- 强制 `LIUYUE_FORCE_CANVAS_STAGE=1` 时仍满足非空和帧变化。
- 隐藏窗口 2 秒后帧计数停止增长。

- [ ] **Step 4: 运行 E2E 并确认失败**

```powershell
npm run build
npm run test:e2e -- tests/e2e/playback-stage.spec.ts
```

Expected: 首次 FAIL，暴露像素、选择器或生命周期问题；保存 trace 和截图。

- [ ] **Step 5: 修复舞台直至 E2E 通过**

只修复实际根因；不得降低 2% 非空阈值、删除连续帧检查或跳过 Canvas 分支。

- [ ] **Step 6: 运行主题与舞台全量回归**

```powershell
npx vitest run tests/unit/theme tests/unit/stage
npm run test:e2e -- tests/e2e/playback-stage.spec.ts
npm run lint
npm run build
```

Expected: 全部退出码 0。

- [ ] **Step 7: 提交舞台 E2E**

```powershell
git add package.json package-lock.json playwright.config.ts tests/e2e
git commit -m "test: cover immersive playback rendering"
```
