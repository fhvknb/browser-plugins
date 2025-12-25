import { Helper, ConfigHelper, ModuleHelper } from '../common/types';
import { HelperManager } from './helperManager';
import { applyModuleHelper, cleanupAllModules,  getRegisteredModules } from '../helpers/moduleManager';

import "@/helpers";

// 当页面加载完成时初始化
window.addEventListener('load', () => {
  initializeHelpers();
});

// 监听来自popup或background的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'UPDATE_HELPERS') {
    // 当helper配置更新时，重新应用helper
    applyHelpers(message.helpers);
    sendResponse({ success: true });
    return true; // 表示会异步发送响应
  }

  return false; // 对于其他消息类型，不会异步发送响应
});

// 初始化helper
function initializeHelpers() {
  // 获取当前URL
  const currentUrl = window.location.href;

  // 向background请求匹配当前URL的helper
  try {
    chrome.runtime.sendMessage(
      { type: 'GET_HELPERS_FOR_URL', url: currentUrl },
      (response) => {
        // 检查是否有错误发生
        if (chrome.runtime.lastError) {
          console.log('Error getting helpers:', chrome.runtime.lastError.message);
          return;
        }

        if (response && response.helpers) {
          applyHelpers(response.helpers);
        }
      }
    );
  } catch (error) {
    console.error('Error sending message:', error);
  }
}

// 应用helper到页面
function applyHelpers(helpers: Helper[]) {
  // 首先清理所有已存在的helper
  cleanupAllHelpers();

  // 分别处理配置型Helper和模块型Helper
  helpers.forEach(helper => {
    try {
      if (helper.type === 'config') {
        applyConfigHelper(helper as ConfigHelper);
      } else if (helper.type === 'module') {
        console.log(`正在应用模块型Helper: ${helper.name}, 模块名称: ${(helper as ModuleHelper).moduleName}`);
        applyModuleHelper(helper as ModuleHelper);
      }
    } catch (error) {
      console.error(`应用Helper "${helper.name}" 时出错:`, error);
    }
  });

}

// 应用配置型Helper
function applyConfigHelper(helper: ConfigHelper) {
  const manager = new HelperManager(helper);
  manager.apply();
}

// 清理所有Helper
function cleanupAllHelpers() {
  // 清理配置型Helper
  document.querySelectorAll('.browser-helper-btn').forEach(el => el.remove());

  // 清理模块型Helper
  cleanupAllModules();
}