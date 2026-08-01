<template lang="pug">
div(:ref="setStageElement" :class="$style.stage" :data-motion-level="motionLevel" aria-hidden="true")
  div(:class="$style.image")
  div(:class="$style.tint")
  div(v-if="motionLevel != 'performance'" :class="$style.pulse")
</template>

<script lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from '@common/utils/vueTools'
import { resolveMotionLevel, type MotionLevel } from '@renderer/services/stage/motionCapability'

export default {
  name: 'ThemeStage',
  props: {
    visible: {
      type: Boolean,
      required: true,
    },
  },
  setup(props: { visible: boolean }) {
    const motionLevel = ref<MotionLevel>('balanced')
    const stageElement = ref<HTMLElement | null>(null)
    let animationFrame: number | null = null
    let mounted = false

    const stopMotion = () => {
      if (animationFrame == null) return
      window.cancelAnimationFrame(animationFrame)
      animationFrame = null
    }

    const renderFrame = (timestamp: number) => {
      if (!mounted || !props.visible || motionLevel.value != 'enhanced') {
        animationFrame = null
        return
      }

      stageElement.value?.style.setProperty('--stage-phase', String((timestamp % 12000) / 12000))
      animationFrame = window.requestAnimationFrame(renderFrame)
    }

    const startMotion = () => {
      if (!mounted || !props.visible || motionLevel.value != 'enhanced' || animationFrame != null) return
      animationFrame = window.requestAnimationFrame(renderFrame)
    }

    const setStageElement = (element: HTMLElement | null) => {
      stageElement.value = element
    }

    onMounted(() => {
      mounted = true
      const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
      const deviceMemory = Reflect.get(navigator, 'deviceMemory')
      motionLevel.value = resolveMotionLevel({
        preference: 'auto',
        reducedMotion: mediaQuery?.matches ?? false,
        cores: navigator.hardwareConcurrency ?? 4,
        memoryGb: typeof deviceMemory == 'number' ? deviceMemory : 4,
      })
      startMotion()
    })

    watch(() => props.visible, visible => {
      if (visible) startMotion()
      else stopMotion()
    })

    onBeforeUnmount(() => {
      mounted = false
      stopMotion()
    })

    return {
      motionLevel,
      setStageElement,
    }
  },
}
</script>

<style lang="less" module>
.stage {
  --stage-phase: 0;
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: -1;
}

.image,
.tint,
.pulse {
  position: absolute;
  inset: -8%;
}

.image {
  background: var(--background-image) var(--background-image-position) no-repeat;
  background-size: var(--background-image-size);
  filter: blur(28px);
  opacity: .3;
  transform: scale(1.08);
}

.tint {
  background-color: var(--color-app-background);
  opacity: .72;
}

.pulse {
  background-color: var(--color-primary);
  border-radius: 50%;
  filter: blur(90px);
  opacity: .12;
  transform: translate3d(calc((var(--stage-phase) - .5) * 8%), calc((.5 - var(--stage-phase)) * 6%), 0) scale(1.15);
}

.stage[data-motion-level='performance'] .image {
  filter: none;
  opacity: .18;
  transform: none;
}

.stage[data-motion-level='balanced'] .pulse {
  opacity: .08;
}
</style>
