// 图片下载助手 - 内容脚本
(function () {
    // 配置 - 可以通过插件选项页面进行设置
    let config = {
        // 默认情况下处理所有图片，用户可以在设置中指定选择器
        imageSelector: 'img',
        // 最小图片尺寸，避免处理小图标
        minWidth: 100,
        minHeight: 100,
        // 下载按钮样式
        buttonStyle: 'download-button',
        // 高清下载模式（默认开启）
        highQuality: true,
        // 批量下载模式（默认关闭）
        batchMode: false
    };

    // 存储符合条件的图片信息
    let eligibleImages = [];

    // 存储当前URL，用于检测路由变化
    let currentUrl = window.location.href;

    // 从存储中加载配置
    chrome.storage.sync.get(['imageSelector', 'minWidth', 'minHeight', 'highQuality', 'batchMode'], function (items) {
        if (items.imageSelector) config.imageSelector = items.imageSelector;
        if (items.minWidth) config.minWidth = parseInt(items.minWidth);
        if (items.minHeight) config.minHeight = parseInt(items.minHeight);
        if (items.highQuality !== undefined) config.highQuality = items.highQuality;
        if (items.batchMode !== undefined) config.batchMode = items.batchMode;

        // 加载配置后初始化
        init();
    });

    // 监听来自弹出窗口的消息
    chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
        if (request.action === 'updateSettings') {
            // 更新配置
            if (request.settings) {
                Object.assign(config, request.settings);
            }

            // 重新处理图片
            refreshImageButtons();

            sendResponse({ success: true });
        }
        else if (request.action === 'getImageCount') {
            // 返回符合条件的图片数量
            collectEligibleImages();
            sendResponse({ count: eligibleImages.length });
        }
        else if (request.action === 'batchDownload') {
            // 执行批量下载
            batchDownloadImages();
            sendResponse({ success: true });
        }

        return true; // 保持消息通道开放
    });

    function init() {
        // 初始化处理页面上的图片
        processImages();

        // 监听DOM变化，处理动态加载的图片
        observeDOMChanges();

        // 监听路由变化
        observeRouteChanges();
    }

    // 新增：监听路由变化的函数
    function observeRouteChanges() {
        // 方法1: 使用history API监听pushState和replaceState
        const originalPushState = history.pushState;
        const originalReplaceState = history.replaceState;

        history.pushState = function () {
            originalPushState.apply(this, arguments);
            handleRouteChange();
        };

        history.replaceState = function () {
            originalReplaceState.apply(this, arguments);
            handleRouteChange();
        };

        // 方法2: 监听popstate事件（处理后退/前进按钮）
        // window.addEventListener('popstate', function () {
        //     handleRouteChange();
        // });

        // 方法3: 定期检查URL变化（兜底方案）
        // setInterval(function () {
        //     if (currentUrl !== window.location.href) {
        //         currentUrl = window.location.href;
        //         handleRouteChange();
        //     }
        // }, 1000); // 每秒检查一次
    }

    // 新增：处理路由变化的函数
    function handleRouteChange() {
        console.log("检测到路由变化，重新收集图片...");
        currentUrl = window.location.href;

        // 给页面一点时间加载新内容
        setTimeout(function () {
            refreshImageButtons();
        }, 500);
    }

    function processImages() {
        // 获取页面上所有符合选择器的图片
        const images = document.querySelectorAll(config.imageSelector);

        images.forEach(img => {
            // 检查图片是否已经处理过
            if (img.dataset.downloadBtnAdded) return;

            // 标记图片已处理
            img.dataset.downloadBtnAdded = 'true';

            // 等待图片加载完成
            if (img.complete) {
                if (config.batchMode) {
                    // 批量模式下不添加下载按钮，只收集图片信息
                    collectImageInfo(img);
                } else {
                    addDownloadButton(img);
                }
            } else {
                img.onload = function () {
                    if (config.batchMode) {
                        collectImageInfo(img);
                    } else {
                        addDownloadButton(img);
                    }
                };
            }
        });
    }

    function collectImageInfo(img) {
        // 检查图片尺寸是否符合要求
        if (img.naturalWidth < config.minWidth || img.naturalHeight < config.minHeight) {
            return;
        }

        // 获取图片URL
        let imageUrl = getImageUrl(img);
        if (!imageUrl) return;

        // 将图片信息添加到符合条件的图片列表中
        if (!eligibleImages.some(item => item.url === imageUrl)) {
            eligibleImages.push({
                url: imageUrl,
                fileName: getImageName(imageUrl),
                width: img.naturalWidth,
                height: img.naturalHeight
            });
        }
    }

    function collectEligibleImages() {
        // 清空现有列表
        eligibleImages = [];

        // 重新收集符合条件的图片
        const images = document.querySelectorAll(config.imageSelector);
        images.forEach(img => {
            if (img.complete && img.naturalWidth >= config.minWidth && img.naturalHeight >= config.minHeight) {
                collectImageInfo(img);
            }
        });
    }

    function refreshImageButtons() {
        // 移除现有的下载按钮
        const buttons = document.querySelectorAll('.' + config.buttonStyle);
        buttons.forEach(button => button.remove());

        // 重置图片处理标记
        const images = document.querySelectorAll(config.imageSelector);
        images.forEach(img => {
            delete img.dataset.downloadBtnAdded;
        });

        // 重新处理图片
        processImages();

        // 更新符合条件的图片列表
        collectEligibleImages();
    }

    function batchDownloadImages() {
        // 确保有最新的图片列表
        collectEligibleImages();

        // 批量下载所有符合条件的图片
        if (eligibleImages.length > 0) {
            // 创建一个延迟队列，避免一次性发送太多下载请求
            eligibleImages.forEach((img, index) => {
                setTimeout(() => {
                    downloadImage(img.url, img.fileName);
                }, index * 300); // 每300毫秒下载一张图片
            });
        }
    }

    function addDownloadButton(img) {
        // 检查图片尺寸是否符合要求
        if (img.naturalWidth < config.minWidth || img.naturalHeight < config.minHeight) {
            return;
        }

        // 获取图片URL (优先使用srcset中的大图)
        let imageUrl = getImageUrl(img);
        if (!imageUrl) return;

        // 创建下载按钮
        const downloadBtn = document.createElement('div');
        downloadBtn.className = config.buttonStyle;
        downloadBtn.innerHTML = '<span>下载</span>';
        downloadBtn.title = '下载图片';

        // 设置按钮位置
        positionButton(img, downloadBtn);

        // 添加点击事件
        downloadBtn.addEventListener('click', function (e) {
            e.stopPropagation(); // 阻止事件冒泡
            downloadImage(imageUrl, getImageName(imageUrl));
        });

        // 将按钮添加到页面
        document.body.appendChild(downloadBtn);

        // 处理图片容器大小变化或图片移动
        window.addEventListener('resize', function () {
            positionButton(img, downloadBtn);
        });

        // 如果图片被移除，也移除按钮
        const observer = new MutationObserver(function (mutations) {
            if (!document.body.contains(img)) {
                downloadBtn.remove();
                observer.disconnect();
            }
        });

        observer.observe(document.body, { childList: true, subtree: true });

        // 将图片信息添加到符合条件的图片列表中
        collectImageInfo(img);
    }

    // 提取高清图片
    function extractHighQualityUrl(url) {
        // 检查是否包含fw模式的webp图片
        const fwMatch = url.match(/_fw(\d+)webp\s.*/);
        if (fwMatch && fwMatch[1]) {
            const width = parseInt(fwMatch[1]);
            // console.log("从fw模式中提取到宽度:", width);

            // 尝试构建高质量图片URL
            const highQualityUrl = url.replace(/_fw\d+webp\s.*/, '');
            if (highQualityUrl && highQualityUrl !== url) {
                console.log("构建的高质量URL:", highQualityUrl);
                return highQualityUrl;
            }
        }

        return null;
    }

    function getImageUrl(img) {
        let finalUrl = '';

        // 如果启用高清模式，尝试获取高清版本
        if (config.highQuality) {
            // 尝试从srcset获取最大图片
            if (img.srcset) {
                let bestUrl = img.srcset;

                if (bestUrl) {
                    // 尝试从最佳URL提取高清版本
                    const highQualityUrl = extractHighQualityUrl(bestUrl);
                    finalUrl = highQualityUrl || bestUrl;
                }
            }

            // 如果srcset没有提供有效URL，尝试从src提取
            if (!finalUrl && img.src) {
                const highQualityUrl = extractHighQualityUrl(img.src);
                finalUrl = highQualityUrl || img.src;
            }
        } else {
            // 不使用高清模式，直接使用原始src

            if (img.srcset) {
                finalUrl = img.srcset.split(' ')[0];
            } else {
                finalUrl = img.src;
            }
        }

        console.log("最终图片下载URL:", finalUrl);
        return finalUrl;
    }

    function getImageName(url) {
        // 从URL中提取文件名
        const urlParts = url.split('/');
        let fileName = urlParts[urlParts.length - 1];

        // 移除URL参数
        fileName = fileName.split('?')[0];

        // 确保有文件扩展名
        if (!fileName.match(/\.(jpg|jpeg|png|gif|webp|svg|bmp)$/i)) {
            fileName += '.jpeg'; // 默认扩展名
        }

        return fileName;
    }

    function positionButton(img, button) {
        // 获取图片位置
        const rect = img.getBoundingClientRect();

        // 设置按钮位置 - 右上角
        button.style.position = 'absolute';
        button.style.top = (rect.top + window.scrollY + 10) + 'px';
        button.style.left = (rect.right + window.scrollX - 40) + 'px';
        button.style.zIndex = '9999';
    }

    function downloadImage(url, fileName) {
        // 发送消息给后台脚本进行下载
        chrome.runtime.sendMessage({
            action: 'downloadImage',
            url: url,
            fileName: fileName
        });
    }

    function observeDOMChanges() {
        // 监听DOM变化，处理动态加载的图片
        const observer = new MutationObserver(function (mutations) {
            let hasNewImages = false;

            mutations.forEach(mutation => {
                if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                    hasNewImages = true;
                }
            });

            if (hasNewImages) {
                processImages();
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
})();