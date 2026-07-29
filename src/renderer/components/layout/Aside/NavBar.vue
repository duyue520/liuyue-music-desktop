<template>
  <nav :class="$style.menu" :aria-label="$t('navigation')">
    <ul :class="$style.list">
      <li v-for="item in primaryMenus" :key="item.to">
        <NavItem v-bind="item" :active="$route.meta.nav == item.name" />
      </li>
    </ul>
    <ul :class="[$style.list, $style.footer]">
      <li v-for="item in footerMenus" :key="item.to">
        <NavItem v-bind="item" :active="$route.meta.nav == item.name" />
      </li>
    </ul>
  </nav>
</template>

<script lang="ts">
import { useI18n } from '@root/lang'
import { computed } from '@common/utils/vueTools'

import NavItem from './NavItem.vue'

export default {
  name: 'NavBar',
  components: {
    NavItem,
  },
  setup() {
    const t = useI18n()

    const primaryMenus = computed(() => [
      {
        to: '/home',
        label: t('home'),
        icon: '#icon-nav-home',
        name: 'Home',
      },
      {
        to: '/search',
        label: t('search'),
        icon: '#icon-nav-search',
        name: 'Search',
      },
      {
        to: '/local',
        label: t('local_music'),
        icon: '#icon-nav-local',
        name: 'Local',
      },
      {
        to: '/list',
        label: t('my_list'),
        icon: '#icon-nav-playlist',
        name: 'List',
      },
      {
        to: '/source-center',
        label: t('source_center'),
        icon: '#icon-nav-source',
        name: 'SourceCenter',
      },
      {
        to: '/download',
        label: t('download'),
        icon: '#icon-nav-download',
        name: 'Download',
      },
    ])

    const footerMenus = computed(() => [
      {
        to: '/setting',
        label: t('setting'),
        icon: '#icon-nav-settings',
        name: 'Setting',
      },
    ])

    return {
      primaryMenus,
      footerMenus,
    }
  },
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.menu {
  display: flex;
  flex: auto;
  min-height: 0;
  flex-flow: column nowrap;
  padding: 8px 7px 10px;
  -webkit-app-region: no-drag;
}

.list {
  display: flex;
  flex-flow: column nowrap;
  gap: 3px;

  li {
    flex: none;
  }
}

.footer {
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid var(--color-primary-light-500-alpha-500);
}
</style>
