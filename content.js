/**
 * bili封见主义 - 内容脚本
 * 随机替换B站所有封面（视频/直播/广告）为 images/ 中的自定义图片
 *
 * 核心策略：扫描所有 img/source/video 元素及 CSS 背景图，
 * 通过尺寸过滤区分封面与图标，不依赖B站 CSS 类名（兼容任意版本更新）。
 *
 * @version 2.1.0
 */
if (window.__bili_fengjian__) {
  // 已注入，跳过
} else {
  window.__bili_fengjian__ = true;
  (function () {
    'use strict';

    // ==================== 常量配置 ====================
    /** 封面最小尺寸阈值（px），小于此值视为图标/头像 */
    var MIN_COVER_SIZE = 60;
    /** 定时扫描间隔（ms），兜底 SPA 页面切换 */
    var SCAN_INTERVAL_MS = 2000;
    /** MutationObserver 属性过滤列表 */
    var ATTRIBUTE_FILTER = ['src', 'srcset', 'data-src', 'data-srcset', 'poster', 'style'];

    // ==================== 图片列表（由 update.js 自动维护） ====================
    // IMAGE_FILES_START
    var IMAGE_FILES = [
      "image (1).png",
      "image (10).png",
      "image (11).png",
      "image (12).png",
      "image (13).png",
      "image (14).png",
      "image (15).png",
      "image (16).png",
      "image (17).png",
      "image (18).png",
      "image (19).png",
      "image (2).png",
      "image (20).png",
      "image (21).png",
      "image (22).png",
      "image (23).png",
      "image (24).png",
      "image (25).png",
      "image (26).png",
      "image (27).png",
      "image (28).png",
      "image (29).png",
      "image (3).png",
      "image (30).png",
      "image (31).png",
      "image (32).png",
      "image (33).png",
      "image (34).png",
      "image (35).png",
      "image (36).png",
      "image (37).png",
      "image (38).png",
      "image (4).png",
      "image (5).png",
      "image (6).png",
      "image (7).png",
      "image (8).png",
      "image (9).png"
    ];
    // IMAGE_FILES_END

    // ==================== 状态管理 ====================
    var enabled = true;
    var replacedElements = new WeakSet();
    /** 预缓存的扩展图片 URL 列表，避免重复计算 */
    var cachedImageUrls = null;

    // ==================== 工具函数 ====================

    /**
     * 获取扩展内置图片的完整 chrome-extension:// URL 列表
     * 结果会被缓存，仅在 enabled 切换或图片列表变化时重建
     * @returns {string[]}
     */
    function getImageUrls() {
      if (!cachedImageUrls) {
        cachedImageUrls = IMAGE_FILES.map(function (filename) {
          try {
            return chrome.runtime.getURL('images/' + encodeURI(filename));
          } catch (e) {
            // chrome.runtime.getURL 失败时返回空字符串，跳过该图片
            return '';
          }
        }).filter(Boolean);
      }
      return cachedImageUrls;
    }

    /**
     * 从 URL 列表中随机选取一个
     * @param {string[]} urls
     * @returns {string}
     */
    function pickRandom(urls) {
      return urls[Math.floor(Math.random() * urls.length)];
    }

    /**
     * 获取元素的渲染尺寸（取多来源的最大值）
     * @param {Element} el
     * @returns {{w: number, h: number}}
     */
    function getElementSize(el) {
      return {
        w: el.naturalWidth || el.width || el.clientWidth || 0,
        h: el.naturalHeight || el.height || el.clientHeight || 0
      };
    }

    /**
     * 判断元素是否太小（图标/头像/emoji）
     * @param {Element} el
     * @returns {boolean}
     */
    function isTooSmall(el) {
      var size = getElementSize(el);
      return size.w > 0 && size.h > 0 && (size.w < MIN_COVER_SIZE || size.h < MIN_COVER_SIZE);
    }

    /**
     * 获取元素的所有可能 src 值
     * @param {Element} el
     * @returns {string}
     */
    function getAnySrc(el) {
      return el.src || el.getAttribute('data-src') ||
             el.getAttribute('data-srcset') || el.currentSrc || '';
    }

    // ==================== 替换逻辑 ====================

    /**
     * 替换 img/source 元素的图片源
     * @param {Element} el - 目标元素
     * @param {string[]} imageUrls - 候选图片 URL 列表
     * @param {boolean} [force=false] - 强制替换（跳过尺寸检查，用于懒加载场景）
     */
    function replaceImage(el, imageUrls, force) {
      if (!enabled || replacedElements.has(el)) return;
      if (el.tagName !== 'IMG' && el.tagName !== 'SOURCE') return;
      if (!force && isTooSmall(el)) return;

      var src = getAnySrc(el);
      if (!src) return;

      replacedElements.add(el);
      var newUrl = pickRandom(imageUrls);

      if (el.tagName === 'SOURCE') {
        el.srcset = newUrl;
      } else {
        el.src = newUrl;
        el.srcset = '';
        el.style.objectFit = 'cover';
      }
    }

    /**
     * 替换 video 元素的 poster 封面
     * @param {Element} el
     * @param {string[]} imageUrls
     */
    function replaceVideoPoster(el, imageUrls) {
      if (!enabled || replacedElements.has(el)) return;
      if (el.tagName !== 'VIDEO') return;

      var poster = el.getAttribute('poster');
      if (!poster) return;

      replacedElements.add(el);
      el.setAttribute('poster', pickRandom(imageUrls));
    }

    /**
     * 替换 CSS background-image
     * 仅处理有内联 style 且包含 background-image 的元素，避免 getComputedStyle 全量扫描
     * @param {Element} el
     * @param {string[]} imageUrls
     */
    function replaceBackground(el, imageUrls) {
      if (!enabled || replacedElements.has(el)) return;

      var inlineStyle = el.getAttribute('style') || '';
      if (!/background-image/i.test(inlineStyle)) return;

      var computedBg = window.getComputedStyle(el).backgroundImage;
      if (!computedBg || computedBg === 'none') return;

      replacedElements.add(el);
      el.style.backgroundImage = 'url(' + pickRandom(imageUrls) + ')';
      el.style.backgroundSize = 'cover';
      el.style.backgroundPosition = 'center';
    }

    // ==================== 扫描引擎 ====================

    /**
     * 全量扫描：遍历所有 img/source/video[poster] 及内联背景图元素
     */
    function scanAll() {
      if (!enabled) return;
      var imageUrls = getImageUrls();
      if (!imageUrls.length) return;

      // 合并为单次查询，减少 DOM 遍历
      var elements = document.querySelectorAll(
        'img, source, video[poster], [style*="background-image"], [style*="background:"]'
      );

      for (var i = 0; i < elements.length; i++) {
        var el = elements[i];
        var tag = el.tagName;
        if (tag === 'IMG' || tag === 'SOURCE') {
          replaceImage(el, imageUrls);
        } else if (tag === 'VIDEO') {
          replaceVideoPoster(el, imageUrls);
        } else {
          replaceBackground(el, imageUrls);
        }
      }
    }

    /**
     * 处理新增 DOM 节点及其子节点
     * @param {Node} node
     * @param {string[]} imageUrls
     */
    function processNewNode(node, imageUrls) {
      if (node.nodeType !== Node.ELEMENT_NODE) return;

      var tag = node.tagName;
      if (tag === 'IMG' || tag === 'SOURCE') {
        replaceImage(node, imageUrls);
      } else if (tag === 'VIDEO') {
        replaceVideoPoster(node, imageUrls);
      } else {
        replaceBackground(node, imageUrls);
      }

      // 递归处理子节点中的图片
      if (node.querySelectorAll) {
        var children = node.querySelectorAll('img, source, video[poster]');
        for (var i = 0; i < children.length; i++) {
          var child = children[i];
          if (child.tagName === 'VIDEO') {
            replaceVideoPoster(child, imageUrls);
          } else {
            replaceImage(child, imageUrls);
          }
        }
      }
    }

    // ==================== DOM 监听 ====================

    /**
     * MutationObserver 回调
     * 处理节点新增（childList）和属性变化（懒加载 src 设置）
     */
    var mutationObserver = new MutationObserver(function (mutations) {
      if (!enabled) return;
      var imageUrls = getImageUrls();
      if (!imageUrls.length) return;

      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];

        if (m.type === 'childList') {
          for (var j = 0; j < m.addedNodes.length; j++) {
            processNewNode(m.addedNodes[j], imageUrls);
          }
        }

        if (m.type === 'attributes' && m.target.nodeType === Node.ELEMENT_NODE) {
          // 属性变化时强制替换（懒加载：尺寸可能为 0）
          replaceImage(m.target, imageUrls, true);
          replaceVideoPoster(m.target, imageUrls);
        }
      }
    });

    mutationObserver.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ATTRIBUTE_FILTER
    });

    // ==================== 定时兜底 ====================

    /** 使用 requestIdleCallback 的非关键扫描，降低主线程压力 */
    var scanIntervalId = null;

    function scheduleIdleScan() {
      var doScan = function () {
        if (enabled) scanAll();
      };

      if (window.requestIdleCallback) {
        window.requestIdleCallback(doScan, { timeout: SCAN_INTERVAL_MS });
      } else {
        doScan();
      }
    }

    scanIntervalId = setInterval(scheduleIdleScan, SCAN_INTERVAL_MS);

    // ==================== 开关控制 ====================

    /**
     * 从 storage 加载 enabled 状态
     */
    function loadConfig() {
      try {
        chrome.storage.local.get('enabled', function (result) {
          if (chrome.runtime.lastError) {
            // storage 不可用时保持默认值
            return;
          }
          enabled = result.enabled !== false;
        });
      } catch (e) {
        // 扩展上下文失效时静默降级
      }
    }

    /**
     * 监听 storage 变化，实时响应开关切换
     */
    function watchConfig() {
      try {
        chrome.storage.onChanged.addListener(function (changes, areaName) {
          if (areaName === 'local' && changes.enabled) {
            enabled = changes.enabled.newValue;
          }
        });
      } catch (e) {
        // 扩展上下文失效时静默降级
      }
    }

    // ==================== 资源清理 ====================

    /**
     * 页面卸载时清理定时器和观察器
     */
    function cleanup() {
      if (scanIntervalId) {
        clearInterval(scanIntervalId);
        scanIntervalId = null;
      }
      mutationObserver.disconnect();
      cachedImageUrls = null;
    }

    window.addEventListener('beforeunload', cleanup);
    window.addEventListener('pagehide', cleanup);

    // ==================== 启动 ====================

    loadConfig();
    watchConfig();
    scanAll();
  })();
}