# Liuyue First Release Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (\`- [ ]\`) syntax for tracking.

**Goal:** 完成流月首版的仓库首页、真实界面截图、可发现的全屏入口和诚实的轻享会员未接入状态。

**Architecture:** README 只引用仓库内的流月资产并链接保留的开源法律文件。全屏继续通过既有 \`winMain.fullscreen\` IPC 与全局 \`isFullscreen\` 状态切换，只新增统一的渲染端调用与可发现按钮。会员页保持本地静态资源读取，不创建本地“已付费”凭证、不连接支付平台，也不影响音频播放逻辑。

**Tech Stack:** Electron 40、Vue 3、TypeScript、Less、Vitest、Webpack、electron-builder。

---

## 文件结构

- 新建：\`tests/smoke/readme-branding.test.ts\`，约束 README 只使用流月仓库资产和保留法律说明。
- 新建：\`tests/unit/window/fullscreen-controls.test.ts\`，约束入口复用现有 IPC、\`F11\` 和 \`Esc\` 路径。
- 新建：\`src/renderer/utils/fullscreen.ts\`，集中更新 \`isFullscreen\` 的全屏调用。
- 新建：\`src/renderer/assets/svgs/fullscreen.svg\`，标题栏“进入全屏”图标。
- 新建：\`doc/images/liuyue-icon.png\`、\`doc/images/liuyue-main.png\`、\`doc/images/liuyue-membership.png\`，流月自有图标和实际应用截图。
- 修改：\`README.md\`、\`Toolbar/ControlBtns.vue\`、\`Aside/ControlBtns.vue\`、\`useEventListener.ts\`、\`Membership/index.vue\` 和三份语言文件。
- 修改：\`tests/unit/membership/ui-contract.test.ts\`、\`tests/unit/membership/state.test.ts\`。

### Task 1: 锁定 README 品牌与法律边界

**Files:**
- Create: \`tests/smoke/readme-branding.test.ts\`
- Test: \`tests/smoke/readme-branding.test.ts\`

- [ ] **Step 1: 写入失败的 README 品牌测试**

\`\`\`ts
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()
const readme = () => readFileSync(resolve(root, 'README.md'), 'utf8')

describe('Liuyue README branding', () => {
  it('uses local Liuyue assets and repository links', () => {
    const content = readme()
    expect(content).toContain('./doc/images/liuyue-icon.png')
    expect(content).toContain('./doc/images/liuyue-main.png')
    expect(content).toContain('https://github.com/duyue520/liuyue-music-desktop')
    expect(content).not.toContain('lyswhut/lx-music-desktop/releases')
    expect(content).not.toContain('github.com/lyswhut/lx-music-desktop/blob/master/doc/images')
  })

  it('ships the README assets and retained legal notices', () => {
    for (const file of [
      'doc/images/liuyue-icon.png',
      'doc/images/liuyue-main.png',
      'doc/images/liuyue-membership.png',
      'LICENSE',
      'NOTICE',
      'licenses/OPEN-SOURCE-NOTICES.txt',
      'licenses/LIUYUE-EULA.zh-CN.txt',
    ]) expect(existsSync(resolve(root, file))).toBe(true)
  })
})
\`\`\`

- [ ] **Step 2: 运行测试并确认它失败**

Run: \`npx vitest run tests/smoke/readme-branding.test.ts\`

Expected: FAIL，旧 README 没有流月资产和仓库链接。

- [ ] **Step 3: 提交测试基线**

\`\`\`powershell
git add tests/smoke/readme-branding.test.ts
git commit -m "test: cover liuyue repository branding"
\`\`\`

### Task 2: 替换仓库首页和上游展示资产

**Files:**
- Create: \`doc/images/liuyue-icon.png\`
- Create: \`doc/images/liuyue-main.png\`
- Create: \`doc/images/liuyue-membership.png\`
- Modify: \`README.md\`
- Test: \`tests/smoke/readme-branding.test.ts\`

- [ ] **Step 1: 复制流月自有图标**

Run:

\`\`\`powershell
Copy-Item -LiteralPath 'resources/icons/512x512.png' -Destination 'doc/images/liuyue-icon.png'
\`\`\`

Expected: 新图标存在，README 不再使用 \`doc/images/icon.png\`。

- [ ] **Step 2: 启动流月并采集真实截图**

Run: \`npm run dev\`

Capture:

\`\`\`text
doc/images/liuyue-main.png        # 本地音乐或搜索主界面；不把第三方封面作为宣传主体
doc/images/liuyue-membership.png  # 显示“服务尚未接入”的轻享会员页
\`\`\`

Expected: 截图展示流月名称和流月图标，不出现“LX Music”或上游 README 界面。

- [ ] **Step 3: 用中文 README 替换根首页**

The new README must use this content skeleton:

\`\`\`markdown
<p align="center"><img width="160" src="./doc/images/liuyue-icon.png" alt="流月图标"></p>

# 流月音乐桌面版

流月是一款基于 Electron 与 Vue 构建的本地音乐与个人音乐工具桌面应用。

## 下载与安装
请从 [GitHub Releases](https://github.com/duyue520/liuyue-music-desktop/releases) 获取 Windows 安装包或便携版。

## 功能
- 本地音乐、播放列表与播放控制
- 桌面歌词、主题与显示设置
- 数据导入导出与个人设置
- 可选的开放 API 与自定义扩展

## 用户界面
![流月主界面](./doc/images/liuyue-main.png)
![流月轻享会员页面](./doc/images/liuyue-membership.png)

## 数据与扩展
流月不提供或承诺任何第三方音乐平台曲库。用户自行配置的扩展只能用于用户有权使用的内容；流月会员功能不会作为第三方音乐播放或下载的收费条件。

## 开放 API
开放 API 在本机提供播放控制接口，适合与用户自己的工具联动。它默认关闭，启用后只应在受信任的本机或局域网环境使用。

## 开源与声明
本项目基于上游 `lyswhut/lx-music-desktop` 的 Apache-2.0 授权代码继续开发。上游授权与第三方声明保留于 [LICENSE](./LICENSE)、[NOTICE](./NOTICE) 和 [OPEN-SOURCE-NOTICES](./licenses/OPEN-SOURCE-NOTICES.txt)；流月新增功能的使用条款见 [流月软件使用许可协议](./licenses/LIUYUE-EULA.zh-CN.txt)。
```

Delete old badges, upstream release/documentation links, `doc/images/app.png`, the upstream usage agreement, and all claims that this repository is the original LX Music project.

- [ ] **Step 4: 运行 README 测试**

Run: `npx vitest run tests/smoke/readme-branding.test.ts`

Expected: PASS。

- [ ] **Step 5: 提交首页改动**

```powershell
git add README.md doc/images/liuyue-icon.png doc/images/liuyue-main.png doc/images/liuyue-membership.png
git commit -m "docs: replace README with liuyue project page"
```

### Task 3: 让轻享会员页保持诚实的未接入状态

**Files:**
- Modify: `tests/unit/membership/ui-contract.test.ts`
- Modify: `tests/unit/membership/state.test.ts`
- Modify: `src/renderer/views/Membership/index.vue`
- Modify: `src/lang/zh-cn.json`
- Modify: `src/lang/zh-tw.json`
- Modify: `src/lang/en-us.json`

- [ ] **Step 1: 先扩展失败的会员 UI 契约测试**

Append to `tests/unit/membership/ui-contract.test.ts`:

```ts
  it('does not simulate account, purchase, redemption, or entitlement', () => {
    const page = readSource('src/renderer/views/Membership/index.vue')

    expect(page).not.toContain('LP-')
    expect(page).not.toContain('showManualNotice')
    expect(page).toContain(':disabled="true"')
    expect(page).toContain('membership__account_unavailable')
    expect(page).toContain('membership__service_unconfigured')
  })
```

Append to `tests/unit/membership/state.test.ts`:

```ts
  it('does not grant playback or downloads as membership entitlements', () => {
    expect(MEMBERSHIP_ENTITLEMENTS.join(' ')).not.toMatch(/play|song|music|source|download/i)
  })
```

- [ ] **Step 2: 运行测试并确认 UI 契约失败**

Run: `npx vitest run tests/unit/membership/ui-contract.test.ts tests/unit/membership/state.test.ts`

Expected: FAIL，旧页面含 `LP-` 占位 ID 和 `showManualNotice`。

- [ ] **Step 3: 修改会员页为不可提交的服务预告**

Remove these bindings from `Membership/index.vue`:

```ts
const activationCode = ref('')
const notice = ref('')
const showManualNotice = () => {
  notice.value = t('membership__manual_notice')
}
```

Replace price literals with `membership__first_month_amount` and `membership__monthly_amount`. Replace the account ID row with a text block using `membership__account_unavailable`. Retain disabled redemption inputs only as non-interactive future-layout placeholders. Replace the enabled activation action with:

```vue
<base-btn disabled>{{ $t('membership__activate_action') }}</base-btn>
<p :class="$style.actionNotice" role="status">{{ $t('membership__service_unconfigured_desc') }}</p>
```

Do not import player code, store a membership snapshot from the UI, create orders, or call payment APIs.

- [ ] **Step 4: 增加本地化文本**

Add to `src/lang/zh-cn.json`, with semantically equivalent Traditional Chinese and English text in the other two files:

```json
"fullscreen_enter": "进入全屏",
"membership__account_unavailable": "账号、卡密与设备管理将在服务接入后开放",
"membership__first_month_amount": "¥3.9",
"membership__monthly_amount": "¥4.9"
```

Keep all existing three app locales. Do not add QQ, WeChat, or phone login controls without an OAuth/phone backend.

- [ ] **Step 5: 运行会员测试**

Run: `npx vitest run tests/unit/membership/ui-contract.test.ts tests/unit/membership/state.test.ts tests/unit/membership/payment-assets.test.ts`

Expected: PASS。

- [ ] **Step 6: 提交会员页改动**

```powershell
git add src/renderer/views/Membership/index.vue src/lang/zh-cn.json src/lang/zh-tw.json src/lang/en-us.json tests/unit/membership
git commit -m "feat: clarify unconfigured liuyue membership service"
```

### Task 4: 添加统一的进入全屏入口

**Files:**
- Create: `tests/unit/window/fullscreen-controls.test.ts`
- Create: `src/renderer/utils/fullscreen.ts`
- Create: `src/renderer/assets/svgs/fullscreen.svg`
- Modify: `src/renderer/components/layout/Toolbar/ControlBtns.vue`
- Modify: `src/renderer/components/layout/Aside/ControlBtns.vue`
- Modify: `src/renderer/core/useApp/useEventListener.ts`

- [ ] **Step 1: 写入失败的全屏入口测试**

```ts
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const readSource = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

describe('main window fullscreen controls', () => {
  it('uses one helper for toolbar, sidebar, and keyboard controls', () => {
    const helper = readSource('src/renderer/utils/fullscreen.ts')
    expect(helper).toContain("from '@renderer/utils/ipc'")
    expect(helper).toContain('setFullScreen')
    expect(readSource('src/renderer/components/layout/Toolbar/ControlBtns.vue')).toContain("@renderer/utils/fullscreen")
    expect(readSource('src/renderer/components/layout/Aside/ControlBtns.vue')).toContain("@renderer/utils/fullscreen")
    expect(readSource('src/renderer/core/useApp/useEventListener.ts')).toContain("@renderer/utils/fullscreen")
  })

  it('keeps F11 and Escape on the existing IPC path', () => {
    const events = readSource('src/renderer/core/useApp/useEventListener.ts')
    expect(events).toContain("'key_f11_down'")
    expect(events).toContain("key != 'escape'")
    expect(events).toContain('setMainWindowFullscreen(false)')
  })
})
```

- [ ] **Step 2: 运行测试并确认它失败**

Run: `npx vitest run tests/unit/window/fullscreen-controls.test.ts`

Expected: FAIL，缺少 `src/renderer/utils/fullscreen.ts`。

- [ ] **Step 3: 新增统一的全屏 helper**

Create `src/renderer/utils/fullscreen.ts`:

```ts
import { isFullscreen } from '@renderer/store'
import { setFullScreen } from '@renderer/utils/ipc'

export const setMainWindowFullscreen = async(value: boolean): Promise<boolean> => {
  const fullscreen = await setFullScreen(value)
  isFullscreen.value = fullscreen
  return fullscreen
}

export const toggleMainWindowFullscreen = () => {
  return setMainWindowFullscreen(!isFullscreen.value)
}
```

Keep `src/main/modules/winMain/rendererEvent/app.ts` unchanged; no second IPC name.

- [ ] **Step 4: 新增图标和标题栏入口**

Create `src/renderer/assets/svgs/fullscreen.svg` as a 24x24 four-corner expand icon. The existing SVG loader exposes it as `#icon-fullscreen`.

In both control-button components, import `toggleMainWindowFullscreen` and place this button before minimize:

```vue
<button type="button" :class="[$style.btn, $style.fullscreen]" :aria-label="$t('fullscreen_enter')" ignore-tip :title="$t('fullscreen_enter')" @click="toggleMainWindowFullscreen">
  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" height="60%" viewBox="0 0 24 24" space="preserve">
    <use xlink:href="#icon-fullscreen" />
  </svg>
</button>
```

Match each component's existing dimensions and hover colors. Keep all title-bar controls hidden when `isFullscreen` is true; retain the current playback-detail exit button.

- [ ] **Step 5: 让键盘路径调用 helper**

In `useEventListener.ts`, replace direct `setFullScreen(...)` calls inside `handle_key_down` and `handle_fullscreen` with `setMainWindowFullscreen(...)`. Preserve the event-repeat guard, `F11` subscription, `Esc` behavior, and unmount cleanup.

- [ ] **Step 6: 运行全屏单元测试**

Run: `npx vitest run tests/unit/window/fullscreen-controls.test.ts`

Expected: PASS。

- [ ] **Step 7: 手工验证**

Run: `npm run dev`

Verify in left and right title-bar modes:

```text
1. 点击全屏图标，主窗口进入全屏，播放不停止。
2. 按 F11，主窗口切换全屏。
3. 全屏时按 Esc，恢复窗口模式。
4. 播放详情页“退出全屏”仍可用。
```

- [ ] **Step 8: 提交全屏入口**

```powershell
git add src/renderer/utils/fullscreen.ts src/renderer/assets/svgs/fullscreen.svg src/renderer/components/layout/Toolbar/ControlBtns.vue src/renderer/components/layout/Aside/ControlBtns.vue src/renderer/core/useApp/useEventListener.ts src/lang/zh-cn.json src/lang/zh-tw.json src/lang/en-us.json tests/unit/window/fullscreen-controls.test.ts
git commit -m "feat: add visible liuyue fullscreen controls"
```

### Task 5: 验证、打包与推送

**Files:**
- Modify: `doc/images/liuyue-main.png`
- Modify: `doc/images/liuyue-membership.png`

- [ ] **Step 1: 运行聚焦测试和 lint**

```powershell
npx vitest run tests/smoke/readme-branding.test.ts tests/smoke/visible-branding.test.ts tests/smoke/license-notices.test.ts tests/unit/window/fullscreen-controls.test.ts tests/unit/membership/ui-contract.test.ts tests/unit/membership/state.test.ts tests/unit/membership/payment-assets.test.ts
npx eslint -f node_modules/eslint-formatter-friendly src/renderer/utils/fullscreen.ts src/renderer/components/layout/Toolbar/ControlBtns.vue src/renderer/components/layout/Aside/ControlBtns.vue src/renderer/core/useApp/useEventListener.ts src/renderer/views/Membership/index.vue
```

Expected: exit code 0.

- [ ] **Step 2: 构建 Windows x64 安装包与便携版**

```powershell
npm run build
npm run pack:win:setup:x64
npm run pack:win:portable:x64
```

Expected: `build/` 生成流月命名的 x64 Setup 和 Portable 文件；不发布 GitHub Release。

- [ ] **Step 3: 检查发布范围并推送 main**

```powershell
git status --short
git log --oneline origin/main..HEAD
git push origin main
```

Expected: 工作区为空，推送内容只包含本计划的 README、截图、会员页、全屏控件、测试和文档。不会自动创建 Release 或上传安装包。

