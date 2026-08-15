// bili封见主义 内容脚本
// 注入保护标记，防止重复注册
if (window.__bili_fengjian_zhuyi_injected__) {
  // 已注入，跳过
} else {
  window.__bili_fengjian_zhuyi_injected__ = true;
  (function () {
    'use strict';

    // IMAGE_FILES_START
    const IMAGE_FILES = [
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

    let enabled = true;
    let replacedElements = new WeakSet();

    // 将图片文件名转为完整 chrome-extension URL
    function getImageUrls() {
      return IMAGE_FILES.map(function (file) {
        return chrome.runtime.getURL('images/' + encodeURI(file));
      });
    }

    // 随机获取一张图片 URL
    function getRandomImageUrl(imageUrls) {
      return imageUrls[Math.floor(Math.random() * imageUrls.length)];
    }

    // 判断元素是否可能是封面图片
    function isCoverImage(el) {
      if (el.tagName !== 'IMG' && el.tagName !== 'SOURCE') return false;
      // 排除小图标、头像等
      var w = el.naturalWidth || el.width || el.clientWidth || 0;
      var h = el.naturalHeight || el.height || el.clientHeight || 0;
      if (w > 0 && h > 0 && (w < 40 || h < 40)) return false;
      // 排除已处理的
      if (replacedElements.has(el)) return false;
      return true;
    }

    // 替换封面图片
    function replaceCover(el, imageUrls) {
      if (!enabled) return;
      if (!isCoverImage(el)) return;
      replacedElements.add(el);

      var newUrl = getRandomImageUrl(imageUrls);
      if (el.tagName === 'SOURCE') {
        el.srcset = newUrl;
      } else {
        el.style.objectFit = 'cover';
        el.src = newUrl;
        el.srcset = '';
      }
    }

    // 替换背景图片
    function replaceBackgroundImage(el, imageUrls) {
      if (!enabled) return;
      var bg = window.getComputedStyle(el).backgroundImage;
      if (!bg || bg === 'none') return;
      if (replacedElements.has(el)) return;
      replacedElements.add(el);

      var newUrl = getRandomImageUrl(imageUrls);
      el.style.backgroundImage = 'url(' + newUrl + ')';
      el.style.backgroundSize = 'cover';
      el.style.backgroundPosition = 'center';
    }

    // 扫描并替换页面中的封面
    function scanAndReplace() {
      if (!enabled) return;
      var imageUrls = getImageUrls();

      // 视频封面 - 各种封面选择器
      var coverSelectors = [
        // 视频卡片封面
        '.bili-video-card__cover img',
        '.bili-video-card__cover source',
        '.bili-video-card__cover--wrap img',
        '.bili-video-card__cover--wrap source',
        // 视频详情页封面
        '.video-cover img',
        '.video-info-cover img',
        // 直播封面
        '.room-cover img',
        '.room-cover source',
        '.live-card-image img',
        '.live-card-image source',
        '.live-card__cover img',
        '.live-card__cover source',
        // 广告封面
        '.bili-ad-card img',
        '.bili-ad-card source',
        '.ad-card img',
        '.ad-card source',
        '.ad-cover img',
        '.ad-cover source',
        // 通用封面容器
        '.cover-img img',
        '.cover-img source',
        '.b-img__inner img',
        '.b-img__inner source',
        '.v-img__inner img',
        '.v-img__inner source',
        // 搜索结果封面
        '.search-video-item img',
        '.search-video-item source',
        // 推荐页封面
        '.recommend-video-card img',
        '.recommend-video-card source',
        // 番剧/影视封面
        '.bangumi-item img',
        '.bangumi-item source',
        '.ogv-item img',
        '.ogv-item source'
      ];

      coverSelectors.forEach(function (selector) {
        try {
          var elements = document.querySelectorAll(selector);
          elements.forEach(function (el) {
            replaceCover(el, imageUrls);
          });
        } catch (e) {
          // 忽略无效选择器
        }
      });

      // 替换有背景图的封面容器
      var bgSelectors = [
        '.bili-video-card__cover',
        '.room-cover',
        '.live-card-image',
        '.cover-img',
        '.b-img__inner',
        '.v-img__inner'
      ];

      bgSelectors.forEach(function (selector) {
        try {
          var elements = document.querySelectorAll(selector);
          elements.forEach(function (el) {
            replaceBackgroundImage(el, imageUrls);
          });
        } catch (e) {
          // 忽略无效选择器
        }
      });
    }

    // 使用 MutationObserver 监听动态加载的内容
    var observer = new MutationObserver(function (mutations) {
      if (!enabled) return;
      var imageUrls = getImageUrls();
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return; // 非元素节点
          // 直接处理新增的图片元素
          if (node.tagName === 'IMG' || node.tagName === 'SOURCE') {
            if (isCoverImage(node)) {
              replaceCover(node, imageUrls);
            }
          }
          // 处理子元素中的图片
          if (node.querySelectorAll) {
            var imgs = node.querySelectorAll('img, source');
            imgs.forEach(function (img) {
              if (isCoverImage(img)) {
                replaceCover(img, imageUrls);
              }
            });
          }
        });
      });
    });

    // 启动观察
    function startObserver() {
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true
      });
    }

    // 停止观察
    function stopObserver() {
      observer.disconnect();
    }

    // 初始化
    function init() {
      // 从 storage 获取配置
      chrome.storage.local.get({ enabled: true }, function (result) {
        enabled = result.enabled;
        if (enabled) {
          scanAndReplace();
          startObserver();
        }
      });
    }

    // 监听配置变化
    chrome.storage.onChanged.addListener(function (changes, area) {
      if (area === 'local' && changes.enabled) {
        enabled = changes.enabled.newValue;
        if (enabled) {
          scanAndReplace();
          startObserver();
        } else {
          stopObserver();
        }
      }
    });

    // 页面加载完成后执行初始扫描
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  })();
}