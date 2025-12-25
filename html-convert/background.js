import { Utils } from './background-utils.js';

// 现在您可以在background.js中使用Utils
Utils.setupErrorHandling();
Utils.info('Background script initialized');

// 设置日志级别
if (Utils) {
  Utils.setLogLevel(Utils.LogLevel.INFO);
  Utils.setupErrorHandling();
}

// 检查chrome.commands是否存在，然后监听快捷键
if (chrome.commands && chrome.commands.onCommand) {
  chrome.commands.onCommand.addListener((command) => {
    if (command === "start-selection") {
      Utils.info('快捷键触发选择模式', { command });

      // 获取当前活动标签页
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length === 0) {
          Utils.warn('没有找到活动标签页');
          return;
        }
        if (!tabs[0].id) {
          Utils.warn('活动标签页没有 ID');
          return;
        }

        // 获取默认格式设置
        chrome.storage.sync.get({
          defaultFormat: 'markdown'
        }, function (items) {
          // 向内容脚本发送消息，开始选择模式
          chrome.tabs.sendMessage(tabs[0].id, {
            action: "startSelection",
            format: items.defaultFormat
          }).catch(error => {
            // 检查 tabs[0].url 是否是 chrome:// 或 chrome-extension:// 页面
            if (tabs[0].url && (tabs[0].url.startsWith('chrome://') || tabs[0].url.startsWith('chrome-extension://'))) {
              Utils.warn(`无法向特殊页面 (${tabs[0].url}) 发送消息。内容脚本可能未注入。`);
            } else {
              Utils.error('发送消息到内容脚本失败', error, 'Tab ID:', tabs[0].id);
            }
          });
        });
      });
    }
  });
} else {
  Utils.warn('chrome.commands.onCommand API不可用，快捷键功能将不可用');
}

// 监听安装事件
chrome.runtime.onInstalled.addListener((details) => {
  Utils.info('扩展已安装或更新', details);

  if (details.reason === "install") {
    // 首次安装时打开欢迎页面
    chrome.tabs.create({
      url: "welcome.html"
    });
  }
});

// 监听浏览器按钮点击事件
chrome.action.onClicked.addListener((tab) => {
  Utils.info('点击了浏览器按钮');
  if (!tab.id) {
    Utils.warn('点击的标签页没有 ID (可能是一个特殊页面)');
    return;
  }

  // 如果没有设置popup，则直接打开选择模式
  // 获取默认格式设置
  chrome.storage.sync.get({
    defaultFormat: 'markdown'
  }, function (items) {
    chrome.tabs.sendMessage(tab.id, {
      action: "startSelection",
      format: items.defaultFormat
    }).catch(error => {
      // 检查 tab.url 是否是 chrome:// 或 chrome-extension:// 页面
      if (tab.url && (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://'))) {
        Utils.warn(`无法向特殊页面 (${tab.url}) 发送消息。内容脚本可能未注入。`);
      } else {
        Utils.error('发送消息到内容脚本失败', error, 'Tab ID:', tab.id);
      }
    });
  });
});