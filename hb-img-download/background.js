// 图片下载助手 - 后台脚本

// 监听来自内容脚本的消息
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
    // 处理下载图片的请求
    if (request.action === 'downloadImage') {
        downloadImage(request.url, request.fileName);
    }
    return true;
});

// 下载图片函数
function downloadImage(url, fileName) {
    // 使用Chrome下载API
    chrome.downloads.download({
        url: url,
        filename: fileName,
        saveAs: false // 设置为true会弹出保存对话框
    });
}

// 安装或更新扩展时初始化默认设置
chrome.runtime.onInstalled.addListener(function (details) {
    // 设置默认配置
    chrome.storage.sync.get(
        ['imageSelector', 'minWidth', 'minHeight', 'highQuality', 'batchMode'],
        function (items) {
            // 只有当设置不存在时才设置默认值
            let updates = {};
            if (!items.imageSelector) updates.imageSelector = 'img';
            if (!items.minWidth) updates.minWidth = 100;
            if (!items.minHeight) updates.minHeight = 100;
            if (!items.highQuality) updates.highQuality = true;
            if (!items.batchMode) updates.batchMode = false;

            if (Object.keys(updates).length > 0) {
                chrome.storage.sync.set(updates);
            }
        }
    );
});