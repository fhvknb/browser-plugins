// 网站选择器模块 - 处理CSS选择器和XPath选择器相关功能

// 测试CSS选择器
function testCssSelector(selector) {
  try {
    const elements = document.querySelectorAll(selector);
    return {
      count: elements.length,
      success: true
    };
  } catch (error) {
    return {
      error: error.message,
      success: false
    };
  }
}

// 测试XPath选择器
function testXPathSelector(xpath) {
  try {
    const result = document.evaluate(
      xpath,
      document,
      null,
      XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
      null
    );
    
    return {
      count: result.snapshotLength,
      success: true
    };
  } catch (error) {
    return {
      error: error.message,
      success: false
    };
  }
}

// 测试选择器（统一接口）
function testSelector(selector, type = 'css') {
  if (type === 'xpath') {
    return testXPathSelector(selector);
  } else {
    return testCssSelector(selector);
  }
}

// 根据CSS选择器获取元素
function getElementByCssSelector(selector, excludeSelectors = []) {
  try {
    // 查找主选择器匹配的元素
    const elements = document.querySelectorAll(selector);
    
    if (elements.length === 0) {
      return { error: '没有找到匹配元素' };
    }
    
    // 默认使用第一个匹配元素
    const element = elements[0];
    
    // 如果有排除选择器，移除匹配的子元素
    if (excludeSelectors && excludeSelectors.length > 0) {
      const clonedElement = element.cloneNode(true);
      
      excludeSelectors.forEach(excludeSelector => {
        const excludeElements = clonedElement.querySelectorAll(excludeSelector);
        excludeElements.forEach(el => {
          if (el.parentNode) {
            el.parentNode.removeChild(el);
          }
        });
      });
      
      return { element: clonedElement };
    }
    
    return { element };
  } catch (error) {
    return { error: `CSS选择器错误: ${error.message}` };
  }
}

// 根据XPath选择器获取元素
function getElementByXPath(xpath, excludeXPaths = []) {
  try {
    // 查找主XPath匹配的元素
    const result = document.evaluate(
      xpath,
      document,
      null,
      XPathResult.FIRST_ORDERED_NODE_TYPE,
      null
    );
    
    const element = result.singleNodeValue;
    
    if (!element) {
      return { error: '没有找到匹配元素' };
    }
    
    // 如果有排除XPath，移除匹配的子元素
    if (excludeXPaths && excludeXPaths.length > 0) {
      const clonedElement = element.cloneNode(true);
      
      excludeXPaths.forEach(excludeXPath => {
        try {
          // 在克隆元素的上下文中评估XPath
          const xpathResult = document.evaluate(
            excludeXPath,
            clonedElement,
            null,
            XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
            null
          );
          
          // 从后向前移除元素，以避免修改DOM结构导致的问题
          for (let i = xpathResult.snapshotLength - 1; i >= 0; i--) {
            const excludeEl = xpathResult.snapshotItem(i);
            if (excludeEl && excludeEl.parentNode) {
              excludeEl.parentNode.removeChild(excludeEl);
            }
          }
        } catch (xpathError) {
          console.error(`排除XPath错误: ${xpathError.message}`);
        }
      });
      
      return { element: clonedElement };
    }
    
    return { element };
  } catch (error) {
    return { error: `XPath错误: ${error.message}` };
  }
}

// 根据选择器获取元素（统一接口）
function getElementBySelector(selector, selectorType, excludeSelectors = [], excludeSelectorType = 'css') {
  if (selectorType === 'xpath') {
    return getElementByXPath(
      selector, 
      excludeSelectorType === 'xpath' ? excludeSelectors : []
    );
  } else {
    return getElementByCssSelector(
      selector, 
      excludeSelectorType === 'css' ? excludeSelectors : []
    );
  }
}

// 高亮显示CSS选择器匹配的元素
function highlightCssSelectorMatch(selector) {
  try {
    const elements = document.querySelectorAll(selector);
    
    if (elements.length === 0) {
      return { success: false, message: '没有找到匹配元素' };
    }
    
    // 创建高亮覆盖层
    const highlightOverlays = [];
    
    elements.forEach((element, index) => {
      const rect = element.getBoundingClientRect();
      
      const overlay = document.createElement('div');
      overlay.className = 'selector-highlight-overlay';
      overlay.style.position = 'fixed';
      overlay.style.left = rect.left + 'px';
      overlay.style.top = rect.top + 'px';
      overlay.style.width = rect.width + 'px';
      overlay.style.height = rect.height + 'px';
      overlay.style.backgroundColor = 'rgba(66, 133, 244, 0.2)';
      overlay.style.border = '2px solid #4285f4';
      overlay.style.zIndex = '2147483646';
      overlay.style.pointerEvents = 'none';
      overlay.style.boxSizing = 'border-box';
      
      // 添加标签显示匹配顺序
      const label = document.createElement('div');
      label.textContent = index + 1;
      label.style.position = 'absolute';
      label.style.top = '0';
      label.style.left = '0';
      label.style.backgroundColor = '#4285f4';
      label.style.color = 'white';
      label.style.padding = '2px 6px';
      label.style.fontSize = '12px';
      label.style.fontWeight = 'bold';
      overlay.appendChild(label);
      
      document.body.appendChild(overlay);
      highlightOverlays.push(overlay);
    });
    
    // 3秒后移除高亮
    setTimeout(() => {
      highlightOverlays.forEach(overlay => {
        if (overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
      });
    }, 3000);
    
    return { success: true, count: elements.length };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// 高亮显示XPath匹配的元素
function highlightXPathMatch(xpath) {
  try {
    const result = document.evaluate(
      xpath,
      document,
      null,
      XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
      null
    );
    
    if (result.snapshotLength === 0) {
      return { success: false, message: '没有找到匹配元素' };
    }
    
    // 创建高亮覆盖层
    const highlightOverlays = [];
    
    for (let i = 0; i < result.snapshotLength; i++) {
      const element = result.snapshotItem(i);
      const rect = element.getBoundingClientRect();
      
      const overlay = document.createElement('div');
      overlay.className = 'selector-highlight-overlay xpath';
      overlay.style.position = 'fixed';
      overlay.style.left = rect.left + 'px';
      overlay.style.top = rect.top + 'px';
      overlay.style.width = rect.width + 'px';
      overlay.style.height = rect.height + 'px';
      overlay.style.backgroundColor = 'rgba(76, 175, 80, 0.2)'; // 使用绿色区分XPath
      overlay.style.border = '2px solid #4CAF50';
      overlay.style.zIndex = '2147483646';
      overlay.style.pointerEvents = 'none';
      overlay.style.boxSizing = 'border-box';
      
      // 添加标签显示匹配顺序
      const label = document.createElement('div');
      label.textContent = i + 1;
      label.style.position = 'absolute';
      label.style.top = '0';
      label.style.left = '0';
      label.style.backgroundColor = '#4CAF50';
      label.style.color = 'white';
      label.style.padding = '2px 6px';
      label.style.fontSize = '12px';
      label.style.fontWeight = 'bold';
      overlay.appendChild(label);
      
      document.body.appendChild(overlay);
      highlightOverlays.push(overlay);
    }
    
    // 3秒后移除高亮
    setTimeout(() => {
      highlightOverlays.forEach(overlay => {
        if (overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
      });
    }, 3000);
    
    return { success: true, count: result.snapshotLength };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// 高亮显示选择器匹配的元素（统一接口）
function highlightSelectorMatch(selector, type = 'css') {
  if (type === 'xpath') {
    return highlightXPathMatch(selector);
  } else {
    return highlightCssSelectorMatch(selector);
  }
}

// 导出模块
window.SelectorHelper = {
  testSelector,
  getElementBySelector,
  highlightSelectorMatch
};