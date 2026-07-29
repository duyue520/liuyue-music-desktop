/* eslint-disable @typescript-eslint/no-var-requires */
// import Vue from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'


const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/home',
      name: 'Home',
      component: require('./views/Home/index.vue').default,
      meta: {
        name: 'Home',
        nav: 'Home',
      },
    },
    {
      path: '/search',
      name: 'Search',
      component: require('./views/Search/index.vue').default,
      meta: {
        name: 'Search',
        nav: 'Search',
      },
    },
    {
      path: '/local',
      name: 'Local',
      component: require('./views/Local/index.vue').default,
      meta: {
        name: 'Local',
        nav: 'Local',
      },
    },
    {
      path: '/songList/list',
      name: 'SongList',
      component: require('./views/songList/List/index.vue').default,
      meta: {
        name: 'SongList',
        nav: 'Search',
      },
    },
    {
      path: '/songList/detail',
      name: 'SongListDetail',
      component: require('./views/songList/Detail/index.vue').default,
      meta: {
        name: 'SongList',
        nav: 'Search',
      },
    },
    {
      path: '/leaderboard',
      name: 'Leaderboard',
      component: require('./views/Leaderboard/index.vue').default,
      meta: {
        name: 'Leaderboard',
        nav: 'Home',
      },
    },
    {
      path: '/list',
      name: 'List',
      component: require('./views/List/index.vue').default,
      meta: {
        name: 'List',
        nav: 'List',
      },
    },
    {
      path: '/source-center',
      name: 'SourceCenter',
      component: require('./views/SourceCenter/index.vue').default,
      meta: {
        name: 'SourceCenter',
        nav: 'SourceCenter',
      },
    },
    {
      path: '/download',
      name: 'Download',
      component: require('./views/Download/index.vue').default,
      meta: {
        name: 'Download',
        nav: 'Download',
      },
    },
    {
      path: '/setting',
      name: 'Setting',
      component: require('./views/Setting/index.vue').default,
      meta: {
        name: 'Setting',
        nav: 'Setting',
      },
    },
    { path: '/:pathMatch(.*)*', redirect: '/home' },
  ],
  linkActiveClass: 'active-link',
  linkExactActiveClass: 'exact-active-link',
})


export default router
