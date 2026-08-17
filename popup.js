/**
 * bili封见主义 - 弹窗脚本
 * 提供开关控制和配置管理
 * @version 2.1.0
 */
(function () {
  'use strict';

  // ==================== DOM 引用 ====================
  var toggleSwitch = document.getElementById('toggleSwitch');
  var saveButton = document.getElementById('saveBtn');
  var resetButton = document.getElementById('resetBtn');
  var statusText = document.getElementById('status');

  /** 状态消息自动消失的定时器 */
  var statusTimer = null;

  // ==================== 状态显示 ====================

  /**
   * 显示状态消息，2 秒后自动消失
   * @param {string} message - 消息文本
   * @param {boolean} [isError=false] - 是否为错误消息
   */
  function showStatus(message, isError) {
    if (!statusText) return;

    // 清除上一个定时器，避免消息被提前覆盖
    if (statusTimer) {
      clearTimeout(statusTimer);
    }

    statusText.textContent = message;
    statusText.className = 'status' + (isError ? ' error' : '');

    statusTimer = setTimeout(function () {
      statusText.textContent = '';
      statusText.className = 'status';
      statusTimer = null;
    }, 2000);
  }

  // ==================== 配置管理 ====================

  /**
   * 从 storage 加载当前配置
   */
  function loadConfig() {
    try {
      chrome.storage.local.get({ enabled: true }, function (result) {
        if (chrome.runtime.lastError) {
          showStatus('加载配置失败', true);
          return;
        }
        if (toggleSwitch) {
          toggleSwitch.checked = result.enabled;
        }
      });
    } catch (e) {
      showStatus('扩展上下文失效', true);
    }
  }

  /**
   * 保存当前配置到 storage
   */
  function saveConfig() {
    try {
      var config = { enabled: toggleSwitch ? toggleSwitch.checked : true };
      chrome.storage.local.set(config, function () {
        if (chrome.runtime.lastError) {
          showStatus('保存失败', true);
          return;
        }
        showStatus('设置已保存');
      });
    } catch (e) {
      showStatus('保存失败', true);
    }
  }

  /**
   * 恢复默认配置
   */
  function resetConfig() {
    try {
      chrome.storage.local.set({ enabled: true }, function () {
        if (chrome.runtime.lastError) {
          showStatus('重置失败', true);
          return;
        }
        if (toggleSwitch) {
          toggleSwitch.checked = true;
        }
        showStatus('已恢复默认设置');
      });
    } catch (e) {
      showStatus('重置失败', true);
    }
  }

  // ==================== 事件绑定 ====================

  if (saveButton) {
    saveButton.addEventListener('click', saveConfig);
  }
  if (resetButton) {
    resetButton.addEventListener('click', resetConfig);
  }

  // ==================== 初始化 ====================

  loadConfig();
})();