// 使用配置选择器
function useConfigSelector(configId) {
  chrome.storage.sync.get({ siteConfigs: [] }, (result) => {
    const configs = result.siteConfigs;
    const config = configs.find(c => c.id === configId);

    if (!config) {
      showStatus('配置不存在', 'error');
      return;
    }

    // 调试信息
    console.log('使用配置:', config);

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