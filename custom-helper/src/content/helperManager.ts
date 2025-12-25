import { ConfigHelper, CustomHandlerFunction, CustomHandlers } from '../common/types';
import { genCustomHanders } from './configHelperClickHandler'

export class HelperManager {
  private helper: ConfigHelper;
  private observer: MutationObserver | null = null;
  private addedButtons: HTMLElement[] = [];
  // 添加自定义处理函数注册表
  private static customHandlers: CustomHandlers = {};

  constructor(helper: ConfigHelper) {
    this.helper = helper;
  }

  // 添加静态方法用于注册自定义处理函数
  public static registerCustomHandler(name: string, handler: CustomHandlerFunction): void {
    HelperManager.customHandlers[name] = handler;
  }

  // 应用helper到页面
  public apply() {
    // 如果helper被禁用，直接返回
    if (!this.helper.enabled) {
      return;
    }

    // 首先尝试直接添加按钮
    this.addButton();

    // 设置MutationObserver以处理动态加载的内容
    this.setupObserver();
  }


  // 创建Lucide图标SVG
  private createLucideIcon(iconName: string): SVGSVGElement | null {
    // 常用的Lucide图标路径定义
    const iconPaths: Record<string, string> = {
      // 基本图标
      'search': 'M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19ZM11 19L21 21L19 11',
      'external-link': 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6 M15 3h6v6 M10 14L21 3',
      'link': 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
      'copy': 'M8 4v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7.242a2 2 0 0 0-.602-1.43L16.083 2.57A2 2 0 0 0 14.685 2H10a2 2 0 0 0-2 2Z M16 18v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2',
      'arrow-right': 'M5 12h14 M12 5l7 7-7 7',
      'arrow-left': 'M19 12H5 M12 19l-7-7 7-7',
      'plus': 'M12 5v14 M5 12h14',
      'x': 'M18 6L6 18 M6 6l12 12',
      'edit': 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7 M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z',
      'trash': 'M3 6h18 M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
      'settings': 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
      // 可以根据需要添加更多图标
    };

    // 如果找不到图标定义，返回null
    if (!iconPaths[iconName]) {
      console.warn(`[Browser Helper] 未找到图标: ${iconName}`);
      return null;
    }

    // 创建SVG元素
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.setAttribute('width', '24');
    svg.setAttribute('height', '24');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');

    // 创建路径
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', iconPaths[iconName]);
    svg.appendChild(path);

    return svg;
  }

  // 添加按钮到页面
  private addButton() {
    const parentElements = document.querySelectorAll(this.helper.parentSelector);

    if (parentElements.length === 0) {
      console.log(`[Browser Helper] 未找到父级元素: ${this.helper.parentSelector}`);
      return;
    }


    // 如果没有选择按钮图标　
    // 且有自定义方法　customHandlerName
    // 自定义方法 以 AutoBatch结尾


    if (!this.helper.buttonIcon && this.helper.customHandlerName && this.helper.customHandlerName.endsWith('AutoBatch')
    ) {

      if (HelperManager.customHandlers[this.helper.customHandlerName]) {
        HelperManager.customHandlers[this.helper.customHandlerName](parentElements, this.helper);
      }
      return;
    }

    // 为每个匹配的父元素添加按钮
    parentElements.forEach(parent => {
      // 检查是否已经添加过按钮
      const existingButton = parent.querySelector(`.browser-helper-btn[data-helper-id="${this.helper.id}"]`);
      if (existingButton) {
        return;
      }

      // 创建按钮元素
      const button = document.createElement('div');
      button.className = 'browser-helper-btn';
      button.setAttribute('data-helper-id', this.helper.id);
      button.style.cssText = `
        background-color: transparent;
        color: black;
        border: none;
        padding: 6px;
        cursor: pointer;
        font-size: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
      `;

      // 尝试创建Lucide图标
      const iconName = this.helper.buttonIcon;
      const icon = this.createLucideIcon(iconName);

      if (icon) {
        // 如果成功创建图标，添加到按钮
        button.appendChild(icon);
      } else {
        // 如果没有找到图标，使用文本作为后备
        button.textContent = iconName;
      }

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

  // 设置MutationObserver以处理动态加载的内容
  private setupObserver() {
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

  // 从元素获取值
  private getValueFromElement(element: Element): string {
    // 如果指定了属性，则从属性获取值
    if (this.helper.targetUrlSelectorAttr) {
      return element.getAttribute(this.helper.targetUrlSelectorAttr) || '';
    }

    // 否则，尝试从文本内容或value获取
    return element.textContent || (element as HTMLInputElement).value || '';
  }

  // 智能编码URL参数值
  private smartEncodeValue(value: string): string {
    // 如果值已经是一个完整的URL，不进行编码
    if (/^(https?:\/\/|ftp:\/\/|mailto:|tel:|file:\/\/)/i.test(value)) {
      return value;
    }

    // 如果值是一个相对路径URL，不进行编码
    if (/^\/[^/]/.test(value)) {
      return value;
    }

    // 如果值只包含URL安全字符，不进行编码
    if (/^[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=]*$/.test(value)) {
      return value;
    }

    // 其他情况下进行URL编码
    return encodeURIComponent(value);
  }

  // 处理按钮点击事件
  private handleButtonClick() {
    let value = '';

    // 如果有指定选择器，则从页面获取值
    if (this.helper.targetUrlSelector) {
      const element = document.querySelector(this.helper.targetUrlSelector);
      if (element) {
        value = this.getValueFromElement(element).trim();
      }
    }

    // 如果有自定义处理函数，则调用自定义处理
    if (this.helper.customHandlerName && HelperManager.customHandlers[this.helper.customHandlerName]) {
      HelperManager.customHandlers[this.helper.customHandlerName](value, this.helper);
      return;
    }

    // 默认行为：打开URL
    let targetUrl = this.helper.targetUrl;

    // 替换URL中的变量占位符
    if (value) {
      const variableName = this.extractVariableName(this.helper.targetUrl);
      if (variableName) {
        // 使用智能编码替代直接的encodeURIComponent
        targetUrl = this.helper.targetUrl.replace(`{${variableName}}`, this.smartEncodeValue(value));
      }
    }

    // 在新窗口打开URL
    window.open(targetUrl, '_blank');
  }

  // 从URL中提取变量名
  private extractVariableName(url: string): string | null {
    const match = url.match(/{([^}]+)}/);
    return match ? match[1] : null;
  }

  // 清理资源
  public cleanup() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }

    // 移除所有已添加的按钮
    this.addedButtons.forEach(button => {
      if (button.parentElement) {
        button.parentElement.removeChild(button);
      }
    });
    this.addedButtons = [];
  }
}


// 注册自定义方法
const customHandlerArr = genCustomHanders();

if (customHandlerArr.length) {
  customHandlerArr.forEach(handler => {
    HelperManager.registerCustomHandler(handler.name, handler.hander);
  });
}


