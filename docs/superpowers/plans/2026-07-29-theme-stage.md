# Liuyue Theme Stage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a theme-aware immersive playback stage with automatic performance tiers and reduced-motion safety.

**Architecture:** A pure capability module chooses `performance`, `balanced`, or `enhanced` from user preference, reduced-motion, and conservative device signals. A focused stage layer consumes only existing theme CSS variables and player state, while the existing player detail continues to own lyrics, controls, and audio visualizer lifecycle.

**Tech Stack:** Electron, Vue 3, TypeScript, Less, Vitest, existing theme and player stores.

---

### Task 1: Motion Capability Contract

**Files:**
- Create: `tests/unit/stage/motion-capability.test.ts`
- Create: `src/renderer/services/stage/motionCapability.ts`

- [ ] **Step 1: Write failing capability tests**

```ts
expect(resolveMotionLevel({ preference: 'auto', reducedMotion: true, cores: 16, memoryGb: 16 })).toBe('performance')
expect(resolveMotionLevel({ preference: 'auto', reducedMotion: false, cores: 4, memoryGb: 4 })).toBe('balanced')
expect(resolveMotionLevel({ preference: 'auto', reducedMotion: false, cores: 8, memoryGb: 8 })).toBe('enhanced')
expect(resolveMotionLevel({ preference: 'enhanced', reducedMotion: false, cores: 2, memoryGb: 2 })).toBe('enhanced')
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run tests/unit/stage/motion-capability.test.ts`

Expected: FAIL because `motionCapability.ts` does not exist.

- [ ] **Step 3: Implement the pure resolver**

```ts
export type MotionPreference = 'auto' | 'performance' | 'balanced' | 'enhanced'
export type MotionLevel = Exclude<MotionPreference, 'auto'>

export const resolveMotionLevel = ({ preference, reducedMotion, cores, memoryGb }: MotionCapabilityInput): MotionLevel => {
  if (reducedMotion) return 'performance'
  if (preference != 'auto') return preference
  return cores >= 8 && memoryGb >= 8 ? 'enhanced' : 'balanced'
}
```

- [ ] **Step 4: Run focused verification**

Run: `npx vitest run tests/unit/stage/motion-capability.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit the capability contract**

```powershell
git add tests/unit/stage/motion-capability.test.ts src/renderer/services/stage/motionCapability.ts
git commit -m "feat: add stage motion capability"
```

### Task 2: Theme-Aware Stage Layer

**Files:**
- Create: `tests/unit/stage/theme-stage-contract.test.ts`
- Create: `src/renderer/components/layout/PlayDetail/ThemeStage.vue`
- Modify: `src/renderer/components/layout/PlayDetail/index.vue`

- [ ] **Step 1: Write the stage markup contract**

```ts
expect(stage).toContain('var(--background-image)')
expect(stage).toContain('data-motion-level')
expect(stage).toContain('requestAnimationFrame')
expect(stage).not.toMatch(/fetch\(|WebSocket|three/i)
expect(playerDetail).toContain('<ThemeStage')
```

- [ ] **Step 2: Run the contract test to verify it fails**

Run: `npx vitest run tests/unit/stage/theme-stage-contract.test.ts`

Expected: FAIL because `ThemeStage.vue` does not exist.

- [ ] **Step 3: Implement the stage component**

```vue
<template>
  <div :class="$style.stage" :data-motion-level="motionLevel" aria-hidden="true">
    <div :class="$style.image" />
    <div :class="$style.tint" />
    <div v-if="motionLevel != 'performance'" :class="$style.pulse" />
  </div>
</template>
```

Use CSS variables `--background-image`, `--color-app-background`, and `--color-primary`. Start and stop one `requestAnimationFrame` loop only for enhanced motion and only while the component is mounted.

- [ ] **Step 4: Mount the layer below existing player content**

Add `<ThemeStage :visible="visibled" />` immediately after the existing `.bg` element in `PlayDetail/index.vue`. Preserve `z-index: -1` behavior for the background and do not change lyric, comment, control, or audio visualizer conditions.

- [ ] **Step 5: Run focused verification**

Run: `npx vitest run tests/unit/stage/theme-stage-contract.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit the stage layer**

```powershell
git add tests/unit/stage/theme-stage-contract.test.ts src/renderer/components/layout/PlayDetail/ThemeStage.vue src/renderer/components/layout/PlayDetail/index.vue
git commit -m "feat: add theme-aware playback stage"
```

### Task 3: Full Integration Verification

**Files:**
- Modify: `docs/superpowers/specs/2026-07-29-theme-stage-design.md`

- [ ] **Step 1: Run complete automated verification**

Run: `npx vitest run`, `npm run lint`, `npm run build:renderer`, and `npm run build:main`.

Expected: all commands exit successfully.

- [ ] **Step 2: Capture real Electron screenshots**

Launch the built app with an isolated temporary data directory. Capture the player detail in balanced and enhanced modes, then verify the image is nonblank, text and controls remain visible, and no remote network source is required.

- [ ] **Step 3: Record verification evidence**

Append the exact successful commands and screenshot paths to the design document.

- [ ] **Step 4: Commit verification record**

```powershell
git add docs/superpowers/specs/2026-07-29-theme-stage-design.md
git commit -m "docs: verify liuyue theme stage"
```
