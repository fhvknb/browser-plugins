import { ModuleHelper, HelperModule } from '../common/types';
import { registerHelperModule } from './moduleManager';

/**
 * 示例助手模块
 * 在指定元素旁添加一个按钮，点击后在新窗口打开Google搜索
 */
class ExampleHelperModule implements HelperModule {
  private helper: ModuleHelper | null = null;
  private observer: MutationObserver | null = null;
  private addedButtons: HTMLElement[] = [];

  constructor(helper: ModuleHelper) {
    this.helper = helper;
  }

  init(): void {
    if (!this.helper) return;
    // 添加按钮
    this.addButton();

    // 设置MutationObserver以处理动态加载的内容
    this.setupObserver();
  }

  cleanup(): void {
    // 移除所有添加的按钮
    this.addedButtons.forEach(button => {
      if (button.parentElement) {
        button.parentElement.removeChild(button);
      }
    });
    this.addedButtons = [];

    // 断开MutationObserver
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }

    this.helper = null;
    console.log('[ExampleHelper] 已清理');
  }

  private addButton(): void {
    if (!this.helper) return;

    const config = this.helper.config || {};
    const parentSelector = config.parentSelector || '.header';
    const buttonText = config.buttonText || '搜索Google';

    const parentElements = document.querySelectorAll(parentSelector);

    if (parentElements.length === 0) {
      console.log(`[ExampleHelper] 未找到父级元素: ${parentSelector}`);
      return;
    }

    // 为每个匹配的父元素添加按钮
    parentElements.forEach(parent => {
      // 检查是否已经添加过按钮
      const existingButton = parent.querySelector(`.browser-helper-btn[data-helper-id="${this.helper?.id}"]`);
      if (existingButton) {
        return;
      }

      // 创建按钮元素
      const button = document.createElement('button');
      button.className = 'browser-helper-btn';
      button.setAttribute('data-helper-id', this.helper?.id || '');
      button.textContent = buttonText;
      button.style.cssText = `
        background-color: #4285f4;
        color: white;
        border: none;
        border-radius: 4px;
        padding: 6px 12px;
        margin: 5px;
        cursor: pointer;
        font-size: 14px;
      `;

      // 添加点击事件
      button.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.handleButtonClick();
      });

      // 添加按钮到父元素
      parent.appendChild(button);
      this.addedButtons.push(button);
    });
  }

  private setupObserver(): void {
    if (this.observer) {
      this.observer.disconnect();
    }

    this.observer = new MutationObserver((mutations) => {
      // 当DOM变化时，尝试添加按钮
      this.addButton();
    });

    // 观察整个文档的变化
    this.observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  private handleButtonClick(): void {
    if (!this.helper) return;

    const config = this.helper.config || {};
    const targetUrl = config.targetUrl || 'https://www.google.com/search?q={query}';
    const targetSelector = config.targetSelector || '#search-query';

    let finalUrl = targetUrl;

    // 如果有指定选择器，则从页面获取变量值
    if (targetSelector) {
      const element = document.querySelector(targetSelector);
      if (element) {
        const value = element.textContent || (element as HTMLInputElement).value || '';

        // 替换URL中的变量占位符
        const variableName = this.extractVariableName(targetUrl);
        if (variableName) {
          finalUrl = targetUrl.replace(`{${variableName}}`, encodeURIComponent(value.trim()));
        }
      }
    }

    // 在新窗口打开URL
    window.open(finalUrl, '_blank');
  }

  private extractVariableName(url: string): string | null {
    const match = url.match(/{([^}]+)}/);
    return match ? match[1] : null;
  }
}


const exampleHelper: ModuleHelper = {
  id: 'example-helper',
  type: 'module',
  moduleName: 'example-helper',
  name: '示例助手',
  enabled: false,
  urlPattern: 'http://hanfeng1918.com/*',
  config: {
    parentSelector: '.header', // 父级元素选择器
    buttonText: 'Google', // 按钮文本
    targetUrl: 'https://www.google.com/search?q=av start', // 目标URL，可以包含变量占位符
  }

}

// 注册示例模块
registerHelperModule('example-helper', () => new ExampleHelperModule(exampleHelper), exampleHelper);

// 导出模块以便在其他地方使用
export default ExampleHelperModule; 