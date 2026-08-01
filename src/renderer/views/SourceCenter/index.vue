<template>
  <main class="scroll" :class="$style.sourceCenter">
    <header :class="$style.header">
      <div>
        <p :class="$style.eyebrow">LIBRARY & EXTENSIONS</p>
        <h1>内容中心</h1>
      </div>
      <p :class="$style.headerHint">流月优先整理属于你的音乐</p>
    </header>

    <section :class="$style.primary" aria-labelledby="local-library-title">
      <div :class="$style.primaryIcon" aria-hidden="true">
        <svg-icon name="nav-local" />
      </div>
      <div :class="$style.primaryContent">
        <p :class="$style.sectionLabel">推荐开始</p>
        <h2 id="local-library-title">把本地音乐放进你的流月</h2>
        <p>扫描电脑中的音频文件，建立只属于你的媒体库。播放记录、收藏和歌单都会围绕本地内容展开。</p>
      </div>
      <router-link to="/local" :class="$style.primaryAction" aria-label="前往本地音乐扫描">
        <span>扫描本地音乐</span>
        <svg-icon name="arrow-right" />
      </router-link>
    </section>

    <section :class="$style.guides" aria-labelledby="library-guide-title">
      <div :class="$style.sectionHeading">
        <div>
          <p :class="$style.sectionLabel">你的内容</p>
          <h2 id="library-guide-title">从自己的音乐开始</h2>
        </div>
        <span>快速、私密、无需账户</span>
      </div>
      <ol :class="$style.steps">
        <li>
          <span :class="$style.stepNumber">1</span>
          <div><strong>选择文件夹</strong><p>支持常见音频格式，也可直接拖入文件。</p></div>
        </li>
        <li>
          <span :class="$style.stepNumber">2</span>
          <div><strong>检查扫描结果</strong><p>重复文件与无法识别的项目会单独标记。</p></div>
        </li>
        <li>
          <span :class="$style.stepNumber">3</span>
          <div><strong>开始整理与聆听</strong><p>让播放记录、收藏和歌单慢慢长成你的习惯。</p></div>
        </li>
      </ol>
    </section>

    <section :class="$style.extension" aria-labelledby="extension-title">
      <div :class="$style.extensionTitle">
        <span :class="$style.status" aria-hidden="true"></span>
        <div>
          <p :class="$style.sectionLabel">未来扩展</p>
          <h2 id="extension-title">受控内容扩展</h2>
        </div>
      </div>
      <p :class="$style.extensionCopy">扩展能力尚未开放。流月不会执行第三方脚本，不会连接音乐平台，也不会提供任何绕过限制的功能。</p>
      <div :class="$style.extensionFooter">
        <p>请仅导入你拥有权利使用的内容，并尊重创作者与平台规则。</p>
        <button type="button" disabled aria-disabled="true" title="该功能将在完成安全设计后开放">暂未开放</button>
      </div>
    </section>
  </main>
</template>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.sourceCenter { height: 100%; box-sizing: border-box; overflow-y: auto; padding: 24px 28px 34px; }
.header { display: flex; min-height: 66px; align-items: flex-start; justify-content: space-between; gap: 18px; border-bottom: 1px solid var(--color-primary-light-500-alpha-500); }
.header h1 { margin-top: 4px; font-size: 24px; line-height: 1.2; }
.eyebrow, .sectionLabel { color: var(--color-font-label); font-size: 10px; font-weight: 600; letter-spacing: 0; }
.headerHint { padding-top: 8px; color: var(--color-font-label); font-size: 12px; text-align: right; }

.primary { display: grid; grid-template-columns: 52px minmax(0, 1fr) auto; align-items: center; gap: 18px; margin-top: 26px; padding: 22px; border: 1px solid var(--color-primary-light-500-alpha-500); border-radius: 8px; background: linear-gradient(120deg, var(--color-primary-light-100-alpha-200), transparent 62%); }
.primaryIcon { display: flex; width: 52px; height: 52px; align-items: center; justify-content: center; border: 1px solid var(--color-primary-light-500-alpha-500); border-radius: 8px; color: var(--color-primary); }
.primaryIcon :global(.svg-icon) { width: 27px; height: 27px; }
.primaryContent h2, .sectionHeading h2, .extensionTitle h2 { margin-top: 4px; color: var(--color-font); font-size: 18px; line-height: 1.3; }
.primaryContent > p:last-child, .extensionCopy { margin-top: 8px; color: var(--color-font-label); font-size: 13px; line-height: 1.65; }
.primaryAction { display: inline-flex; min-height: 40px; align-items: center; justify-content: center; gap: 8px; padding: 0 13px; border: 1px solid var(--color-primary); border-radius: 6px; background: var(--color-primary); color: var(--color-primary-dark-1000); font-size: 13px; font-weight: 600; transition: transform @transition-fast, box-shadow @transition-fast, background @transition-fast; }
.primaryAction :global(.svg-icon) { width: 15px; height: 15px; }
.primaryAction:hover { box-shadow: 0 10px 20px rgba(0, 0, 0, .13); transform: translateY(-2px); }
.primaryAction:focus-visible, .extension button:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 3px; }

.guides { padding: 28px 0; border-bottom: 1px solid var(--color-primary-light-500-alpha-500); }
.sectionHeading { display: flex; align-items: end; justify-content: space-between; gap: 16px; }
.sectionHeading > span { color: var(--color-font-label); font-size: 12px; }
.steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-top: 18px; }
.steps li { display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 10px; min-width: 0; padding: 8px 0; }
.stepNumber { display: flex; width: 24px; height: 24px; align-items: center; justify-content: center; border-radius: 50%; background: var(--color-primary-light-500-alpha-500); color: var(--color-primary); font-size: 11px; font-weight: 700; }
.steps strong { color: var(--color-font); font-size: 13px; }
.steps p { margin-top: 5px; color: var(--color-font-label); font-size: 12px; line-height: 1.55; }

.extension { margin-top: 26px; padding: 20px 0 0; }
.extensionTitle { display: flex; align-items: center; gap: 11px; }
.status { width: 8px; height: 8px; border-radius: 50%; background: var(--color-font-label); opacity: .65; }
.extensionCopy { max-width: 670px; }
.extensionFooter { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--color-primary-light-500-alpha-500); }
.extensionFooter p { max-width: 600px; color: var(--color-font-label); font-size: 12px; line-height: 1.55; }
.extension button { min-width: 88px; min-height: 34px; padding: 0 11px; border: 1px solid var(--color-primary-light-500-alpha-500); border-radius: 6px; background: transparent; color: var(--color-font-label); font-size: 12px; cursor: not-allowed; opacity: .75; }

@media (max-width: 760px) {
  .sourceCenter { padding: 18px; }
  .header, .sectionHeading, .extensionFooter { align-items: flex-start; flex-flow: column nowrap; }
  .headerHint { padding-top: 0; text-align: left; }
  .primary { grid-template-columns: 52px minmax(0, 1fr); }
  .primaryAction { grid-column: 1 / -1; width: 100%; }
  .steps { grid-template-columns: 1fr; gap: 4px; }
}
</style>
