/**
 * bili封见主义 - 资源更新脚本
 * 扫描 images/ 目录，自动更新 content.js 中的 IMAGE_FILES 数组
 *
 * 用法: node update.js
 *
 * @version 2.1.0
 */

const fs = require('fs');
const path = require('path');

// ==================== 常量配置 ====================

const IMAGES_DIR = path.join(__dirname, 'images');
const CONTENT_JS_PATH = path.join(__dirname, 'content.js');
const MARKER_START = '// IMAGE_FILES_START';
const MARKER_END = '// IMAGE_FILES_END';

/** 支持的图片格式 */
const IMAGE_EXTENSIONS = /\.(png|jpg|jpeg|gif|webp|svg)$/i;

// ==================== 核心逻辑 ====================

/**
 * 扫描 images/ 目录，返回排序后的图片文件名列表
 * @returns {string[]}
 */
function scanImages() {
  if (!fs.existsSync(IMAGES_DIR)) {
    console.error('错误: images 目录不存在');
    return [];
  }

  const files = fs.readdirSync(IMAGES_DIR)
    .filter(function (filename) {
      return IMAGE_EXTENSIONS.test(filename);
    })
    .sort();

  return files;
}

/**
 * 生成 IMAGE_FILES 数组的 JavaScript 代码
 * @param {string[]} files - 图片文件名列表
 * @returns {string}
 */
function generateImageFilesCode(files) {
  const quoted = files.map(function (filename) {
    return '      "' + filename + '"';
  });

  return '    var IMAGE_FILES = [\n' + quoted.join(',\n') + '\n    ];';
}

/**
 * 更新 content.js 中的 IMAGE_FILES 数组
 * @param {string} filePath - content.js 路径
 * @param {string[]} files - 图片文件名列表
 */
function updateContentScript(filePath, files) {
  if (!fs.existsSync(filePath)) {
    console.error('错误: 文件不存在 - ' + filePath);
    return false;
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const startIndex = content.indexOf(MARKER_START);
  const endIndex = content.indexOf(MARKER_END);

  if (startIndex === -1 || endIndex === -1) {
    console.error('错误: 未找到 IMAGE_FILES 标记');
    return false;
  }

  const before = content.substring(0, startIndex + MARKER_START.length);
  const after = content.substring(endIndex);
  const newBlock = generateImageFilesCode(files);
  const newContent = before + '\n' + newBlock + '\n' + after;

  fs.writeFileSync(filePath, newContent, 'utf8');
  return true;
}

// ==================== 主流程 ====================

function main() {
  const imageFiles = scanImages();

  if (imageFiles.length === 0) {
    console.log('images 目录中没有图片文件，无需更新');
    process.exit(0);
  }

  console.log('发现 ' + imageFiles.length + ' 个图片文件:');
  imageFiles.forEach(function (filename) {
    console.log('  - ' + filename);
  });

  const success = updateContentScript(CONTENT_JS_PATH, imageFiles);

  if (success) {
    console.log('已更新: ' + path.basename(CONTENT_JS_PATH));
    console.log('更新完成');
  } else {
    console.error('更新失败');
    process.exit(1);
  }
}

main();