// 保存DOM元素引用
const elements = {
  // 常规设置
  defaultFormat: document.getElementById('defaultFormat'),
  includeImages: document.getElementById('includeImages'),
  includeLinks: document.getElementById('includeLinks'),
  includeStyles: document.getElementById('includeStyles'),
  paperSize: document.getElementById('paperSize'),
  orientation: document.getElementById('orientation'),
  includeBackground: document.getElementById('includeBackground'),
  highlightColor: document.getElementById('highlightColor'),
  highlightOpacity: document.getElementById('highlightOpacity'),
  opacityValue: document.getElementById('opacityValue'),
  saveButton: document.getElementById('save'),
  resetButton: document.getElementById('reset'),
  statusElement: document.getElementById('status'),
  
  // 标签页
  tabs: document.querySelectorAll('.tab'),
  tabContents: document.querySelectorAll('.tab-content'),
  
  // 网站配置
  configList: document.getElementById('configList'),
  addConfigButton: document.getElementById('addConfig'),
  exportConfigsButton: document.getElementById('exportConfigs'),
  importConfigsButton: document.getElementById('importConfigs'),
  
  // 配置模态框
  configModal: document.getElementById('configModal'),
  modalTitle: document.getElementById('modalTitle'),
  configForm: document.getElementById('configForm'),
  configId: document.getElementById('configId'),
  configName: document.getElementById('configName'),
  urlPattern: document.getElementById('urlPattern'),
  selectorTypeOptions: document.querySelectorAll('.selector-type-toggle:first-of-type .selector-type-option'),
  selectorType: document.getElementById('selectorType'),
  selector: document.getElementById('selector'),
  selectorHint: document.getElementById('selectorHint'),
  excludeSelectorTypeOptions: document.querySelectorAll('#excludeSelectorTypeToggle .selector-type-option'),
  excludeSelectorType: document.getElementById('excludeSelectorType'),
  excludeSelectors: document.getElementById('excludeSelectors'),
  excludeSelectorHint: document.getElementById('excludeSelectorHint'),
  description: document.getElementById('description'),
  closeModalButtons: document.querySelectorAll('.close-modal, .close-modal-btn'),
  
  // 导入模态框
  importModal: document.getElementById('importModal'),
  importData: document.getElementById('importData'),
  confirmImportButton: document.getElementById('confirmImport'),
  importStatus: document.getElementById('importStatus')
};

// 加载保存的设置
function loadSettings() {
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
    elements.defaultFormat.value = items.defaultFormat;
    elements.includeImages.checked = items.includeImages;
    elements.includeLinks.checked = items.includeLinks;
    elements.includeStyles.checked = items.includeStyles;
    elements.paperSize.value = items.paperSize;
    elements.orientation.value = items.orientation;
    elements.includeBackground.checked = items.includeBackground;
    elements.highlightColor.value = items.highlightColor;
    elements.highlightOpacity.value = items.highlightOpacity;
    elements.opacityValue.textContent = items.highlightOpacity;
  });
}

// 保存设置
function saveSettings() {
  const settings = {
    defaultFormat: elements.defaultFormat.value,
    includeImages: elements.includeImages.checked,
    includeLinks: elements.includeLinks.checked,
    includeStyles: elements.includeStyles.checked,
    paperSize: elements.paperSize.value,
    orientation: elements.orientation.value,
    includeBackground: elements.includeBackground.checked,
    highlightColor: elements.highlightColor.value,
    highlightOpacity: parseFloat(elements.highlightOpacity.value)
  };
  
  chrome.storage.sync.set(settings, function () {
    showStatus('设置已保存', 'success');
  });
}

// 重置设置
function resetSettings() {
  const defaultSettings = {
    defaultFormat: 'markdown',
    includeImages: true,
    includeLinks: true,
    includeStyles: true,
    paperSize: 'a4',
    orientation: 'portrait',
    includeBackground: false,
    highlightColor: '#4285f4',
    highlightOpacity: 0.1
  };
  
  chrome.storage.sync.set(defaultSettings, function () {
    loadSettings();
    showStatus('设置已重置为默认值', 'success');
  });
}

// 显示状态消息
function showStatus(message, type = 'success') {
  elements.statusElement.textContent = message;
  elements.statusElement.className = 'status ' + type;
  elements.statusElement.style.display = 'block';
  
  setTimeout(function () {
    elements.statusElement.style.display = 'none';
  }, 3000);
}

// 加载网站配置列表
function loadSiteConfigs() {
  SiteConfigManager.getAllSiteConfigs().then(configs => {
    renderConfigList(configs);
  });
}

// 渲染配置列表
function renderConfigList(configs) {
  elements.configList.innerHTML = '';
  
  if (configs.length === 0) {
    const emptyMessage = document.createElement('div');
    emptyMessage.className = 'site-config-empty';
    emptyMessage.innerHTML = `
      <span class="material-icons">web_asset</span>
      <p>暂无配置，点击"添加新配置"按钮创建。</p>
    `;
    elements.configList.appendChild(emptyMessage);
    return;
  }
  
  configs.forEach(config => {
    const item = document.createElement('div');
    item.className = 'site-config-item';
    
    const info = document.createElement('div');
    info.className = 'site-config-info';
    
    const name = document.createElement('div');
    name.className = 'site-config-name';
    name.textContent = config.name;
    
    const url = document.createElement('div');
    url.className = 'site-config-url';
    url.textContent = `URL模式: ${config.urlPattern}`;
    
    const selector = document.createElement('div');
    selector.className = config.selectorType === 'xpath' ? 
      'site-config-selector xpath' : 'site-config-selector';
    selector.textContent = `${config.selectorType === 'xpath' ? 'XPath: ' : 'CSS: '}${config.selector}`;
    
    info.appendChild(name);
    info.appendChild(url);
    info.appendChild(selector);
    
    const actions = document.createElement('div');
    actions.className = 'site-config-actions';
    
    const editButton = document.createElement('button');
    editButton.className = 'secondary';
    editButton.innerHTML = '<span class="material-icons">edit</span>';
    editButton.title = '编辑';
    editButton.addEventListener('click', () => openEditModal(config));
    
    const deleteButton = document.createElement('button');
    deleteButton.className = 'danger';
    deleteButton.innerHTML = '<span class="material-icons">delete</span>';
    deleteButton.title = '删除';
    deleteButton.addEventListener('click', () => confirmDeleteConfig(config));
    
    actions.appendChild(editButton);
    actions.appendChild(deleteButton);
    
    item.appendChild(info);
    item.appendChild(actions);
    
    elements.configList.appendChild(item);
  });
}

// 打开添加配置模态框
function openAddModal() {
  elements.modalTitle.textContent = '添加网站配置';
  elements.configForm.reset();
  elements.configId.value = '';
  
  // 重置选择器类型
  updateSelectorTypeUI('css');
  updateExcludeSelectorTypeUI('css');
  
  elements.configModal.style.display = 'block';
}

// 打开编辑配置模态框
function openEditModal(config) {
  elements.modalTitle.textContent = '编辑网站配置';
  elements.configId.value = config.id;
  elements.configName.value = config.name;
  elements.urlPattern.value = config.urlPattern;
  
  // 设置选择器类型
  updateSelectorTypeUI(config.selectorType || 'css');
  elements.selector.value = config.selector;
  
  // 设置排除选择器类型
  updateExcludeSelectorTypeUI(config.excludeSelectorType || 'css');
  elements.excludeSelectors.value = config.excludeSelectors ? 
    (config.excludeSelectorType === 'xpath' ? config.excludeSelectors.join(' | ') : config.excludeSelectors.join(', ')) : '';
  
  elements.description.value = config.description || '';
  elements.configModal.style.display = 'block';
}

// 更新选择器类型UI
function updateSelectorTypeUI(type) {
  elements.selectorType.value = type;
  
  // 更新选择器类型按钮状态
  elements.selectorTypeOptions.forEach(option => {
    if (option.getAttribute('data-type') === type) {
      option.classList.add('active');
    } else {
      option.classList.remove('active');
    }
  });
  
  // 更新选择器提示
  if (type === 'xpath') {
    elements.selectorHint.textContent = 'XPath提示: 使用 "//" 查找任意位置的元素, "@" 查找属性';
    elements.selector.placeholder = '例如: //article[@class="content"]';
  } else {
    elements.selectorHint.textContent = 'CSS选择器提示: 使用类似 "#id", ".class", "tag.class" 的语法';
    elements.selector.placeholder = '例如: article.content';
  }
}

// 更新排除选择器类型UI
function updateExcludeSelectorTypeUI(type) {
  elements.excludeSelectorType.value = type;
  
  // 更新排除选择器类型按钮状态
  elements.excludeSelectorTypeOptions.forEach(option => {
    if (option.getAttribute('data-type') === type) {
      option.classList.add('active');
    } else {
      option.classList.remove('active');
    }
  });
  
  // 更新排除选择器提示
  if (type === 'xpath') {
    elements.excludeSelectorHint.textContent = '多个XPath表达式用 | 分隔';
    elements.excludeSelectors.placeholder = '例如: //div[@class="ads"] | //div[@class="comments"]';
  } else {
    elements.excludeSelectorHint.textContent = '多个CSS选择器用逗号分隔';
    elements.excludeSelectors.placeholder = '例如: .ads, .comments';
  }
}

// 关闭模态框
function closeModal() {
  elements.configModal.style.display = 'none';
  elements.importModal.style.display = 'none';
}

// 保存配置
function saveConfig(event) {
  event.preventDefault();
  
  const selectorType = elements.selectorType.value;
  const excludeSelectorType = elements.excludeSelectorType.value;
  
  // 处理排除选择器，根据类型使用不同的分隔符
  let excludeSelectors = [];
  if (elements.excludeSelectors.value.trim()) {
    if (excludeSelectorType === 'xpath') {
      excludeSelectors = elements.excludeSelectors.value.split('|').map(s => s.trim()).filter(s => s);
    } else {
      excludeSelectors = elements.excludeSelectors.value.split(',').map(s => s.trim()).filter(s => s);
    }
  }
  
  const config = {
    name: elements.configName.value.trim(),
    urlPattern: elements.urlPattern.value.trim(),
    selectorType: selectorType,
    selector: elements.selector.value.trim(),
    excludeSelectorType: excludeSelectorType,
    excludeSelectors: excludeSelectors,
    description: elements.description.value.trim()
  };
  
  const configId = elements.configId.value;
  
  if (configId) {
    // 更新现有配置
    SiteConfigManager.updateSiteConfig(configId, config).then(() => {
      closeModal();
      loadSiteConfigs();
      showStatus('配置已更新', 'success');
    });
  } else {
    // 添加新配置
    SiteConfigManager.addSiteConfig(config).then(() => {
      closeModal();
      loadSiteConfigs();
      showStatus('配置已添加', 'success');
    });
  }
}

// 确认删除配置
function confirmDeleteConfig(config) {
  if (confirm(`确定要删除"${config.name}"配置吗？`)) {
    SiteConfigManager.deleteSiteConfig(config.id).then(() => {
      loadSiteConfigs();
      showStatus('配置已删除', 'success');
    });
  }
}

// 导出配置
function exportConfigs() {
  SiteConfigManager.exportConfigs().then(jsonData => {
    // 创建下载链接
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `web-content-extractor-configs-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showStatus('配置已导出', 'success');
  });
}

// 打开导入模态框
function openImportModal() {
  elements.importData.value = '';
  elements.importStatus.style.display = 'none';
  elements.importModal.style.display = 'block';
}

// 导入配置
function importConfigs() {
  const jsonData = elements.importData.value.trim();
  
  if (!jsonData) {
    elements.importStatus.textContent = '请输入配置数据';
    elements.importStatus.className = 'status error';
    elements.importStatus.style.display = 'block';
    return;
  }
  
  SiteConfigManager.importConfigs(jsonData).then(result => {
    elements.importStatus.textContent = `导入成功: 添加了 ${result.added} 个新配置`;
    elements.importStatus.className = 'status success';
    elements.importStatus.style.display = 'block';
    
    // 重新加载配置列表
    loadSiteConfigs();
    
    // 3秒后关闭模态框
    setTimeout(() => {
      closeModal();
    }, 3000);
  }).catch(error => {
    elements.importStatus.textContent = `导入失败: ${error.message}`;
    elements.importStatus.className = 'status error';
    elements.importStatus.style.display = 'block';
  });
}

// 标签页切换
function switchTab(event) {
  const tabId = event.currentTarget.getAttribute('data-tab');
  
  // 更新标签页状态
  elements.tabs.forEach(tab => {
    tab.classList.remove('active');
  });
  event.currentTarget.classList.add('active');
  
  // 更新内容区域
  elements.tabContents.forEach(content => {
    content.classList.remove('active');
  });
  document.getElementById(tabId).classList.add('active');
}

// 透明度滑块值更新
function updateOpacityValue() {
  elements.opacityValue.textContent = elements.highlightOpacity.value;
}

// 初始化
document.addEventListener('DOMContentLoaded', function () {
  // 加载设置
  loadSettings();
  
  // 加载网站配置
  loadSiteConfigs();
  
  // 绑定事件
  elements.saveButton.addEventListener('click', saveSettings);
  elements.resetButton.addEventListener('click', resetSettings);
  elements.highlightOpacity.addEventListener('input', updateOpacityValue);
  
  // 标签页切换
  elements.tabs.forEach(tab => {
    tab.addEventListener('click', switchTab);
  });
  
  // 网站配置事件
  elements.addConfigButton.addEventListener('click', openAddModal);
  elements.exportConfigsButton.addEventListener('click', exportConfigs);
  elements.importConfigsButton.addEventListener('click', openImportModal);
  elements.configForm.addEventListener('submit', saveConfig);
  elements.confirmImportButton.addEventListener('click', importConfigs);
  
  // 选择器类型切换
  elements.selectorTypeOptions.forEach(option => {
    option.addEventListener('click', function() {
      const type = this.getAttribute('data-type');
      updateSelectorTypeUI(type);
    });
  });
  
  // 排除选择器类型切换
  elements.excludeSelectorTypeOptions.forEach(option => {
    option.addEventListener('click', function() {
      const type = this.getAttribute('data-type');
      updateExcludeSelectorTypeUI(type);
    });
  });
  
  // 关闭模态框 - 只通过关闭按钮关闭
  elements.closeModalButtons.forEach(button => {
    button.addEventListener('click', closeModal);
  });
  
  // 移除点击模态框背景关闭的事件监听器
  // 不再添加 window.addEventListener('click', function(event) {...})
});