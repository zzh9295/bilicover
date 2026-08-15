// bili封见主义 弹窗脚本
(function () {
  'use strict';

  var toggleSwitch = document.getElementById('toggleSwitch');
  var saveBtn = document.getElementById('saveBtn');
  var resetBtn = document.getElementById('resetBtn');
  var statusEl = document.getElementById('status');

  // 显示状态消息
  function showStatus(msg, isError) {
    statusEl.textContent = msg;
    statusEl.className = 'status' + (isError ? ' error' : '');
    setTimeout(function () {
      statusEl.textContent = '';
      statusEl.className = 'status';
    }, 2000);
  }

  // 加载当前配置
  function loadConfig() {
    chrome.storage.local.get({ enabled: true }, function (result) {
      toggleSwitch.checked = result.enabled;
    });
  }

  // 保存配置
  function saveConfig() {
    var config = { enabled: toggleSwitch.checked };
    chrome.storage.local.set(config, function () {
      showStatus('设置已保存');
    });
  }

  // 恢复默认配置
  function resetConfig() {
    chrome.storage.local.set({ enabled: true }, function () {
      toggleSwitch.checked = true;
      showStatus('已恢复默认设置');
    });
  }

  // 事件绑定
  saveBtn.addEventListener('click', saveConfig);
  resetBtn.addEventListener('click', resetConfig);

  // 初始化
  loadConfig();
})();