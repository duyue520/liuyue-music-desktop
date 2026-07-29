# 流拍桌面端与 Windows 发布实施计划

> **执行要求：** 实施本计划时使用 `subagent-driven-development`；若在独立会话顺序执行，则使用 `executing-plans`。每个任务都遵循测试先行、最小实现、回归验证和小步提交。

**目标：** 在不改写现有播放、歌单、下载和自定义音源协议的前提下，把应用改造成“流拍”桌面客户端，接入 CloudBase 会员接口，增加原创主题、会员中心、静态收款码展示、法律信息页，并产出 Windows x64 安装版和便携版。

**架构：** 新增集中式品牌配置和 `membership` 领域模块；主进程只负责设备摘要、会员缓存、付款图片和安全存储等系统能力，渲染进程负责 CloudBase 会话、会员状态与界面。现有播放路由和数据模块保持原行为，会员门槛只用于流拍自有主题和增强功能。

**技术栈：** Electron 40、Vue 3、TypeScript、Webpack、Less、Vitest、Vue Test Utils、CloudBase Web SDK、electron-builder。

---

## Task 0：建立可回退基线与测试入口

**Files:**
- Modify: `package.json`
- Create: `vitest.config.ts`
- Create: `tests/setup.ts`
- Create: `tests/smoke/brand-config.test.ts`

**Step 1：初始化本地 Git 基线**

当前目录没有 `.git`。在任何源代码改动前执行：

```powershell
git init
git add .
git commit -m "chore: snapshot upstream desktop source"
```

Expected: `git status --short` 无输出，且 `git log -1 --oneline` 显示基线提交。

**Step 2：增加测试依赖和脚本**

向 `devDependencies` 加入：

```json
{
  "@vue/test-utils": "^2.4.6",
  "jsdom": "^26.1.0",
  "vitest": "^3.2.4"
}
```

向 `scripts` 加入：

```json
{
  "test": "vitest run",
  "test:watch": "vitest",
  "test:desktop": "vitest run tests/unit tests/components tests/smoke"
}
```

**Step 3：写最小失败测试**

`tests/smoke/brand-config.test.ts`：

```ts
import { describe, expect, it } from 'vitest'
import { BRAND } from '../../src/common/brand'

describe('brand configuration', () => {
  it('uses the confirmed product identity and pricing', () => {
    expect(BRAND.name).toBe('流拍')
    expect(BRAND.productName).toBe('liupai')
    expect(BRAND.tagline).toBe('跟着节拍，发现新鲜')
    expect(BRAND.pricing).toEqual({ firstMonth: 3.9, monthly: 4.9, trialDays: 3 })
  })
})
```

**Step 4：确认测试因模块尚不存在而失败**

Run:

```powershell
npm install
npm test -- tests/smoke/brand-config.test.ts
```

Expected: FAIL，提示无法解析 `src/common/brand`。

**Step 5：提交测试基础设施**

```powershell
git add package.json package-lock.json vitest.config.ts tests
git commit -m "test: add desktop vitest harness"
```

---

## Task 1：建立品牌配置与发布配置单一来源

**Files:**
- Create: `src/common/brand.ts`
- Create: `src/common/types/brand.d.ts`
- Modify: `package.json`
- Modify: `build-config/build-pack.js`
- Modify: `src/common/constants.ts`
- Modify: `src/main/app.ts`
- Modify: `src/renderer/core/useApp/useDeeplink/index.ts`
- Modify: `src/renderer/index.html`
- Modify: `src/renderer-lyric/index.html`
- Modify: `src/main/modules/tray.ts`
- Modify: `src/common/utils/renderer.ts`
- Modify: `src/renderer/utils/index.ts`
- Test: `tests/smoke/brand-config.test.ts`
- Create: `tests/unit/brand/protocol.test.ts`

**Step 1：补充协议和品牌常量测试**

```ts
import { describe, expect, it } from 'vitest'
import { BRAND } from '../../../src/common/brand'
import { URL_SCHEME_RXP } from '../../../src/common/constants'

describe('liupai protocol', () => {
  it('accepts liupai deep links', () => {
    expect(BRAND.protocol).toBe('liupai')
    expect(URL_SCHEME_RXP.test('liupai://open/list')).toBe(true)
  })

  it('does not claim the old public protocol', () => {
    expect(URL_SCHEME_RXP.test('lxmusic://open/list')).toBe(false)
  })
})
```

Run: `npm test -- tests/unit/brand/protocol.test.ts`

Expected: FAIL，当前协议仍为 `lxmusic`。

**Step 2：实现品牌常量**

`src/common/brand.ts` 的公开配置固定为：

```ts
export const BRAND = Object.freeze({
  name: '流拍',
  productName: 'liupai',
  appId: 'cn.liupai.music.desktop',
  protocol: 'liupai',
  tagline: '跟着节拍，发现新鲜',
  pricing: {
    trialDays: 3,
    firstMonth: 3.9,
    monthly: 4.9,
  },
  membershipName: '轻享会员',
  maxDevices: 2,
  offlineGraceHours: 24,
})
```

所有组件只从该模块读取名称、价格和试用天数，禁止在多个 Vue 文件中重复硬编码。

**Step 3：替换系统层品牌**

- `package.json`: `name` 改为 `liupai-desktop`，描述改为流拍桌面音乐工具；版本保留 `2.12.2` 作为迁移基线。
- `build-config/build-pack.js`: 使用 `cn.liupai.music.desktop`、`liupai`、`liupai` 协议、快捷方式“流拍”，发布仓库从环境变量 `LIUPAI_GITHUB_OWNER` 和 `LIUPAI_GITHUB_REPO` 读取；未配置时 `publish` 命令明确失败，普通打包不受影响。
- `src/common/constants.ts`、`src/main/app.ts`、`useDeeplink`: 协议改为 `liupai://`。
- 页面标题、托盘、通知默认标题统一为“流拍”。
- 保留同步协议内部常量不变，防止破坏已有局域网同步兼容性。

**Step 4：跑测试与静态构建**

```powershell
npm test -- tests/smoke/brand-config.test.ts tests/unit/brand/protocol.test.ts
npm run lint
npm run build
```

Expected: 测试 PASS；构建生成 `dist/index.html`，其中标题为“流拍”。

**Step 5：提交**

```powershell
git add package.json package-lock.json build-config src tests
git commit -m "feat: establish liupai product identity"
```

---

## Task 2：制作并接入原创图标资产

**Files:**
- Replace: `resources/icons/16x16.png`
- Replace: `resources/icons/32x32.png`
- Replace: `resources/icons/48x48.png`
- Replace: `resources/icons/64x64.png`
- Replace: `resources/icons/128x128.png`
- Replace: `resources/icons/256x256.png`
- Replace: `resources/icons/512x512.png`
- Replace: `resources/icons/icon.png`
- Replace: `resources/icons/icon.ico`
- Replace: `resources/icons/icon.icns`
- Create: `resources/brand/icon-source.png`
- Create: `scripts/build-icons.mjs`
- Create: `tests/smoke/icon-assets.test.ts`

**Step 1：先写资产完整性测试**

测试以下条件：

- 源图是 1024×1024 PNG。
- Windows 必需的 16、32、48、64、128、256、512 PNG 都存在。
- `icon.ico` 和 `icon.icns` 均非空。
- 256×256 图标角落不是纯透明，中心三根节拍柱含暖黄、珊瑚红、青绿色三个色域。

Run: `npm test -- tests/smoke/icon-assets.test.ts`

Expected: FAIL，现有图标不满足流拍品牌色断言。

**Step 2：生成原创源图**

使用 ImageGen 生成一张原创应用图标：

> 深色圆角方形底，中心三根高低不同、略有节奏倾斜感的竖向节拍柱；从左到右使用暖黄、珊瑚红、青绿色；几何、现代、利落，适合 Windows 音乐桌面应用；无文字、无字母、无音符、无人物、无现有品牌标志；1024×1024，边缘清晰，小尺寸仍可辨认。

把最终图保存为 `resources/brand/icon-source.png`。不得使用动漫角色、影视剧照或第三方 Logo。

**Step 3：实现可复现图标构建**

`scripts/build-icons.mjs` 使用 `sharp` 生成 PNG 尺寸，使用项目可用的 ICO/ICNS 转换包生成容器文件。脚本先验证源图比例，再覆盖 `resources/icons` 对应文件。

向 `package.json` 加入：

```json
{
  "build:icons": "node scripts/build-icons.mjs"
}
```

**Step 4：验证**

```powershell
npm run build:icons
npm test -- tests/smoke/icon-assets.test.ts
```

Expected: PASS；所有图标更新时间一致，Windows Explorer 能显示 `icon.ico` 缩略图。

**Step 5：提交**

```powershell
git add resources scripts package.json package-lock.json tests/smoke/icon-assets.test.ts
git commit -m "feat: add original liupai icon set"
```

---

## Task 3：新增四套原创主题并兼容旧主题

**Files:**
- Modify: `src/common/theme/createThemes.js`
- Regenerate: `src/common/theme/index.json`
- Create: `src/common/theme/images/liupai_star_meeting.webp`
- Create: `src/common/theme/images/liupai_rain_clear.webp`
- Create: `src/common/theme/images/liupai_ink_realm.webp`
- Create: `src/common/theme/images/liupai_flame_night.webp`
- Replace: `src/common/theme/images/myzcbg.jpg`
- Modify: `src/lang/zh-cn.json`
- Modify: `src/lang/zh-tw.json`
- Modify: `src/lang/en-us.json`
- Modify: `src/renderer/views/Setting/components/ThemeEditModal/index.vue`
- Modify: `src/renderer/store/utils.ts`
- Create: `tests/unit/theme/theme-compatibility.test.ts`
- Create: `tests/unit/theme/custom-background.test.ts`

**Step 1：写主题兼容测试**

测试：

- 旧主题 ID 集合全部仍存在。
- 新主题 ID 为 `liupai_star_meeting`、`liupai_rain_clear`、`liupai_ink_realm`、`liupai_flame_night`。
- `naruto` ID 继续存在，避免用户旧设置失效，但名称和背景已改为原创“叶影青岚”。
- 新主题背景资源存在且路径可解析。
- 无法读取用户背景时回退到主题默认背景。

Run:

```powershell
npm test -- tests/unit/theme/theme-compatibility.test.ts tests/unit/theme/custom-background.test.ts
```

Expected: FAIL，新主题尚不存在。

**Step 2：生成原创背景**

分别生成 1920×1080 WebP：

- 星轨相逢：暮色天空、彗星轨迹、远处城市灯光、青春相遇气氛，无人物和可识别电影场景。
- 雨幕晴空：雨后现代城市、透光云层、湿润街道倒影，无人物和现有动画构图。
- 墨印秘境：黑墨流动、朱红印记、原创几何符号，无现有作品咒纹或家纹。
- 焰羽夜行：夜青背景、金红焰光、抽象羽状速度线，无角色、刀具或现有作品服饰图案。

为保留 `naruto` ID，把 `myzcbg.jpg` 替换为原创青绿色山林和抽象叶影，不保留可识别角色或村落符号。

**Step 3：扩展主题定义**

在 `createThemes.js` 中追加四个主题，使用多色配置而非单一紫蓝色；原有 ID 顺序和默认回退保持不变。运行：

```powershell
npm run build:theme
```

**Step 4：增强本地背景选项**

复用现有 `ThemeEditModal` 的文件复制逻辑，增加：

- 填充、适应、居中三种尺寸模式。
- 0–16 px 模糊强度。
- 0–60% 可读性遮罩。
- “恢复主题默认背景”操作。

背景始终复制到用户数据目录，不上传云端。保存前验证扩展名和可读性；损坏文件不阻止应用启动。

**Step 5：跑测试**

```powershell
npm run build:theme
npm test -- tests/unit/theme
npm run build
```

Expected: PASS；旧 ID 测试无缺失，四张新图被 Webpack 处理。

**Step 6：提交**

```powershell
git add src/common/theme src/renderer/views/Setting src/renderer/store src/lang tests/unit/theme
git commit -m "feat: add original liupai themes"
```

---

## Task 4：实现会员领域模型、离线缓存和设备摘要 IPC

**Files:**
- Create: `src/common/types/membership.d.ts`
- Create: `src/renderer/services/membership/types.ts`
- Create: `src/renderer/services/membership/state.ts`
- Create: `src/renderer/services/membership/cache.ts`
- Create: `src/renderer/services/membership/entitlements.ts`
- Create: `src/renderer/services/membership/index.ts`
- Create: `src/main/modules/winMain/rendererEvent/membership.ts`
- Modify: `src/main/modules/winMain/rendererEvent/index.ts`
- Modify: `src/common/ipcNames.ts`
- Modify: `src/renderer/utils/ipc.ts`
- Modify: `src/renderer/core/useApp/index.ts`
- Create: `tests/unit/membership/state.test.ts`
- Create: `tests/unit/membership/cache.test.ts`
- Create: `tests/unit/membership/entitlements.test.ts`

**Step 1：写状态与缓存失败测试**

覆盖：

- 云端 `expiresAt` 晚于当前服务器时间时状态为 `active`。
- 新人体验来源映射为 `trial`。
- 最近成功同步不超过 24 小时时，离线保留最后状态。
- 超过 24 小时回退 `basic`，但不抛错、不阻止播放器。
- 会员权益只包含流拍自有主题、自定义外观和增强整理工具。
- `canPlayThirdPartyMusic()` 不依赖会员状态并始终沿用原播放逻辑。

核心断言示例：

```ts
expect(resolveOfflineState(cache, nowPlus(23, 'hours')).tier).toBe('member')
expect(resolveOfflineState(cache, nowPlus(25, 'hours')).tier).toBe('basic')
expect(hasEntitlement('third_party_playback', expiredState)).toBe(true)
```

Run: `npm test -- tests/unit/membership`

Expected: FAIL，模块不存在。

**Step 2：实现纯领域逻辑**

定义联合状态：

```ts
type MembershipTier = 'basic' | 'trial' | 'member'
type MembershipSync = 'idle' | 'loading' | 'online' | 'offline-cache' | 'error'
```

状态保存 `liupaiId`、`tier`、`expiresAt`、`source`、`lastSyncedAt`、`devices`、`errorCode`。所有时间使用服务端返回的 ISO UTC 时间。

**Step 3：实现主进程设备摘要**

主进程读取最小化的 Windows 机器标识和本地安装随机盐，使用 SHA-256 派生 `deviceHash`；IPC 只返回摘要和短设备码，不返回 MachineGuid、MAC、磁盘序列号等原始值。

新增 IPC：

- `membership_get_device_identity`
- `membership_get_cache`
- `membership_save_cache`
- `membership_clear_session`
- `membership_get_payment_assets`

缓存写入现有 Electron Store 的独立 `membership` 命名空间，音乐数据和设置清理不得删除首次身份记录。

**Step 4：在启动流程中接入**

`useApp/index.ts` 在现有数据初始化完成后调用 `membership.init()`：

- 初始化失败只记录错误并进入基础模式。
- 不延迟主窗口超过 1500 ms；网络刷新异步进行。
- 首次未同意隐私说明时不上传设备摘要。

**Step 5：验证**

```powershell
npm test -- tests/unit/membership
npm run lint
npm run build
```

Expected: PASS；模拟网络异常时测试仍返回 `basic` 或合法离线缓存。

**Step 6：提交**

```powershell
git add src/common src/main/modules/winMain src/renderer/services src/renderer/core src/renderer/utils tests/unit/membership
git commit -m "feat: add membership state and secure local cache"
```

---

## Task 5：接入 CloudBase 匿名身份和会员 API

**Files:**
- Modify: `package.json`
- Modify: `build-config/renderer/webpack.config.base.js`
- Create: `src/renderer/services/cloudbase/config.ts`
- Create: `src/renderer/services/cloudbase/client.ts`
- Create: `src/renderer/services/cloudbase/membershipApi.ts`
- Create: `src/renderer/services/cloudbase/errors.ts`
- Modify: `src/renderer/services/membership/index.ts`
- Create: `tests/unit/cloudbase/membership-api.test.ts`
- Create: `tests/unit/cloudbase/config.test.ts`

**Step 1：写 API 合约失败测试**

使用 `vi.stubGlobal('fetch', ...)` 或 SDK 适配器模拟：

- 首次匿名登录后调用 `bootstrapUser`。
- 登录、查询、兑换都携带当前匿名用户凭据或服务端会话。
- 401 清除会话并回到登录态。
- 网络错误读取 24 小时缓存。
- 环境 ID 未配置时返回 `cloud_not_configured`，不无限重试。

**Step 2：注入公开环境配置**

构建时读取：

- `LIUPAI_CLOUDBASE_ENV_ID`
- `LIUPAI_MEMBERSHIP_API_URL`

通过 Webpack `DefinePlugin` 注入公开值。它们不是密钥，可以进入客户端；任何 SecretId、SecretKey、管理员密钥不得有对应客户端变量。

**Step 3：实现 CloudBase 适配器**

加入 `@cloudbase/js-sdk`。`client.ts` 负责：

1. 初始化指定环境。
2. 获取匿名身份。
3. 获取调用凭据。
4. 将请求交给 `membershipApi.ts`。

对外接口固定为：

```ts
bootstrapUser(input)
setPassword(input)
loginWithLiupaiId(input)
getMembership()
redeemCode(code)
registerDevice(deviceHash)
revokeDevice(deviceId)
deleteAccount()
```

**Step 4：实现错误映射**

后端错误码映射为中文可行动文案，例如 `device_limit`、`code_expired`、`rate_limited`、`account_frozen`。不显示服务端堆栈、数据库 ID 或账号是否存在。

**Step 5：验证**

```powershell
npm test -- tests/unit/cloudbase tests/unit/membership
npm run build
```

Expected: PASS；未配置环境时应用仍可启动并使用基础播放器。

**Step 6：提交**

```powershell
git add package.json package-lock.json build-config/renderer src/renderer/services tests/unit/cloudbase
git commit -m "feat: connect desktop membership to cloudbase"
```

---

## Task 6：实现账号、会员中心、卡密和静态收款界面

**Files:**
- Create: `src/renderer/views/Membership/index.vue`
- Create: `src/renderer/views/Membership/components/StatusPanel.vue`
- Create: `src/renderer/views/Membership/components/AccountPanel.vue`
- Create: `src/renderer/views/Membership/components/PaymentPanel.vue`
- Create: `src/renderer/views/Membership/components/RedeemPanel.vue`
- Create: `src/renderer/views/Membership/components/DevicePanel.vue`
- Create: `src/renderer/views/Membership/components/PrivacyConsent.vue`
- Create: `src/renderer/components/layout/MembershipExpiredModal.vue`
- Modify: `src/renderer/App.vue`
- Modify: `src/renderer/router.ts`
- Modify: `src/renderer/components/layout/Aside/NavBar.vue`
- Modify: `src/lang/zh-cn.json`
- Modify: `src/lang/zh-tw.json`
- Modify: `src/lang/en-us.json`
- Create: `resources/payment/README.txt`
- Create: `tests/components/membership/StatusPanel.test.ts`
- Create: `tests/components/membership/PaymentPanel.test.ts`
- Create: `tests/components/membership/RedeemPanel.test.ts`
- Create: `tests/components/membership/PrivacyConsent.test.ts`

**Step 1：写组件失败测试**

覆盖：

- 体验中显示到期日期和“3 天新人体验”，不显示虚假倒计时。
- 会员有效显示流拍号、复制按钮、到期日期。
- 已到期弹窗有“低价开通”“兑换卡密”“继续浏览”三个操作，且可以关闭。
- 支付面板显示微信/支付宝分段切换。
- 二维码文件缺失时不渲染破图，只显示联系运营者说明。
- 卡密输入去空格、转大写；服务端成功前不显示兑换成功。
- 隐私同意前不触发匿名登录和设备上传。

Run: `npm test -- tests/components/membership`

Expected: FAIL，组件不存在。

**Step 2：增加路由与导航**

新增 `/membership` 路由，名称 `Membership`。侧边栏使用现有 SVG sprite 中可辨识的皇冠或票券图标；如现有图标库没有匹配项，则新增一个原创简洁会员图标到 `src/renderer/assets/svgs`，并提供 `aria-label="轻享会员"`。

**Step 3：实现会员中心布局**

会员页采用工作型界面，不做营销落地页：

- 顶部为紧凑状态栏。
- 左列为账号、到期时间、设备。
- 右列为价格、付款方式、卡密兑换。
- 首月文案“新人首月 ¥3.9”，续费文案“之后 ¥4.9/月”。
- 明示“扫码后把流拍号发给运营者，确认到账后人工开通”。
- 不出现“付款已成功”自动状态。

**Step 4：接入支付图片**

`resources/payment` 约定两个可选文件：

- `wechat.png`
- `alipay.png`

打包前由运营者放入真实收款图片。主进程 IPC 检查文件存在和 MIME；缺失时返回 `configured: false`。`build-pack.js` 把该目录加入 `extraResources`。测试使用 fixture data URL，不把真实收款码提交到仓库。

**Step 5：实现柔和到期提示**

只在会员权益从有效转为过期且用户首次进入相关自有功能时显示一次；绝不在歌曲播放到一半时中断。按钮行为：

- 低价开通：跳转会员页付款区域。
- 兑换卡密：跳转并聚焦兑换输入框。
- 继续浏览：关闭弹窗，播放与浏览照常。

**Step 6：测试与可访问性**

```powershell
npm test -- tests/components/membership
npm run lint
npm run build
```

Expected: PASS；Tab 键可遍历会员页，所有图标按钮有可读标签。

**Step 7：提交**

```powershell
git add src/renderer src/lang resources/payment build-config tests/components/membership
git commit -m "feat: add membership account and payment experience"
```

---

## Task 7：重做应用壳层和首页，但保持播放行为

**Files:**
- Modify: `src/renderer/components/layout/Aside/index.vue`
- Modify: `src/renderer/components/layout/Aside/NavBar.vue`
- Modify: `src/renderer/components/layout/Toolbar/index.vue`
- Modify: `src/renderer/components/layout/PlayBar/index.vue`
- Modify: `src/renderer/components/layout/View.vue`
- Create: `src/renderer/views/Home/index.vue`
- Create: `src/renderer/views/Home/components/RecentPanel.vue`
- Create: `src/renderer/views/Home/components/QuickActions.vue`
- Modify: `src/renderer/router.ts`
- Modify: `src/renderer/assets/styles/layout.less`
- Modify: `src/renderer/assets/styles/index.less`
- Create: `tests/components/layout/navigation.test.ts`
- Create: `tests/components/home/home.test.ts`

**Step 1：写导航回归测试**

断言：

- 首页、搜索、排行榜、收藏歌单、下载、设置、轻享会员均可路由。
- 原有搜索、歌单、排行榜、列表和下载路由地址仍然有效。
- 播放条事件名、播放按钮和进度条绑定没有改变。
- 会员状态标签不会改变工具栏宽度或遮挡搜索框。

**Step 2：实现首页**

把 `/` 和未知路由回退到 `/home`。首页读取现有本地列表和播放历史，仅展示：

- 最近播放。
- 用户歌单。
- 本地音乐入口。
- 搜索与排行榜快捷入口。

不新增外部推荐接口，不伪造音乐内容，不引入新的歌曲源。

**Step 3：调整壳层视觉**

- 侧栏首屏明确显示流拍节拍柱标志和“流拍”名称。
- 近黑中性色为骨架，暖黄用于主操作，珊瑚红用于提醒，青绿色用于成功状态。
- 卡片圆角不超过 8 px；页面分区尽量无框。
- 底部播放器保持固定尺寸，动态标题使用省略而不推挤按钮。
- 1280×720 到 1920×1080 均不使用随视口缩放字体。

**Step 4：回归测试**

```powershell
npm test -- tests/components/layout tests/components/home
npm test -- tests/unit/membership
npm run build
```

Expected: PASS；播放相关源文件除模板和样式外无业务逻辑改写。

**Step 5：提交**

```powershell
git add src/renderer tests/components
git commit -m "feat: refresh liupai desktop shell and home"
```

---

## Task 8：增加法律信息、隐私说明和流拍许可

**Files:**
- Create: `licenses/LIUPAI-EULA.zh-CN.txt`
- Create: `licenses/OPEN-SOURCE-NOTICES.txt`
- Create: `licenses/PRIVACY.zh-CN.txt`
- Preserve: `LICENSE`
- Preserve: `licenses/license.rtf`
- Preserve: `licenses/license_zh.txt`
- Modify: `src/renderer/views/Setting/components/SettingAbout.vue`
- Create: `src/renderer/views/Setting/components/SettingLegal.vue`
- Modify: `src/renderer/views/Setting/index.vue`
- Modify: `src/renderer/components/layout/PactModal.vue`
- Modify: `build-config/build-pack.js`
- Create: `tests/smoke/license-notices.test.ts`

**Step 1：写许可证保留测试**

断言：

- 根目录 `LICENSE` 仍含 `Apache License` 和 `Version 2.0`。
- `OPEN-SOURCE-NOTICES.txt` 明确列出上游项目 `lyswhut/lx-music-desktop`、Apache-2.0 和源地址。
- 流拍 EULA 不声称上游代码为完全原创。
- 安装包配置同时包含上游许可和流拍 EULA。

Run: `npm test -- tests/smoke/license-notices.test.ts`

Expected: FAIL，新文件尚不存在。

**Step 2：编写三份中文法律文件**

- `LIUPAI-EULA.zh-CN.txt`：流拍品牌、原创主题、新增功能和运营规则。
- `OPEN-SOURCE-NOTICES.txt`：上游项目与第三方依赖归属。
- `PRIVACY.zh-CN.txt`：匿名 UID、设备摘要、会员记录、保存期限、删除申请和联系方式。

不删除、不改写根 `LICENSE`，不移除法定归属。

**Step 3：更新设置页**

“关于流拍”显示版本、品牌和支持联系；“开源及第三方许可”作为独立设置项，可查看上游归属；隐私说明和流拍许可可在应用内打开。

原 `PactModal` 改为当前流拍使用说明，但保留进入开源许可的明显链接。更新链接指向运营者最终 GitHub Releases，而不是上游更新源。

**Step 4：验证**

```powershell
npm test -- tests/smoke/license-notices.test.ts
npm run build
```

Expected: PASS；`dist` 和 electron-builder `extraResources` 包含法律文件。

**Step 5：提交**

```powershell
git add LICENSE licenses src/renderer/views/Setting src/renderer/components/layout/PactModal.vue build-config tests/smoke/license-notices.test.ts
git commit -m "docs: add liupai legal and privacy notices"
```

---

## Task 9：端到端视觉验证和 Windows 打包

**Files:**
- Create: `tests/e2e/liupai-shell.spec.ts`
- Create: `tests/e2e/membership.spec.ts`
- Create: `scripts/check-release.mjs`
- Create: `docs/release/2026-07-29-liupai-v1-checklist.md`
- Modify: `package.json`

**Step 1：增加 Playwright 验收**

测试开发版 Electron 或本地渲染页，覆盖：

- 1280×720、1440×900、1920×1080 三种视口。
- 首页、搜索、会员页、支付切换、卡密错误、设置主题页。
- 深浅主题、长歌名、无收款码、离线会员缓存。
- 页面无横向溢出，导航、底栏和弹窗无重叠。

每种视口保存截图到 `test-results/visual`。

**Step 2：增加发布检查脚本**

`scripts/check-release.mjs` 验证：

- 没有 `LIUPAI_ADMIN_KEY`、SecretId、SecretKey 明文。
- 公开包不包含 `tools/operator`。
- 收款码缺失时警告但不让普通开发构建失败；执行正式发布命令时必须明确确认是否配置。
- 应用名、图标、协议、许可证和 CloudBase 环境 ID 均符合发布配置。
- 不包含新增的第三方动漫图片。

向 `package.json` 加入：

```json
{
  "test:e2e": "playwright test",
  "release:check": "node scripts/check-release.mjs",
  "release:win:x64": "npm run test && npm run build && npm run release:check && npm run pack:win:setup:x64 && npm run pack:win:portable:x64"
}
```

**Step 3：运行全部验证**

```powershell
npm test
npm run lint
npm run build
npm run test:e2e
npm run release:check
```

Expected: 全部 PASS，无未处理控制台异常；截图人工复核无文字和控件重叠。

**Step 4：构建安装版和便携版**

在已经设置 `LIUPAI_CLOUDBASE_ENV_ID`、`LIUPAI_MEMBERSHIP_API_URL`、`LIUPAI_GITHUB_OWNER`、`LIUPAI_GITHUB_REPO` 的 PowerShell 会话中：

```powershell
npm run pack:win:setup:x64
npm run pack:win:portable:x64
```

Expected:

- `build/liupai-v2.12.2-x64-Setup.exe`
- `build/liupai-v2.12.2-x64-portable.exe`

**Step 5：安装包冒烟验证**

1. 在干净 Windows 用户目录安装 Setup。
2. 验证开始菜单、桌面快捷方式、托盘和任务栏都显示“流拍”与新图标。
3. 首次离线启动能进入基础播放器。
4. 首次联网同意隐私说明后获得流拍号和一次 3 天体验。
5. 关闭并重开不会重复领取体验。
6. 便携版在新目录启动，能登录同一流拍号，且设备总数不超过 2。

把结果、截图路径、包 SHA-256 写入 `docs/release/2026-07-29-liupai-v1-checklist.md`。

**Step 6：最终提交**

```powershell
git add package.json scripts tests/e2e docs/release
git commit -m "build: verify liupai windows release"
git status --short
```

Expected: 工作区干净；发布包不加入 Git 历史。

