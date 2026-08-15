// bili封见主义 资源更新脚本
// 扫描 images 目录并更新 content.js 中的 IMAGE_FILES 数组
// 用法: node update.js

const fs = require('fs');
const path = require('path');

const IMAGES_DIR = path.join(__dirname, 'images');
const CONTENT_JS = path.join(__dirname, 'content.js');

const MARKER_START = '// IMAGE_FILES_START';
const MARKER_END = '// IMAGE_FILES_END';

// 扫描 images 目录获取所有图片文件
function scanImages() {
  if (!fs.existsSync(IMAGES_DIR)) {
    console.error('images 目录不存在');
    return [];
  }
  const files = fs.readdirSync(IMAGES_DIR)
    .filter(function (f) {
      return /\.(png|jpg|jpeg|gif|webp|svg)$/i.test(f);
    })
    .sort();
  return files;
}

// 生成 IMAGE_FILES 数组代码
function generateImageFilesArray(files) {
  var lines = files.map(function (f) {
    return '      "' + f + '"';
  });
  return '    const IMAGE_FILES = [\n' + lines.join(',\n') + '\n    ];';
}

// 更新文件中的 IMAGE_FILES 数组
function updateFile(filePath, files) {
  if (!fs.existsSync(filePath)) {
    console.log('文件不存在，跳过: ' + filePath);
    return;
  }
  var content = fs.readFileSync(filePath, 'utf8');
  var startIdx = content.indexOf(MARKER_START);
  var endIdx = content.indexOf(MARKER_END);

  if (startIdx === -1 || endIdx === -1) {
    console.log('未找到标记，跳过: ' + filePath);
    return;
  }

  var newBlock = generateImageFilesArray(files);
  var before = content.substring(0, startIdx + MARKER_START.length);
  var after = content.substring(endIdx);
  var newContent = before + '\n' + newBlock + '\n' + after;

  fs.writeFileSync(filePath, newContent, 'utf8');
  console.log('已更新: ' + path.basename(filePath));
}

// 主流程
var imageFiles = scanImages();
if (imageFiles.length === 0) {
  console.log('images 目录中没有图片文件');
  process.exit(0);
}

console.log('发现 ' + imageFiles.length + ' 个图片文件:');
imageFiles.forEach(function (f) { console.log('  - ' + f); });

updateFile(CONTENT_JS, imageFiles);

console.log('更新完成');