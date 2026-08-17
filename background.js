/**
 * bili封见主义 - 后台服务
 * 初始化默认配置
 * @version 2.1.0
 */
chrome.runtime.onInstalled.addListener(function () {
  try {
    chrome.storage.local.get('enabled', function (result) {
      if (chrome.runtime.lastError) return;
      if (result.enabled === undefined) {
        chrome.storage.local.set({ enabled: true });
      }
    });
  } catch (e) {
    // 静默降级
  }
});