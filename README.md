<p align="center"><img width="160" src="./doc/images/liuyue-icon.png" alt="流月图标"></p>

# 流月音乐桌面版

流月是一款基于 Electron 与 Vue 构建的本地音乐与个人音乐工具桌面应用。

## 下载与安装

请从 [GitHub Releases](https://github.com/duyue520/liuyue-music-desktop/releases) 获取 Windows 安装包或便携版。安装包未配置自动更新服务时，请在 Releases 页面手动获取新版本。

## 功能

- 本地音乐、播放列表与播放控制
- 桌面歌词、主题与显示设置
- 数据导入导出与个人设置
- 可选的开放 API 与自定义扩展

## 界面预览

以下为流月当前界面的功能预览，实际显示内容会随本地音乐、主题和窗口设置变化。

![流月主界面](./doc/images/liuyue-main.png)

![流月轻享会员页面](./doc/images/liuyue-membership.png)

## 数据与扩展

流月不提供或承诺任何第三方音乐平台曲库。用户自行配置的扩展只能用于用户有权使用的内容；流月会员功能不会作为第三方音乐播放或下载的收费条件。

默认数据目录：

- Windows：`%APPDATA%/liuyue-music-desktop`
- Windows 便携版：程序目录内的 `portable` 文件夹
- macOS：`~/Library/Application Support/liuyue-music-desktop`
- Linux：`$XDG_CONFIG_HOME/liuyue-music-desktop` 或 `~/.config/liuyue-music-desktop`

## 开放 API

开放 API 会在本机启动一个 HTTP 服务，提供播放控制等接口，适合与用户自己的工具联动。该功能默认关闭；启用后仅应在受信任的本机或局域网环境使用。

## 轻享会员

轻享会员页面目前用于展示后续的服务计划与活动入口。账号、卡密、支付、体验期、设备管理和权益同步都需要流月服务端完成验证；服务接入前，客户端不会生成订单、不会确认到账，也不会显示虚假的会员状态。

## 问题反馈

请在 [流月仓库 Issues](https://github.com/duyue520/liuyue-music-desktop/issues) 提交问题，并附上系统版本、流月版本、复现步骤和必要日志。

## 开源与声明

本项目基于上游 [`lyswhut/lx-music-desktop`](https://github.com/lyswhut/lx-music-desktop) 的 Apache-2.0 授权代码继续开发。上游授权与第三方声明保留于 [LICENSE](./LICENSE)、[NOTICE](./NOTICE) 和 [OPEN-SOURCE-NOTICES](./licenses/OPEN-SOURCE-NOTICES.txt)；流月新增功能的使用条款见 [流月软件使用许可协议](./licenses/LIUYUE-EULA.zh-CN.txt)。
