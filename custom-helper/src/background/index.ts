// 后台脚本，负责处理消息传递和事件监听
import { Helper,  ModuleHelper } from '../common/types';

// 存储已注册模块的缓存
let registeredModulesCache: string[] = [];

// 当扩展安装或更新时初始化默认配置
chrome.runtime.onInstalled.addListener(() => {
  // 检查是否已有配置
  chrome.storage.sync.get('helpers', (data) => {
    if (!data.helpers || !Array.isArray(data.helpers) || data.helpers.length === 0) {
      // 设置默认的Helper配置
      const defaultHelpers: Helper[] = [
        // 配置型Helper示例
        {
          id: 'config-example',
          name: '配置示例助手',
          enabled: false,
          type: 'config',
          urlPattern: 'https://example.com/*',
          parentSelector: '.header',
          buttonIcon: 'search', // 使用图标代替文本
          targetUrl: 'https://www.google.com/search?q={query}',
          targetUrlSelector: '#search-query'
        }
      ];

      chrome.storage.sync.set({ helpers: defaultHelpers });
    }else {
      // module 模块每次重新加载的时候都需要重新加载
      const helper = data.helpers as ModuleHelper[];
      const filter = helper.filter((h) => h.type !== 'module');
      chrome.storage.sync.set({ helpers: filter });
    }
  });
});

// 监听来自内容脚本的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_HELPERS_FOR_URL') {
    const url = message.url;

    chrome.storage.sync.get('helpers', (data) => {
      if (!data.helpers) {
        sendResponse({ helpers: [] });
        return;
      }

      // 筛选出与当前URL匹配的helper
      const matchingHelpers = data.helpers.filter((helper: Helper) => {
        if (!helper.enabled) return false;

        // 将URL模式转换为正则表达式
        const pattern = helper.urlPattern
          .replace(/\./g, '\\.')
          .replace(/\*/g, '.*');

        const regex = new RegExp(`^${pattern}$`);
        return regex.test(url);
      });

      sendResponse({ helpers: matchingHelpers });
    });

    // 返回true表示将异步发送响应
    return true;
  }

  // 处理获取所有已注册模块的请求
  if (message.type === 'GET_REGISTERED_MODULES') {
    // 如果是从内容脚本发来的更新模块列表的消息
    if (message.modules && Array.isArray(message.modules)) {
      registeredModulesCache = message.modules;
      sendResponse({ success: true });
      return true;
    }

    // 如果是请求获取模块列表的消息
    sendResponse({ modules: registeredModulesCache });
    return true;
  }
});

// 添加一个监听器，当标签页更新时，尝试获取该标签页的已注册模块
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && !tab.url.startsWith('chrome://')) {
    try {
      chrome.tabs.sendMessage(tabId, { type: 'GET_REGISTERED_MODULES' }, (response) => {
        if (chrome.runtime.lastError) {
          // 忽略错误，可能是内容脚本尚未加载
          return;
        }

        if (response && response.modules) {
          registeredModulesCache = response.modules;
        }
      });
    } catch (error) {
      // 忽略错误
    }
  }
});