// bili封见主义 后台服务
const DEFAULT_CONFIG = { enabled: true };

// 初始化默认配置
chrome.runtime.onInstalled.addListener(function () {
  chrome.storage.local.get(['enabled'], function (result) {
    if (result.enabled === undefined) {
      chrome.storage.local.set(DEFAULT_CONFIG);
    }
  });
});

