document.addEventListener('DOMContentLoaded', function() {
  const startSelectionButton = document.getElementById('startSelection');
  const stopSelectionButton = document.getElementById('stopSelection');
  const statusDiv = document.getElementById('status');
  const formatRadios = document.querySelectorAll('input[name="format"]');
  const openOptionsLink = document.getElementById('openOptions');
  
  // 加载保存的设置
  chrome.storage.sync.get({
    defaultFormat: 'markdown'
  }, function(items) {
    // 设置默认格式
    document.querySelector(`input[name="format"][value="${items.defaultFormat}"]`).checked = true;
  });
  
  // 打开选项页面
  openOptionsLink.addEventListener('click', function(e) {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });
  
  startSelectionButton.addEventListener('click', function() {
    const format = document.querySelector('input[name="format"]:checked').value;
    
    // 发送消息到content script开始选择元素
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (!tabs[0] || !tabs[0].id) {
        showStatus('无法访问当前页面', 'error');
        return;
      }
      
      chrome.tabs.sendMessage(tabs[0].id, {action: "startSelection", format: format}, function(response) {
        if (chrome.runtime.lastError) {
          showStatus('无法在当前页面使用此功能', 'error');
          return;
        }
        
        if (response && response.status === 'success') {
          startSelectionButton.style.display = 'none';
          stopSelectionButton.style.display = 'flex';
          
          // 如果有网站配置，显示不同的消息
          if (response.hasConfig) {
            showStatus('已找到网站配置，请在页面上确认选择', 'success');
          } else {
            showStatus('请在页面上点击要转换的元素', 'success');
          }
          
          // 关闭弹出窗口，让用户可以看到页面
          setTimeout(() => {
            window.close();
          }, 1000);
        } else {
          showStatus('无法启动选择模式，请刷新页面后重试', 'error');
        }
      });
    });
  });
  
  stopSelectionButton.addEventListener('click', function() {
    // 发送消息到content script取消选择
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (!tabs[0] || !tabs[0].id) {
        return;
      }
      
      chrome.tabs.sendMessage(tabs[0].id, {action: "stopSelection"}, function(response) {
        if (chrome.runtime.lastError) {
          return;
        }
        
        startSelectionButton.style.display = 'flex';
        stopSelectionButton.style.display = 'none';
        showStatus('已取消选择', 'success');
      });
    });
  });
  
  // 监听来自content script的消息
  chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === "selectionComplete") {
      startSelectionButton.style.display = 'flex';
      stopSelectionButton.style.display = 'none';
      showStatus('已完成转换，新窗口已打开', 'success');
    }
  });
  
  function showStatus(message, type) {
    statusDiv.textContent = message;
    statusDiv.className = 'status ' + type;
    statusDiv.style.display = 'block';
    
    // 5秒后自动隐藏
    setTimeout(() => {
      statusDiv.style.display = 'none';
    }, 5000);
  }
});