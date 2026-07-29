# Light Member Redesign

## Goal

Turn the Electron/Vue music app into a publishable paid product with a soft membership experience:

- Rename and rebrand the app later in the implementation phase.
- Add a "Light Member" membership system.
- Support new-user trial days, low first-month price copy, activation codes, activity codes, renewal discounts, and visible redemption entry points.
- Keep custom music sources as user-imported sources, not as a paid entitlement.

## Compliance Boundary

The bundled third-party source scripts in the adjacent download package are custom LX music-source scripts. They can return playable URLs through LX's `musicUrl` custom-source API, but several scripts appear to call third-party or aggregated APIs and may not be safe to monetize.

The implementation will not:

- Bundle those third-party source scripts as paid content.
- Gate third-party platform music behind a paid "full playback" membership wall.
- Add code that bypasses platform restrictions, signatures, cookies, or access controls.
- Remove required Apache-2.0 license notices from this derivative app.

The implementation can:

- Keep custom source import available for users who bring their own sources.
- Add legal example sources, such as iTunes preview and Internet Archive public audio.
- Gate app features, user experience, and legally owned or licensed content.
- Include a configurable trial-wall component that is only enabled for owned or licensed content providers.

## Product Model

The first version will be an offline activation-code MVP.

Membership copy:

- Product name: Light Member / 轻享会员
- Trial: new users receive 3 days
- First-month promo copy: 3.9 yuan
- Normal monthly copy: 4.9 yuan
- Main CTAs: "低价开通", "兑换卡密", "继续浏览"

Activity mechanics:

- New-user trial: first launch grants 3 trial days automatically.
- Activation code: a monthly code grants 30 days.
- Trial code: a campaign code grants a shorter duration, such as 1 to 7 days.
- Renewal discount code: extends the current expiry date instead of replacing it.
- Invite reward: initially represented by a generated/redeemable activity code worth 7 days. Later it can be backed by a server.

## User Experience

Startup:

- The app checks local membership state before showing the main experience.
- If the user has an active trial or membership, the app continues normally.
- If expired or never activated, the app shows a soft membership modal.
- The modal has two actions: "低价开通" and "继续浏览".

Membership Center:

- Shows current status: trial, active member, expired, or not activated.
- Shows expiry date and remaining days.
- Shows a clear activation-code input.
- Shows promo cards for trial, first-month price, invitation reward, and renewal discount.
- Keeps tone restrained and friendly: "轻享会员" rather than aggressive payment language.

Trial Wall:

- The app will include a reusable trial-wall component and service hook.
- It will not be attached to third-party custom sources.
- It can be enabled later for owned/licensed content providers.

## Data Storage

The offline MVP stores membership data locally:

- activation status
- expiry timestamp
- first-launch timestamp
- trial claimed flag
- redeemed code hashes
- last campaign code metadata

The data should live in the app's existing settings/storage pattern where possible. If that path is too coupled, a small isolated membership storage module will be added.

## Code Validation

Activation codes should be locally verifiable without a server for the MVP:

- Codes encode duration and campaign type.
- Codes include a signature/HMAC-like checksum using an app-side secret.
- The app stores redeemed code hashes to prevent simple repeat redemption.

This is not strong anti-crack protection. It is enough for a low-price first release and keeps the product simple. The design leaves room for a later server-backed validator.

## Architecture

Modules:

- `membership/core`: membership state, expiry checks, trial grant, code validation.
- `membership/storage`: load/save activation state.
- `membership/ui`: modal and membership center components.
- `membership/campaign`: campaign definitions and code types.

Renderer integration:

- Add membership initialization during app startup.
- Add membership modal near the existing layout modal system.
- Add membership center entry in settings/about or a visible toolbar/menu location.

Main process integration:

- No payment secrets in main process for MVP.
- If later server validation is added, main process may own secure HTTP validation and device identity.

## Testing

Test first:

- New user receives 3 trial days.
- Expired user is detected correctly.
- Monthly activation code extends expiry by 30 days.
- Renewal code extends from current expiry when active.
- Redeemed code cannot be reused.
- Invalid/tampered code fails with a clear error.

UI verification:

- Membership modal renders without blocking basic navigation when "继续浏览" is selected.
- Membership center displays correct status and expiry text.

## Release Notes

Before publishing, keep Apache-2.0 license attribution and notices. Rename/rebrand assets without claiming the original app or third-party music sources as proprietary paid content.

