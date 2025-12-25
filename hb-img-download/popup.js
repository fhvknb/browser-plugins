// 图片下载助手 - 弹出窗口脚本

// 当弹出窗口加载完成时
document.addEventListener('DOMContentLoaded', function () {
  // 获取表单元素
  const imageSelectorInput = document.getElementById('imageSelector');
  const minWidthInput = document.getElementById('minWidth');
  const minHeightInput = document.getElementById('minHeight');
  const saveButton = document.getElementById('saveButton');
  const statusElement = document.getElementById('status');
  const highQualitySwitch = document.getElementById('highQualitySwitch');
  const batchModeSwitch = document.getElementById('batchModeSwitch');
  const batchDownloadBtn = document.getElementById('batchDownloadBtn');
  const imageCountElement = document.getElementById('imageCount');

  // 从存储中加载当前设置
  chrome.storage.sync.get(
    ['imageSelector', 'minWidth', 'minHeight', 'highQuality', 'batchMode'],
    function (items) {
      // 填充表单
      imageSelectorInput.value = items.imageSelector || 'img';
      minWidthInput.value = items.minWidth || 100;
      minHeightInput.value = items.minHeight || 100;
      highQualitySwitch.checked = items.highQuality !== false; // 默认为true
      batchModeSwitch.checked = items.batchMode === true; // 默认为false

      // 获取当前页面中符合条件的图片数量
      updateImageCount();
    }
  );

  // 保存按钮点击事件
  saveButton.addEventListener('click', function () {
    // 获取用户输入的值
    const imageSelector = imageSelectorInput.value.trim() || 'img';
    const minWidth = parseInt(minWidthInput.value) || 100;
    const minHeight = parseInt(minHeightInput.value) || 100;
    const highQuality = highQualitySwitch.checked;
    const batchMode = batchModeSwitch.checked;

    // 保存到存储
    chrome.storage.sync.set({
      imageSelector: imageSelector,
      minWidth: minWidth,
      minHeight: minHeight,
      highQuality: highQuality,
      batchMode: batchMode
    }, function () {
      // 显示保存成功消息
      statusElement.style.visibility = 'visible';

      // 通知当前活动标签页刷新设置
      chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: 'updateSettings',
            settings: {
              imageSelector: imageSelector,
              minWidth: minWidth,
              minHeight: minHeight,
              highQuality: highQuality,
              batchMode: batchMode
            }
          }).catch(error => {
            console.log('无法更新设置：', error);
          });
        }
      });

      // 3秒后隐藏消息
      setTimeout(function () {
        statusElement.style.visibility = 'hidden';
      }, 3000);

      // 更新图片计数
      updateImageCount();
    });
  });

  // 高清下载开关变更事件
  highQualitySwitch.addEventListener('change', function () {
    chrome.storage.sync.set({ highQuality: this.checked });

    // 通知当前标签页更新设置
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'updateSettings',
          settings: { highQuality: highQualitySwitch.checked }
        }).catch(error => {
          console.log('无法更新高清设置：', error);
        });
      }
    });
  });

  // 批量下载模式开关变更事件
  batchModeSwitch.addEventListener('change', function () {
    chrome.storage.sync.set({ batchMode: this.checked });

    // 通知当前标签页更新设置
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'updateSettings',
          settings: { batchMode: this.checked }
        }).catch(error => {
          console.log('无法更新批量模式设置：', error);
        });
      }
    });

    // 更新图片计数
    updateImageCount();
  });

  // 批量下载按钮点击事件
  batchDownloadBtn.addEventListener('click', function () {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'batchDownload' })
        .catch(error => {
          console.log('无法执行批量下载：', error);
          // 恢复按钮状态
          batchDownloadBtn.textContent = '批量下载所有图片';
          batchDownloadBtn.disabled = false;
        });

        // 显示下载中的提示
        batchDownloadBtn.textContent = '下载中...';
        batchDownloadBtn.disabled = true;

        // 5秒后恢复按钮状态
        setTimeout(function () {
          batchDownloadBtn.textContent = '批量下载所有图片';
          batchDownloadBtn.disabled = false;
        }, 5000);
      }
    });
  });

  // 更新图片计数的函数
  function updateImageCount() {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'getImageCount' })
        .then(response => {
          if (response && response.count !== undefined) {
            imageCountElement.textContent = response.count;
          }
        })
        .catch(error => {
          console.log('无法获取图片计数：', error);
          imageCountElement.textContent = '0';
        });
      }
    });
  }
});