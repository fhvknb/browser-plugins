// 全局变量
let isSelectionMode = false;
let selectedFormat = 'markdown';
let highlightedElement = null;
let highlightOverlay = null;
let userSettings = {
  includeImages: true,
  includeLinks: true,
  includeStyles: true,
  paperSize: 'a4',
  orientation: 'portrait',
  includeBackground: false,
  highlightColor: '#4285f4',
  highlightOpacity: 0.1
};
let currentSiteConfig = null;

// 加载用户设置
function loadUserSettings() {
  chrome.storage.sync.get({
    // 默认值
    defaultFormat: 'markdown',
    includeImages: true,
    includeLinks: true,
    includeStyles: true,
    paperSize: 'a4',
    orientation: 'portrait',
    includeBackground: false,
    highlightColor: '#4285f4',
    highlightOpacity: 0.1
  }, function (items) {
    userSettings = items;

    // 如果已经创建了高亮覆盖层，则应用新的样式
    if (highlightOverlay) {
      highlightOverlay.style.borderColor = userSettings.highlightColor;
      highlightOverlay.style.backgroundColor = `${userSettings.highlightColor}${Math.round(userSettings.highlightOpacity * 255).toString(16).padStart(2, '0')}`;
    }
  });
}

// 检查当前网站是否有配置
function checkSiteConfig() {
  return new Promise((resolve) => {
    const currentUrl = window.location.href;

    chrome.storage.sync.get({ siteConfigs: [] }, (result) => {
      const configs = result.siteConfigs;

      // 查找匹配当前URL的配置
      for (const config of configs) {
        if (isUrlMatch(currentUrl, config.urlPattern)) {
          currentSiteConfig = config;
          resolve(true);
          return;
        }
      }

      currentSiteConfig = null;
      resolve(false);
    });
  });
}

// 检查URL是否匹配模式
function isUrlMatch(url, pattern) {
  // 将通配符模式转换为正则表达式
  const regexPattern = pattern
    .replace(/\./g, '\\.')   // 转义点号
    .replace(/\*/g, '.*');   // 将*转换为.*

  const regex = new RegExp(`^${regexPattern}$`);
  return regex.test(url);
}

// 监听来自popup的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "startSelection") {
    selectedFormat = request.format;
    loadUserSettings(); // 加载最新的用户设置

    // 检查是否有网站配置
    checkSiteConfig().then((hasConfig) => {
      if (hasConfig) {
        // 有配置，提供自动选择选项
        showConfigSelectionDialog(currentSiteConfig);
      } else {
        // 没有配置，使用传统的选择模式
        startSelectionMode();
      }
      sendResponse({ status: 'success', hasConfig });
    });

    return true; // 异步响应
  } else if (request.action === "stopSelection") {
    stopSelectionMode();
    sendResponse({ status: 'success' });
  } else if (request.action === "testSelector") {
    // 测试选择器
    try {
      const result = SelectorHelper.testSelector(request.selector, request.type || 'css');
      sendResponse(result);
    } catch (error) {
      sendResponse({ error: error.message });
    }
  } else if (request.action === "useConfigSelector") {
    // 使用配置的选择器
    useConfigSelector(request.configId);
    sendResponse({ status: 'success' });
  }

  return true;
});

// 显示配置选择对话框
function showConfigSelectionDialog(config) {
  // 创建对话框
  const dialog = document.createElement('div');
  dialog.id = 'config-selection-dialog';
  dialog.style.position = 'fixed';
  dialog.style.top = '50%';
  dialog.style.left = '50%';
  dialog.style.transform = 'translate(-50%, -50%)';
  dialog.style.backgroundColor = 'white';
  dialog.style.padding = '20px';
  dialog.style.borderRadius = '8px';
  dialog.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
  dialog.style.zIndex = '2147483647';
  dialog.style.maxWidth = '400px';
  dialog.style.width = '90%';
  dialog.style.fontFamily = 'Arial, sans-serif';

  // 标题
  const title = document.createElement('h3');
  title.textContent = '发现预配置选择器';
  title.style.margin = '0 0 15px 0';
  title.style.color = config.selectorType === 'xpath' ? '#4CAF50' : '#4285f4';
  dialog.appendChild(title);

  // 描述
  const description = document.createElement('p');
  description.textContent = `已为当前网站 "${config.name}" 找到预配置${config.selectorType === 'xpath' ? 'XPath' : 'CSS'}选择器。您希望如何选择内容？`;
  description.style.margin = '0 0 20px 0';
  dialog.appendChild(description);

  // 按钮容器
  const buttonContainer = document.createElement('div');
  buttonContainer.style.display = 'flex';
  buttonContainer.style.justifyContent = 'flex-end';
  buttonContainer.style.gap = '10px';

  // 使用预配置按钮
  const useConfigButton = document.createElement('button');
  useConfigButton.textContent = '使用预配置';
  useConfigButton.style.backgroundColor = config.selectorType === 'xpath' ? '#4CAF50' : '#4285f4';
  useConfigButton.style.color = 'white';
  useConfigButton.style.border = 'none';
  useConfigButton.style.padding = '8px 16px';
  useConfigButton.style.borderRadius = '4px';
  useConfigButton.style.cursor = 'pointer';
  useConfigButton.addEventListener('click', () => {
    document.body.removeChild(dialog);
    useConfigSelector(config.id);
  });
  buttonContainer.appendChild(useConfigButton);

  // 手动选择按钮
  const manualButton = document.createElement('button');
  manualButton.textContent = '手动选择';
  manualButton.style.backgroundColor = '#f1f1f1';
  manualButton.style.color = '#333';
  manualButton.style.border = 'none';
  manualButton.style.padding = '8px 16px';
  manualButton.style.borderRadius = '4px';
  manualButton.style.cursor = 'pointer';
  manualButton.addEventListener('click', () => {
    document.body.removeChild(dialog);
    startSelectionMode();
  });
  buttonContainer.appendChild(manualButton);

  dialog.appendChild(buttonContainer);

  // 添加到页面
  document.body.appendChild(dialog);

  // 高亮显示匹配元素
  SelectorHelper.highlightSelectorMatch(config.selector, config.selectorType || 'css');
}

// 使用配置选择器
function useConfigSelector(configId) {
  chrome.storage.sync.get({ siteConfigs: [] }, (result) => {
    const configs = result.siteConfigs;
    const config = configs.find(c => c.id === configId);

    if (!config) {
      showStatus('配置不存在', 'error');
      return;
    }

    // 添加调试日志
    console.log('使用配置:', config);
    console.log('选择器类型:', config.selectorType);
    console.log('排除选择器类型:', config.excludeSelectorType);
    console.log('排除选择器:', config.excludeSelectors);

    // 获取匹配的元素
    const selectResult = SelectorHelper.getElementBySelector(
      config.selector,
      config.selectorType || 'css',
      config.excludeSelectors || [],
      config.excludeSelectorType || 'css'
    );

    if (selectResult.error) {
      showStatus(`选择器错误: ${selectResult.error}`, 'error');
      return;
    }

    // 根据选择的格式转换元素
    if (selectedFormat === 'markdown') {
      convertToMarkdown(selectResult.element);
    } else if (selectedFormat === 'pdf') {
      convertToPDF(selectResult.element);
    }
  });
}

// 显示状态消息
function showStatus(message, type = 'info') {
  const toast = document.createElement('div');
  toast.id = 'status-toast';
  toast.textContent = message;
  toast.style.position = 'fixed';
  toast.style.bottom = '20px';
  toast.style.left = '50%';
  toast.style.transform = 'translateX(-50%)';
  toast.style.padding = '10px 20px';
  toast.style.borderRadius = '5px';
  toast.style.zIndex = '2147483647';
  toast.style.fontFamily = 'Arial, sans-serif';
  toast.style.fontSize = '14px';

  if (type === 'error') {
    toast.style.backgroundColor = '#f8d7da';
    toast.style.color = '#721c24';
    toast.style.border = '1px solid #f5c6cb';
  } else if (type === 'success') {
    toast.style.backgroundColor = '#d4edda';
    toast.style.color = '#155724';
    toast.style.border = '1px solid #c3e6cb';
  } else {
    toast.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
    toast.style.color = 'white';
  }

  document.body.appendChild(toast);

  setTimeout(() => {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  }, 3000);
}

// 启动选择模式
function startSelectionMode() {
  isSelectionMode = true;

  // 创建高亮覆盖层
  createHighlightOverlay();

  // 添加鼠标移动事件监听器
  document.addEventListener('mousemove', handleMouseMove);

  // 添加点击事件监听器
  document.addEventListener('click', handleElementClick);

  // 添加ESC键监听器，用于取消选择模式
  document.addEventListener('keydown', handleKeyDown);

  // 更改鼠标样式，表示进入选择模式
  document.body.style.cursor = 'pointer';

  // 显示提示信息
  showSelectionModeToast('请点击要提取的元素');
}

// 停止选择模式
function stopSelectionMode() {
  isSelectionMode = false;

  // 移除事件监听器
  document.removeEventListener('mousemove', handleMouseMove);
  document.removeEventListener('click', handleElementClick);
  document.removeEventListener('keydown', handleKeyDown);

  // 恢复鼠标样式
  document.body.style.cursor = 'default';

  // 移除高亮覆盖层
  if (highlightOverlay && highlightOverlay.parentNode) {
    highlightOverlay.parentNode.removeChild(highlightOverlay);
    highlightOverlay = null;
  }

  // 移除提示信息
  hideSelectionModeToast();
}

// 处理鼠标移动事件
function handleMouseMove(event) {
  if (!isSelectionMode) return;

  // 阻止默认行为和事件冒泡
  event.preventDefault();
  event.stopPropagation();

  // 获取鼠标下的元素
  const element = document.elementFromPoint(event.clientX, event.clientY);

  // 如果元素存在且不是高亮覆盖层本身
  if (element && element !== highlightOverlay) {
    // 更新高亮元素
    highlightedElement = element;

    // 更新高亮覆盖层位置
    updateHighlightOverlay(element);
  }
}

// 处理元素点击事件
function handleElementClick(event) {
  if (!isSelectionMode) return;

  // 阻止默认行为和事件冒泡
  event.preventDefault();
  event.stopPropagation();

  // 如果有高亮的元素
  if (highlightedElement) {
    // 根据选择的格式转换元素
    if (selectedFormat === 'markdown') {
      convertToMarkdown(highlightedElement);
    } else if (selectedFormat === 'pdf') {
      convertToPDF(highlightedElement);
    }

    // 停止选择模式
    stopSelectionMode();
  }
}

// 处理键盘事件
function handleKeyDown(event) {
  // 如果按下ESC键
  if (event.key === 'Escape') {
    stopSelectionMode();
  }
}

// 更新高亮覆盖层位置
function updateHighlightOverlay(element) {
  if (!highlightOverlay) return;

  // 获取元素的位置和尺寸
  const rect = element.getBoundingClientRect();

  // 设置高亮覆盖层的位置和尺寸
  highlightOverlay.style.position = 'fixed';
  highlightOverlay.style.left = rect.left + 'px';
  highlightOverlay.style.top = rect.top + 'px';
  highlightOverlay.style.width = rect.width + 'px';
  highlightOverlay.style.height = rect.height + 'px';
  highlightOverlay.style.pointerEvents = 'none'; // 确保覆盖层不会阻止鼠标事件
  highlightOverlay.style.zIndex = '2147483647'; // 最高层级
  highlightOverlay.style.border = `2px solid ${userSettings.highlightColor}`;
  highlightOverlay.style.boxSizing = 'border-box';
  highlightOverlay.style.display = 'block';
}

// 创建高亮覆盖层
function createHighlightOverlay() {
  highlightOverlay = document.createElement('div');
  highlightOverlay.id = 'element-selector-highlight';
  highlightOverlay.style.borderColor = userSettings.highlightColor;
  highlightOverlay.style.backgroundColor = `${userSettings.highlightColor}${Math.round(userSettings.highlightOpacity * 255).toString(16).padStart(2, '0')}`;
  document.body.appendChild(highlightOverlay);
}

// 显示选择模式提示
function showSelectionModeToast(message) {
  const toast = document.createElement('div');
  toast.id = 'selection-mode-toast';
  toast.textContent = message;
  toast.style.position = 'fixed';
  toast.style.bottom = '20px';
  toast.style.left = '50%';
  toast.style.transform = 'translateX(-50%)';
  toast.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
  toast.style.color = 'white';
  toast.style.padding = '10px 20px';
  toast.style.borderRadius = '5px';
  toast.style.zIndex = '2147483647';
  toast.style.fontFamily = 'Arial, sans-serif';
  toast.style.fontSize = '14px';
  document.body.appendChild(toast);
}

// 隐藏选择模式提示
function hideSelectionModeToast() {
  const toast = document.getElementById('selection-mode-toast');
  if (toast && toast.parentNode) {
    toast.parentNode.removeChild(toast);
  }
}

// 将元素转换为Markdown
function convertToMarkdown(element) {
  // 克隆元素以避免修改原始页面
  const clonedElement = element.cloneNode(true);

  // 根据用户设置处理图片和链接
  if (!userSettings.includeImages) {
    const images = clonedElement.querySelectorAll('img');
    for (const img of images) {
      img.parentNode.removeChild(img);
    }
  }

  if (!userSettings.includeLinks) {
    const links = clonedElement.querySelectorAll('a');
    for (const link of links) {
      const text = document.createTextNode(link.textContent);
      link.parentNode.replaceChild(text, link);
    }
  }

  // 将HTML转换为Markdown
  const markdown = htmlToMarkdown(clonedElement);

  // 创建预览窗口
  openPreviewWindow(markdown, 'markdown');
}

// 将元素转换为PDF
function convertToPDF(element) {
  // 克隆元素以避免修改原始页面
  const clonedElement = element.cloneNode(true);

  // 根据用户设置处理图片和链接
  if (!userSettings.includeImages) {
    const images = clonedElement.querySelectorAll('img');
    for (const img of images) {
      img.parentNode.removeChild(img);
    }
  }

  // 提取元素的样式
  const styles = extractStyles(clonedElement);

  // 获取元素的HTML内容并添加样式
  let html = `
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          padding: 20px;
          ${!userSettings.includeBackground ? 'background-color: white !important;' : ''}
        }
        img {
          max-width: 100%;
          height: auto;
        }
        ${styles}
      </style>
    </head>
    <body>
      ${clonedElement.outerHTML}
    </body>
    </html>
  `;

  // 创建预览窗口，然后在预览窗口中将HTML转换为PDF
  openPreviewWindow(html, 'pdf');
}

// 提取元素的样式函数
function extractStyles(element) {
  if (!userSettings.includeStyles) {
    return '';
  }

  // 这里可以实现更复杂的样式提取逻辑
  // 简单实现：
  return '';
}

// 获取文本内容的辅助函数
function getTextContent(element) {
  return element.textContent || '';
}

// 处理子节点的辅助函数
function processChildNodes(element) {
  let result = '';
  for (const child of element.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      result += child.textContent;
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      result += htmlToMarkdown(child);
    }
  }
  return result;
}

// 处理表格的辅助函数
function processTable(table) {
  let markdown = '';
  const rows = table.querySelectorAll('tr');

  if (rows.length === 0) return '';

  // 处理表头
  const headerRow = rows[0];
  const headerCells = headerRow.querySelectorAll('th');

  if (headerCells.length > 0) {
    // 表头行
    markdown += '| ' + Array.from(headerCells).map(cell => getTextContent(cell).trim()).join(' | ') + ' |\n';
    // 分隔行
    markdown += '| ' + Array.from(headerCells).map(() => '---').join(' | ') + ' |\n';
  } else {
    // 如果没有th元素，使用第一行的td作为表头
    const firstRowCells = headerRow.querySelectorAll('td');
    if (firstRowCells.length > 0) {
      // 表头行
      markdown += '| ' + Array.from(firstRowCells).map(cell => getTextContent(cell).trim()).join(' | ') + ' |\n';
      // 分隔行
      markdown += '| ' + Array.from(firstRowCells).map(() => '---').join(' | ') + ' |\n';
    }
  }

  // 处理表体
  const startIndex = headerCells.length > 0 ? 1 : 1; // 如果有表头，从第二行开始
  for (let i = startIndex; i < rows.length; i++) {
    const cells = rows[i].querySelectorAll('td');
    if (cells.length > 0) {
      markdown += '| ' + Array.from(cells).map(cell => getTextContent(cell).trim()).join(' | ') + ' |\n';
    }
  }

  return markdown;
}

// HTML转Markdown的函数 - 改进版，考虑用户设置
function htmlToMarkdown(element) {
  // 如果是文本节点，直接返回文本内容
  if (element.nodeType === Node.TEXT_NODE) {
    return element.textContent;
  }

  // 如果不是元素节点，返回空字符串
  if (element.nodeType !== Node.ELEMENT_NODE) {
    return '';
  }

  let markdown = '';
  const tagName = element.tagName.toLowerCase();

  // 如果不包含样式，则跳过样式相关的转换
  const skipStyleFormatting = !userSettings.includeStyles;

  // 处理不同类型的元素
  switch (tagName) {
    case 'h1':
      markdown = '# ' + getTextContent(element) + '\n\n';
      break;
    case 'h2':
      markdown = '## ' + getTextContent(element) + '\n\n';
      break;
    case 'h3':
      markdown = '### ' + getTextContent(element) + '\n\n';
      break;
    case 'h4':
      markdown = '#### ' + getTextContent(element) + '\n\n';
      break;
    case 'h5':
      markdown = '##### ' + getTextContent(element) + '\n\n';
      break;
    case 'h6':
      markdown = '###### ' + getTextContent(element) + '\n\n';
      break;
    case 'p':
      markdown = processChildNodes(element) + '\n\n';
      break;
    case 'br':
      markdown = '\n';
      break;
    case 'hr':
      markdown = '---\n\n';
      break;
    case 'ul':
      for (const li of element.children) {
        if (li.tagName.toLowerCase() === 'li') {
          markdown += '- ' + processChildNodes(li) + '\n';
        }
      }
      markdown += '\n';
      break;
    case 'ol':
      let i = 1;
      for (const li of element.children) {
        if (li.tagName.toLowerCase() === 'li') {
          markdown += i + '. ' + processChildNodes(li) + '\n';
          i++;
        }
      }
      markdown += '\n';
      break;
    case 'li':
      // 列表项在ul/ol中处理
      markdown = processChildNodes(element);
      break;
    case 'a':
      if (!userSettings.includeLinks) {
        markdown = getTextContent(element);
      } else {
        const href = element.getAttribute('href');
        if (href) {
          markdown = '[' + getTextContent(element) + '](' + href + ')';
        } else {
          markdown = getTextContent(element);
        }
      }
      break;
    case 'img':
      if (!userSettings.includeImages) {
        markdown = '';
      } else {
        const src = element.getAttribute('src');
        const alt = element.getAttribute('alt') || '';
        if (src) {
          markdown = '![' + alt + '](' + src + ')';
        }
      }
      break;
    case 'strong':
    case 'b':
      if (skipStyleFormatting) {
        markdown = processChildNodes(element);
      } else {
        markdown = '**' + processChildNodes(element) + '**';
      }
      break;
    case 'em':
    case 'i':
      if (skipStyleFormatting) {
        markdown = processChildNodes(element);
      } else {
        markdown = '*' + processChildNodes(element) + '*';
      }
      break;
    case 'code':
      if (element.parentElement && element.parentElement.tagName.toLowerCase() === 'pre') {
        // 在pre中的code会在pre处理中处理
        markdown = getTextContent(element);
      } else {
        if (skipStyleFormatting) {
          markdown = processChildNodes(element);
        } else {
          markdown = '`' + getTextContent(element) + '`';
        }
      }
      break;
    case 'pre':
      let language = '';
      const codeElement = element.querySelector('code');
      if (codeElement) {
        // 尝试检测语言
        const classes = codeElement.className.split(' ');
        for (const cls of classes) {
          if (cls.startsWith('language-')) {
            language = cls.substring(9);
            break;
          }
        }
        markdown = '```' + language + '\n' + getTextContent(codeElement) + '\n```\n\n';
      } else {
        markdown = '```\n' + getTextContent(element) + '\n```\n\n';
      }
      break;
    case 'blockquote':
      // 为引用块中的每一行添加>前缀
      const quoteContent = processChildNodes(element).trim().split('\n');
      markdown = quoteContent.map(line => '> ' + line).join('\n') + '\n\n';
      break;
    case 'table':
      // 处理表格
      markdown = processTable(element) + '\n\n';
      break;
    case 'div':
      // 对于div，处理其子元素
      markdown = processChildNodes(element);
      // 只有当div包含文本内容时才添加额外的换行
      if (markdown.trim().length > 0) {
        markdown += '\n\n';
      }
      break;
    case 'span':
      // 对于span，只处理其内容
      markdown = processChildNodes(element);
      break;
    default:
      // 对于其他元素，处理其子元素
      markdown = processChildNodes(element);
  }

  return markdown;
}

// 打开预览窗口
function openPreviewWindow(content, format) {
  // 创建一个新的blob URL
  let blob;
  let blobUrl;

  if (format === 'markdown') {
    blob = new Blob([content], { type: 'text/markdown' });
    blobUrl = URL.createObjectURL(blob);
  } else {
    // 对于PDF，我们传递HTML内容，稍后在预览页面中处理
    // 添加用户设置的PDF选项
    const pdfSettings = {
      paperSize: userSettings.paperSize,
      orientation: userSettings.orientation,
      includeBackground: userSettings.includeBackground
    };

    // 将PDF设置添加到URL参数中
    const pdfSettingsParam = encodeURIComponent(JSON.stringify(pdfSettings));
    blob = new Blob([content], { type: 'text/html' });
    blobUrl = URL.createObjectURL(blob);
  }

  // 打开预览窗口
  const previewUrl = chrome.runtime.getURL('preview.html') +
    `?format=${format}&content=${encodeURIComponent(blobUrl)}` +
    (format === 'pdf' ? `&pdfSettings=${encodeURIComponent(JSON.stringify(userSettings))}` : '');
  window.open(previewUrl, '_blank');
}

// 初始化时检查当前网站是否有配置
document.addEventListener('DOMContentLoaded', function () {
  // 加载用户设置
  loadUserSettings();

  // 检查当前网站是否有配置
  checkSiteConfig();
});