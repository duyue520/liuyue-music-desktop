# 流拍 CloudBase 会员后台与运营台实施计划

> **执行要求：** 本计划与桌面端计划并行但独立实施。使用 `subagent-driven-development` 分任务执行；每个服务端规则先用纯函数和内存仓库测试，再接 CloudBase 数据库。管理员密钥、腾讯云 SecretId 和 SecretKey 永不写入仓库或公开安装包。

**目标：** 在 CloudBase 免费体验环境中实现匿名身份、流拍号密码登录、一次性 3 天体验、两设备限制、会员查询、云端卡密、人工开通、冻结与审计，并提供仅运营者本机使用的流拍运营台。

**架构：** 用户接口和管理员接口使用两个独立云函数入口，共享无状态领域服务和仓库接口。客户端使用 CloudBase 匿名 UID 做首次身份，流拍号密码登录使用服务端会话令牌；会员和卡密写操作只发生在云函数。运营台是独立 Electron 工具，管理员密钥由 Electron `safeStorage` 加密保存，不进入渲染进程或公开客户端。

**技术栈：** Node.js 22、TypeScript、CloudBase Node SDK、CloudBase CLI、Vitest、Electron、原生 `crypto.scrypt`、文档数据库事务。

---

## Task 0：创建 CloudBase 工作区和测试框架

**Files:**
- Create: `cloudbase/package.json`
- Create: `cloudbase/tsconfig.json`
- Create: `cloudbase/vitest.config.ts`
- Create: `cloudbase/src/shared/env.ts`
- Create: `cloudbase/tests/env.test.ts`
- Modify: `.gitignore`

**Step 1：写环境配置失败测试**

```ts
import { describe, expect, it } from 'vitest'
import { parseServerEnv } from '../src/shared/env'

describe('server environment', () => {
  it('rejects missing admin key hash', () => {
    expect(() => parseServerEnv({
      CLOUDBASE_ENV_ID: 'liupai-prod',
      LIUPAI_ADMIN_KEY_HASH: '',
    })).toThrow('LIUPAI_ADMIN_KEY_HASH')
  })
})
```

**Step 2：创建独立包**

`cloudbase/package.json` 脚本：

```json
{
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "build": "tsc -p tsconfig.json",
  "deploy:user": "tcb fn deploy membership-api --force",
  "deploy:admin": "tcb fn deploy membership-admin-api --force"
}
```

依赖使用 `@cloudbase/node-sdk`；开发依赖使用 TypeScript、Vitest、`@cloudbase/cli` 和 Node 类型。

**Step 3：隔离秘密**

`.gitignore` 增加：

```gitignore
cloudbase/.env
cloudbase/.env.*
!cloudbase/.env.example
tools/operator/.operator-data/
resources/payment/wechat.png
resources/payment/alipay.png
```

`.env.example` 只列变量名和用途，不提供真实密钥值。管理员哈希通过 CloudBase 控制台环境变量配置。

**Step 4：验证并提交**

```powershell
npm --prefix cloudbase install
npm --prefix cloudbase test
npm --prefix cloudbase run typecheck
git add cloudbase .gitignore
git commit -m "chore: scaffold cloudbase membership services"
```

Expected: 测试 PASS，仓库搜索不到真实密钥格式。

---

## Task 1：定义会员领域模型与服务器时间计算

**Files:**
- Create: `cloudbase/src/shared/types.ts`
- Create: `cloudbase/src/domain/membership.ts`
- Create: `cloudbase/src/domain/liupaiId.ts`
- Create: `cloudbase/tests/domain/membership.test.ts`
- Create: `cloudbase/tests/domain/liupaiId.test.ts`

**Step 1：先写失败测试**

覆盖：

- 新体验准确增加 72 小时。
- 续费从 `max(now, currentExpiresAt)` 增加天数。
- 过期状态不覆盖历史来源。
- 流拍号格式匹配 `LP-XXXX-XXXX`，排除 `0/O/1/I` 易混字符。
- 生成 10,000 个编号无重复。

关键断言：

```ts
expect(extendMembership(now, null, 3)).toEqual(addDays(now, 3))
expect(extendMembership(now, addDays(now, 5), 30)).toEqual(addDays(now, 35))
expect(isLiupaiId('LP-7K4M-9Q2D')).toBe(true)
```

Run: `npm --prefix cloudbase test -- tests/domain`

Expected: FAIL，领域模块不存在。

**Step 2：实现纯函数**

`membership.ts` 只接受显式传入的 `now`，不得直接读取客户端时间。定义：

- `resolveMembershipState`
- `extendMembership`
- `createTrialWindow`
- `canUseOfflineCache`

`liupaiId.ts` 使用 `crypto.randomInt` 和安全字符集生成编号；数据库唯一索引负责最终冲突保护。

**Step 3：验证和提交**

```powershell
npm --prefix cloudbase test -- tests/domain
npm --prefix cloudbase run typecheck
git add cloudbase
git commit -m "feat: add membership domain rules"
```

---

## Task 2：实现密码、会话和管理员认证

**Files:**
- Create: `cloudbase/src/security/password.ts`
- Create: `cloudbase/src/security/session.ts`
- Create: `cloudbase/src/security/adminAuth.ts`
- Create: `cloudbase/tests/security/password.test.ts`
- Create: `cloudbase/tests/security/session.test.ts`
- Create: `cloudbase/tests/security/adminAuth.test.ts`

**Step 1：写安全测试**

覆盖：

- 密码至少 10 位且包含字母和数字。
- `scrypt` 使用随机 16 字节盐，同一密码产生不同摘要。
- 验证使用 `timingSafeEqual`。
- 会话原始令牌为 32 随机字节的 base64url，数据库只保存 SHA-256 哈希。
- 管理员密钥只与 `LIUPAI_ADMIN_KEY_HASH` 做恒时比较。
- 错误密码不泄露账号是否存在。

**Step 2：实现**

密码参数固定记录在摘要版本中，以便未来迁移：

```ts
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }
```

会话默认 30 天到期，每次调用校验用户状态、设备状态和令牌哈希。管理员接口只接受 `Authorization: Bearer <admin-key>`，日志永不记录该请求头。

**Step 3：验证和提交**

```powershell
npm --prefix cloudbase test -- tests/security
npm --prefix cloudbase run typecheck
git add cloudbase/src/security cloudbase/tests/security
git commit -m "feat: secure passwords sessions and admin access"
```

---

## Task 3：定义数据库仓库、集合和索引

**Files:**
- Create: `cloudbase/src/repositories/membershipRepository.ts`
- Create: `cloudbase/src/repositories/cloudbaseRepository.ts`
- Create: `cloudbase/src/repositories/inMemoryRepository.ts`
- Create: `cloudbase/database/indexes.json`
- Create: `cloudbase/database/security-rules.json`
- Create: `cloudbase/scripts/ensure-indexes.ts`
- Create: `cloudbase/tests/repositories/repository-contract.test.ts`

**Step 1：写仓库合约测试**

同一套测试分别运行内存实现和 CloudBase 集成实现，验证：

- `liupaiId` 唯一。
- `deviceHash` 全局可查，用于防重复体验。
- 同一 UID 的会员记录唯一。
- 卡密哈希唯一。
- 同一 UID + 卡密哈希的兑换唯一。
- 事务失败时会员和兑换次数均不部分更新。

**Step 2：定义集合**

使用：

- `users`
- `devices`
- `memberships`
- `sessions`
- `activationCodes`
- `redemptions`
- `adminAudit`
- `rateLimits`
- `serviceUsage`

`database/indexes.json` 明确配置唯一和查询索引。客户端数据库规则设为默认拒绝直接读写；所有数据通过云函数访问。

**Step 3：实现事务仓库**

仓库提供：

```ts
interface MembershipRepository {
  runTransaction<T>(work: (tx: MembershipTransaction) => Promise<T>): Promise<T>
  findUserByUid(uid: string): Promise<UserRecord | null>
  findUserByLiupaiId(liupaiId: string): Promise<UserRecord | null>
  listActiveDevices(uid: string): Promise<DeviceRecord[]>
  appendAudit(entry: AdminAuditRecord): Promise<void>
}
```

卡密兑换和管理员加天必须在 `runTransaction` 中同时更新会员、兑换和审计。

**Step 4：验证和提交**

```powershell
npm --prefix cloudbase test -- tests/repositories
npm --prefix cloudbase run typecheck
git add cloudbase
git commit -m "feat: add cloudbase repository and indexes"
```

---

## Task 4：实现首次启动、匿名 UID、三天体验和设备限制

**Files:**
- Create: `cloudbase/src/services/bootstrapService.ts`
- Create: `cloudbase/src/services/deviceService.ts`
- Create: `cloudbase/tests/services/bootstrapService.test.ts`
- Create: `cloudbase/tests/services/deviceService.test.ts`

**Step 1：写失败测试**

覆盖：

- 新 UID + 新流拍号 + 新设备获得一次 3 天体验。
- 任一 UID、流拍号或设备摘要已领取过体验时不再发放。
- 同一账号重复 bootstrap 返回原账号和原到期时间。
- 第三台设备被拒绝并返回现有设备清单。
- 撤销旧设备后可登记新设备。
- 冻结用户不能新增设备。

**Step 2：实现 bootstrap 事务**

顺序：

1. 从 CloudBase 函数上下文取得可信 UID，不接受请求体伪造 UID。
2. 标准化并哈希校验 `deviceHash` 格式。
3. 在事务内检查 UID 和设备历史。
4. 生成唯一流拍号。
5. 创建用户、设备、会员和 3 天体验记录。
6. 返回流拍号、会员状态和设备列表。

重复请求必须幂等，网络重试不能多发体验。

**Step 3：验证和提交**

```powershell
npm --prefix cloudbase test -- tests/services/bootstrapService.test.ts tests/services/deviceService.test.ts
npm --prefix cloudbase run typecheck
git add cloudbase
git commit -m "feat: issue one-time trials and enforce device limits"
```

---

## Task 5：实现流拍号密码登录和账号管理

**Files:**
- Create: `cloudbase/src/services/authService.ts`
- Create: `cloudbase/src/services/rateLimitService.ts`
- Create: `cloudbase/tests/services/authService.test.ts`
- Create: `cloudbase/tests/services/rateLimitService.test.ts`

**Step 1：写失败测试**

覆盖：

- 首次账号可设置符合规则的密码。
- 正确流拍号和密码签发会话。
- 错误账号与错误密码返回相同 `invalid_credentials`。
- 连续失败逐步增加等待，达到阈值后设置 `lockedUntil`。
- 会话到期、设备撤销、用户冻结后立即失效。
- 密码重置撤销该用户全部旧会话。
- 用户可申请删除数据，删除后会话立即失效。

**Step 2：实现认证服务**

`setPassword` 仅允许当前可信匿名 UID 对自己的初始账号设置；后续修改要求有效会话和旧密码。`loginWithLiupaiId` 成功后：

- 登记或刷新设备。
- 创建 30 天会话。
- 更新 `lastLoginAt`。
- 清零失败计数。
- 只返回一次原始会话令牌。

**Step 3：实现限速**

按流拍号哈希、设备摘要和来源 IP 摘要三维限速；IP 只保存短期摘要。响应返回可显示的 `retryAfterSeconds`。

**Step 4：验证和提交**

```powershell
npm --prefix cloudbase test -- tests/services/authService.test.ts tests/services/rateLimitService.test.ts
npm --prefix cloudbase run typecheck
git add cloudbase
git commit -m "feat: add liupai id login and rate limiting"
```

---

## Task 6：实现会员查询与云端卡密原子兑换

**Files:**
- Create: `cloudbase/src/services/membershipService.ts`
- Create: `cloudbase/src/services/codeService.ts`
- Create: `cloudbase/tests/services/membershipService.test.ts`
- Create: `cloudbase/tests/services/codeService.test.ts`

**Step 1：写失败测试**

覆盖：

- 有效会员返回服务器时间、到期时间、来源和权益版本。
- 30 天、90 天和自定义天数正确叠加。
- 卡密只保存 SHA-256 哈希。
- 已过期、停用、达到次数上限的卡密不修改会员。
- 同一账号不能重复兑换同一卡密。
- 并发兑换最后一个名额只有一个成功。
- 事务异常不增加兑换计数。

**Step 2：实现卡密格式**

运营台生成 20 个安全随机字节，显示为易输入的分组大写字符串；服务端规范化后哈希。明文只在创建响应中返回一次，数据库和日志均不记录。

**Step 3：实现兑换事务**

事务内：

1. 查询卡密哈希并校验状态和截止时间。
2. 检查 `redemptions` 唯一记录。
3. 使用服务器时间计算新到期日。
4. 更新会员和兑换计数。
5. 写入兑换记录。

**Step 4：验证和提交**

```powershell
npm --prefix cloudbase test -- tests/services/membershipService.test.ts tests/services/codeService.test.ts
npm --prefix cloudbase run typecheck
git add cloudbase
git commit -m "feat: add cloud membership and atomic code redemption"
```

---

## Task 7：建立用户 API 与管理员 API 云函数

**Files:**
- Create: `cloudbase/functions/membership-api/index.ts`
- Create: `cloudbase/functions/membership-api/package.json`
- Create: `cloudbase/functions/membership-admin-api/index.ts`
- Create: `cloudbase/functions/membership-admin-api/package.json`
- Create: `cloudbase/src/http/router.ts`
- Create: `cloudbase/src/http/response.ts`
- Create: `cloudbase/tests/http/membership-api.test.ts`
- Create: `cloudbase/tests/http/admin-api.test.ts`

**Step 1：写路由合约测试**

用户 API：

- `POST /v1/bootstrap`
- `POST /v1/password`
- `POST /v1/login`
- `GET /v1/membership`
- `POST /v1/codes/redeem`
- `POST /v1/devices`
- `DELETE /v1/devices/:id`
- `DELETE /v1/account`

管理员 API：

- `GET /v1/users/:liupaiId`
- `POST /v1/users/:liupaiId/grants`
- `POST /v1/users/:liupaiId/freeze`
- `POST /v1/users/:liupaiId/reset-password`
- `POST /v1/codes`
- `GET /v1/audit`
- `GET /v1/usage`

测试 CORS 只允许配置的桌面客户端请求方式；错误响应固定为 `{ code, message, requestId }`，不返回堆栈。

**Step 2：实现最小路由层**

- 用户函数从 CloudBase 上下文获得匿名 UID。
- 登录后的接口还验证服务端会话。
- 管理员函数第一步验证管理员 Bearer 密钥。
- 管理员每次写操作必须要求非空 `reason` 并写审计。
- 所有响应包含服务端 `now`，供客户端判断缓存。

**Step 3：验证和提交**

```powershell
npm --prefix cloudbase test -- tests/http
npm --prefix cloudbase run build
git add cloudbase
git commit -m "feat: expose membership and admin cloud functions"
```

---

## Task 8：实现成本用量保护

**Files:**
- Create: `cloudbase/src/services/usageGuard.ts`
- Create: `cloudbase/src/services/logPolicy.ts`
- Create: `cloudbase/tests/services/usageGuard.test.ts`
- Create: `cloudbase/docs/COST-CONTROLS.zh-CN.md`

**Step 1：写保护规则测试**

覆盖：

- 月使用量小于 70% 正常。
- 达到 70% 返回运营提醒。
- 达到 90% 禁止批量活动码和非必要统计。
- bootstrap、登录、查询会员、人工续费等核心操作仍可用。
- 日志自动去除密码、卡密、会话令牌、管理员密钥和原始设备标识。

**Step 2：实现**

`usageGuard` 从 `serviceUsage` 读取运营者每天同步的用量快照，若没有数据则采用保守模式但不阻断核心账号接口。批量卡密上限固定为每次 100 个。

`COST-CONTROLS.zh-CN.md` 写清：

- 不开启按量自动付费。
- 免费环境每 6 个月人工检查续期。
- 每周查看资源点。
- 达到 70% 和 90% 时执行的动作。
- GitHub Releases 承载安装包。

**Step 3：验证和提交**

```powershell
npm --prefix cloudbase test -- tests/services/usageGuard.test.ts
git add cloudbase
git commit -m "feat: guard cloudbase free-tier usage"
```

---

## Task 9：实现私有“流拍运营台”

**Files:**
- Create: `tools/operator/main.cjs`
- Create: `tools/operator/preload.cjs`
- Create: `tools/operator/index.html`
- Create: `tools/operator/renderer.js`
- Create: `tools/operator/styles.css`
- Create: `tools/operator/api.cjs`
- Create: `tools/operator/secure-store.cjs`
- Create: `tools/operator/electron-builder.cjs`
- Create: `tests/operator/api.test.ts`
- Create: `tests/operator/secure-store.test.ts`
- Modify: `package.json`

**Step 1：写失败测试**

覆盖：

- 管理员密钥经 Electron `safeStorage` 加密后才落盘。
- 渲染进程 API 不返回明文管理员密钥。
- 搜索流拍号前做格式验证。
- 加 7、30、90 天和自定义天数都要求填写原因。
- 创建卡密时明文只在本次结果中显示。
- 操作失败不把表单误标为成功。

**Step 2：实现主进程 API 边界**

`preload.cjs` 只暴露：

```js
window.operatorApi = {
  configure(endpoint, adminKey),
  findUser(liupaiId),
  grantMembership(liupaiId, days, reason),
  freezeUser(liupaiId, frozen, reason),
  resetPassword(liupaiId, reason),
  createCodes(input),
  listAudit(cursor),
  getUsage(),
}
```

真实网络请求和密钥解密只在 `main.cjs` / `api.cjs` 中发生。

**Step 3：实现紧凑运营界面**

界面包含：

- 流拍号搜索。
- 用户状态、到期时间、设备数。
- 7/30/90 天分段选项和自定义天数。
- 冻结/恢复二次确认。
- 卡密批量生成、复制和 CSV 导出。
- 最近审计和免费额度提示。

不把运营台路由、源文件或图标打进公开流拍安装包。

**Step 4：增加脚本**

```json
{
  "operator:dev": "electron tools/operator/main.cjs",
  "operator:pack": "electron-builder --config tools/operator/electron-builder.cjs --win portable --x64"
}
```

运营台产物固定为 `private-build/流拍运营台.exe`，该目录加入 `.gitignore`。

**Step 5：验证和提交**

```powershell
npm test -- tests/operator
npm run operator:dev
npm run operator:pack
git add tools/operator tests/operator package.json package-lock.json .gitignore
git commit -m "feat: add private liupai operator console"
```

Expected: 测试 PASS；运营台能在模拟 API 下完成搜索、开通、卡密和审计流程。

---

## Task 10：部署 CloudBase 并完成真实联调

**Files:**
- Create: `cloudbase/cloudbaserc.json`
- Create: `cloudbase/scripts/smoke-api.ts`
- Create: `cloudbase/docs/DEPLOY.zh-CN.md`
- Create: `cloudbase/docs/OPERATIONS.zh-CN.md`
- Create: `docs/release/2026-07-29-cloudbase-verification.md`

**Step 1：准备腾讯云环境**

运营者在腾讯云完成：

1. 个人实名认证。
2. 创建 CloudBase 免费体验环境。
3. 开启匿名登录。
4. 关闭自动按量付费。
5. 在云函数环境变量中配置 `LIUPAI_ADMIN_KEY_HASH`。
6. 本机 PowerShell 设置 `CLOUDBASE_ENV_ID`。

管理员原始密钥在运营者电脑本地生成并立即录入运营台，不发到聊天、不提交 Git。

**Step 2：部署数据库规则和索引**

```powershell
npm --prefix cloudbase run build
npx --prefix cloudbase tcb login
npx --prefix cloudbase tcb db:push --env $env:CLOUDBASE_ENV_ID
node cloudbase/dist/scripts/ensure-indexes.js
```

Expected: 九个集合和所需唯一索引存在，客户端默认不能直接写会员集合。

**Step 3：部署函数**

```powershell
npm --prefix cloudbase run deploy:user -- --env $env:CLOUDBASE_ENV_ID
npm --prefix cloudbase run deploy:admin -- --env $env:CLOUDBASE_ENV_ID
```

Expected: 两个函数部署成功，管理员函数未配置正确 Bearer 密钥时返回 401。

**Step 4：执行真实冒烟测试**

`smoke-api.ts` 使用测试匿名账号完成：

1. bootstrap 并获得 `LP-XXXX-XXXX`。
2. 验证 3 天体验。
3. 重复 bootstrap 不增加到期时间。
4. 设置密码并登录。
5. 运营台生成单次 7 天活动码。
6. 客户端兑换后到期日增加 7 天。
7. 同码重复兑换失败。
8. 第三台设备失败，撤销旧设备后成功。
9. 冻结后会话失效，恢复后可重新登录。

**Step 5：全量验证**

```powershell
npm --prefix cloudbase test
npm --prefix cloudbase run typecheck
npm --prefix cloudbase run build
node cloudbase/dist/scripts/smoke-api.js
npm test
npm run build
```

Expected: 全部 PASS。

**Step 6：记录发布证据**

`docs/release/2026-07-29-cloudbase-verification.md` 记录：

- 环境创建日期和免费体验到期检查日期。
- 函数版本号。
- 数据库索引检查结果。
- 冒烟账号随后已删除的确认。
- 当前资源点占用。
- 管理员密钥未进入仓库的扫描结果。

运行秘密扫描：

```powershell
git grep -n -E "SecretId|SecretKey|LIUPAI_ADMIN_KEY=|Authorization: Bearer [A-Za-z0-9_-]{20,}"
```

Expected: 无真实凭据命中。

**Step 7：最终提交**

```powershell
git add cloudbase docs/release/2026-07-29-cloudbase-verification.md
git commit -m "ops: document cloudbase deployment verification"
git status --short
```

Expected: 工作区干净；CloudBase、桌面客户端和运营台三条链路均有自动测试和真实冒烟记录。

