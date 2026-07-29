# 流月品牌与仓库配置 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**目标：** 将桌面端的流拍品牌统一改为流月（Liuyue Music），并把发布配置指向 `duyue520/liuyue-music-desktop`，但不创建仓库、不推送和不启用自动更新。

**架构：** `package.json` 是品牌配置的唯一来源，`src/common/brand.ts` 将其冻结后提供给渲染与主进程。打包脚本读取同一品牌配置，并仅在明确提供流月发布环境变量时允许发布；运行时更新仍保持关闭。

**技术栈：** Electron、Vue 3、TypeScript、Vitest、electron-builder、npm。

---

### 任务 1：先锁定流月统一标识的行为

**文件：**

- 新建：`tests/unit/brand/liuyue-brand.test.ts`
- 修改：`package.json`
- 修改：`src/common/brand.ts`

- [ ] **步骤 1：编写失败测试**

```ts
import { describe, expect, it } from 'vitest'
import { BRAND } from '../../../src/common/brand'

describe('Liuyue brand', () => {
  it('exposes the approved product identifiers', () => {
    expect(BRAND.name).toBe('流月')
    expect(BRAND.productName).toBe('liuyue')
    expect(BRAND.appId).toBe('cn.liuyue.music.desktop')
    expect(BRAND.protocol).toBe('liuyue')
  })
})
```

- [ ] **步骤 2：确认测试按预期失败**

运行：`npm test -- tests/unit/brand/liuyue-brand.test.ts`

预期：失败，因为当前配置仍为“流拍”和 `liupai`。

- [ ] **步骤 3：以最小改动更新品牌配置**

在 `package.json` 中将顶层 `name` 改为 `liuyue-music-desktop`，将品牌对象键从 `liupai` 改为 `liuyue`，并设置：

```json
"name": "流月",
"productName": "liuyue",
"appId": "cn.liuyue.music.desktop",
"protocol": "liuyue"
```

将 macOS 显示名、描述和作者展示名替换为“流月”。在 `src/common/brand.ts` 中把 `packageInfo.liupai` 改为 `packageInfo.liuyue`。

- [ ] **步骤 4：确认测试通过**

运行：`npm test -- tests/unit/brand/liuyue-brand.test.ts`

预期：1 个测试通过。

- [ ] **步骤 5：提交配置与测试**

```bash
git add package.json package-lock.json src/common/brand.ts tests/unit/brand/liuyue-brand.test.ts
git commit -m "feat: establish liuyue brand identity"
```

### 任务 2：更新打包和受控发布配置

**文件：**

- 新建：`tests/unit/brand/liuyue-package-config.test.ts`
- 修改：`build-config/build-pack.js`
- 重命名：`licenses/LIUPAI-EULA.zh-CN.txt` 为 `licenses/LIUYUE-EULA.zh-CN.txt`

- [ ] **步骤 1：编写失败测试**

```ts
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('Liuyue package configuration', () => {
  it('uses the owned repository only through Liuyue publish variables', () => {
    const source = readFileSync(resolve(process.cwd(), 'build-config/build-pack.js'), 'utf8')
    expect(source).toContain('LIUYUE_GITHUB_OWNER')
    expect(source).toContain('LIUYUE_GITHUB_REPO')
    expect(source).toContain('duyue520')
    expect(source).toContain('liuyue-music-desktop')
    expect(source).not.toContain('LIUPAI_GITHUB_OWNER')
  })
})
```

- [ ] **步骤 2：确认测试按预期失败**

运行：`npm test -- tests/unit/brand/liuyue-package-config.test.ts`

预期：失败，因为脚本仍读取 `LIUPAI_GITHUB_OWNER` 和 `LIUPAI_GITHUB_REPO`。

- [ ] **步骤 3：替换发布变量和安装许可文件名**

在 `build-config/build-pack.js` 中使用 `LIUYUE_GITHUB_OWNER` 和 `LIUYUE_GITHUB_REPO`；当变量未提供时，普通打包继续不发布，显式发布命令继续报错。将错误文案、`nsis.license` 和 `appImage.license` 指向 `LIUYUE-EULA.zh-CN.txt`。仓库默认值只能用于验证目标，不得使普通打包自动上传。

- [ ] **步骤 4：确认测试通过**

运行：`npm test -- tests/unit/brand/liuyue-package-config.test.ts`

预期：1 个测试通过。

- [ ] **步骤 5：提交打包配置**

```bash
git add build-config/build-pack.js licenses/LIUYUE-EULA.zh-CN.txt tests/unit/brand/liuyue-package-config.test.ts
git rm licenses/LIUPAI-EULA.zh-CN.txt
git commit -m "build: target liuyue release repository"
```

### 任务 3：替换用户可见名称和当前法律文本

**文件：**

- 修改：`src/renderer/components/layout/PactModal.vue`
- 修改：`src/renderer/views/Setting/components/SettingAbout.vue`
- 修改：`src/renderer/views/Membership/index.vue`
- 修改：`src/renderer/components/layout/Aside/index.vue`
- 修改：`licenses/LIUYUE-EULA.zh-CN.txt`
- 修改：`licenses/OPEN-SOURCE-NOTICES.txt`
- 修改：`NOTICE`
- 修改：`resources/payment/README.txt`
- 修改：`tests/smoke/license-notices.test.ts`

- [ ] **步骤 1：编写失败测试**

将法律冒烟测试的产品断言改为：

```ts
expect(read('licenses/LIUYUE-EULA.zh-CN.txt')).toContain('流月软件使用许可协议')
expect(read('NOTICE')).toContain('流月桌面客户端')
expect(pact).toContain('流月软件使用许可协议')
expect(about).toContain('关于流月')
```

并保留对 `Apache License`、`Version 2.0` 和 `lyswhut/lx-music-desktop` 的归属断言。

- [ ] **步骤 2：确认测试按预期失败**

运行：`npm test -- tests/smoke/license-notices.test.ts`

预期：失败，因为当前法律文本仍显示“流拍”。

- [ ] **步骤 3：替换当前产品文案但保留历史记录与上游归属**

把上述界面和当前法律文件中的产品名称替换为“流月”；会员权益继续只描述自有或已获授权的功能与内容。不要删除 Apache-2.0、第三方许可证或上游项目归属。历史设计文档、历史计划和内部主题 ID 保持原样，避免误写历史记录或破坏已有用户主题设置。

- [ ] **步骤 4：确认测试通过**

运行：`npm test -- tests/smoke/license-notices.test.ts`

预期：全部法律冒烟测试通过。

- [ ] **步骤 5：提交界面与法律名称更新**

```bash
git add src/renderer/components/layout/PactModal.vue src/renderer/views/Setting/components/SettingAbout.vue src/renderer/views/Membership/index.vue src/renderer/components/layout/Aside/index.vue licenses/LIUYUE-EULA.zh-CN.txt licenses/OPEN-SOURCE-NOTICES.txt NOTICE resources/payment/README.txt tests/smoke/license-notices.test.ts
git commit -m "feat: rename visible product to liuyue"
```

### 任务 4：完成回归验证与 Windows 成品

**文件：**

- 修改：`package-lock.json`（仅由 npm 同步顶层包名）
- 生成：`build/liuyue-v0.1.0-x64-Setup.exe`
- 生成：`build/liuyue-v0.1.0-x64-portable.exe`

- [ ] **步骤 1：同步锁文件**

运行：`npm install --package-lock-only --ignore-scripts`

预期：只同步顶层包名，不升级依赖。

- [ ] **步骤 2：运行完整测试和静态检查**

运行：

```bash
npm test
npm run lint
npm run build
```

预期：测试、检查和构建全部成功。

- [ ] **步骤 3：生成 Windows 安装版和便携版**

运行：

```bash
npm run pack:win:setup:x64
npm run pack:win:portable:x64
```

预期：生成以 `liuyue-v0.1.0` 开头的两个 Windows x64 文件，且普通打包不尝试上传 GitHub。

- [ ] **步骤 4：核对成品与工作区**

运行：

```powershell
Get-FileHash build\\liuyue-v0.1.0-x64-Setup.exe,build\\liuyue-v0.1.0-x64-portable.exe -Algorithm SHA256
git diff --check
git status --short
```

预期：得到两个 SHA-256；无空白错误；除已知打包忽略文件外工作区干净。

- [ ] **步骤 5：提交锁文件和验证记录**

```bash
git add package-lock.json
git commit -m "build: verify liuyue windows release"
```

## 实施后手动操作

在 GitHub 网页中新建 `duyue520/liuyue-music-desktop` 后，再执行：

```bash
git remote add origin https://github.com/duyue520/liuyue-music-desktop.git
git push -u origin main
```

这两条命令不属于本计划的自动执行范围；首次推送前必须由仓库所有者确认仓库已创建且准备公开源码。

