# bili封见主义

Chrome 浏览器扩展，使用 `images/` 文件夹里的图像随机覆盖 B 站所有封面（视频、直播、广告）。

## 安装

1. Chrome 打开 `chrome://extensions/`
2. 开启"开发者模式"
3. 点击"加载已解压的扩展程序"，选择本目录

## 使用

- 加载后打开 B 站，封面自动被随机替换
- 点击插件图标弹出开关，可关闭/开启功能
- 点击"保存设置"生效，点击"恢复默认"重置

## 更换图片

- **替换同名文件**：保持文件名不变，覆盖后刷新 B 站页面即可生效
- **新增/删除图片**：添加或删除 `.png/.jpg` 等图片文件后，运行 `node update.js` 同步列表，再重新加载插件

## 技术说明

- Manifest V3，支持 Chrome/Edge 等 Chromium 内核浏览器
- 通过 `chrome.storage.local` 在 popup 和 content script 之间同步配置
- 使用 `MutationObserver` 监听动态加载的新封面
- 使用 `encodeURI` 处理中文文件名
- 注入保护标记防止重复执行
