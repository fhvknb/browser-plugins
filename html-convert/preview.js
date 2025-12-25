document.addEventListener('DOMContentLoaded', function () {
  const urlParams = new URLSearchParams(window.location.search);
  const format = urlParams.get('format');
  const contentBlobUrl = decodeURIComponent(urlParams.get('content'));
  let pdfSettings = {};


  // 配置 marked.js 以改善代码块解析
  marked.setOptions({
    gfm: true, // 使用 GitHub 风格的 Markdown
    breaks: true, // 添加 GFM 换行符，即回车换行
    smartLists: true, // 使用更智能的列表行为
    smartypants: true, // 不使用智能标点
  });

  if (format === 'pdf' && urlParams.has('pdfSettings')) {
    try {
      pdfSettings = JSON.parse(decodeURIComponent(urlParams.get('pdfSettings')));
    } catch (e) {
      console.error('无法解析PDF设置:', e);
    }
  }

  const downloadBtn = document.getElementById('downloadBtn');
  const copyBtn = document.getElementById('copyBtn');
  const formatLabel = document.getElementById('formatLabel');
  const contentDiv = document.getElementById('content');
  const loadingDiv = document.getElementById('loading');
  const statusMessage = document.getElementById('statusMessage');

  // 设置格式标签
  formatLabel.textContent = format === 'markdown' ? 'Markdown 预览' : 'PDF 预览';

  // 显示状态消息
  function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.style.backgroundColor = isError ? '#fef7e0' : '#e8f0fe';
    statusMessage.style.borderLeftColor = isError ? '#fbbc04' : '#4285f4';
    statusMessage.style.display = 'block';

    // 5秒后自动隐藏
    setTimeout(() => {
      statusMessage.style.display = 'none';
    }, 5000);
  }

  // 分块处理Markdown
  function processMarkdownInChunks(text) {
    // 按照代码块和非代码块分割文档
    const chunks = [];
    let lastIndex = 0;
    let inCodeBlock = false;
    let result = '';

    // 识别代码块的正则表达式
    const codeBlockRegex = /```(?:\w*)\n[\s\S]*?\n```/g;
    let match;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      // 添加代码块前的内容
      if (match.index > lastIndex) {
        const nonCodeContent = text.substring(lastIndex, match.index);
        result += marked.parse(nonCodeContent);
      }

      // 特殊处理代码块
      const codeBlock = match[0];
      // 提取语言和代码内容
      const langMatch = codeBlock.match(/```(\w*)\n/);
      const lang = langMatch ? langMatch[1] : '';
      const code = codeBlock.replace(/```(?:\w*)\n/, '').replace(/\n```$/, '');

      // 手动创建代码块HTML
      result += `<pre><code class="language-${lang}">${escapeHtml(code)}</code></pre>`;

      lastIndex = match.index + match[0].length;
    }

    // 添加最后一部分内容
    if (lastIndex < text.length) {
      result += marked.parse(text.substring(lastIndex));
    }

    return result;
  }

  // 辅助函数：HTML转义
  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }


  // 根据格式处理内容
  if (format === 'markdown') {
    fetch(contentBlobUrl)
      .then(response => response.text())
      .then(markdownText => {
        // 保存原始Markdown文本用于下载和复制
        contentDiv.setAttribute('data-raw', markdownText);

        // 使用分块处理方法处理Markdown
        contentDiv.innerHTML = processMarkdownInChunks(markdownText);

        // 隐藏加载提示，显示内容
        loadingDiv.style.display = 'none';
        contentDiv.style.display = 'block';
      })
      .catch(error => {
        showStatus('加载Markdown内容时出错: ' + error.message, true);
        loadingDiv.textContent = '加载失败';
      });
  } else if (format === 'pdf') {
    fetch(contentBlobUrl)
      .then(response => response.text())
      .then(htmlContent => {
        // 保存原始HTML用于下载和复制
        contentDiv.setAttribute('data-raw', htmlContent);
        // 直接显示HTML内容
        contentDiv.innerHTML = htmlContent;
        // 隐藏加载提示，显示内容
        loadingDiv.style.display = 'none';
        contentDiv.style.display = 'block';
      })
      .catch(error => {
        showStatus('加载HTML内容时出错: ' + error.message, true);
        loadingDiv.textContent = '加载失败';
      });
  }

  // 下载按钮事件
  downloadBtn.addEventListener('click', function () {
    const rawContent = contentDiv.getAttribute('data-raw');

    if (format === 'markdown') {
      // 下载Markdown文件
      const blob = new Blob([rawContent], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'content.md';
      a.click();
      URL.revokeObjectURL(url);
      showStatus('Markdown文件已下载');
    } else if (format === 'pdf') {
      // 使用html2pdf库将内容转换为PDF并下载
      downloadBtn.disabled = true;
      downloadBtn.textContent = '正在生成PDF...';

      const element = document.createElement('div');
      element.innerHTML = rawContent;

      // 使用用户设置的PDF选项
      const opt = {
        margin: 10,
        filename: 'content.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false
        },
        jsPDF: {
          unit: 'mm',
          format: pdfSettings.paperSize || 'a4',
          orientation: pdfSettings.orientation || 'portrait'
        }
      };

      html2pdf()
        .from(element)
        .set(opt)
        .save()
        .then(() => {
          downloadBtn.disabled = false;
          downloadBtn.textContent = '下载';
          showStatus('PDF文件已下载');
        })
        .catch(error => {
          downloadBtn.disabled = false;
          downloadBtn.textContent = '下载';
          showStatus('生成PDF时出错: ' + error.message, true);
        });
    }
  });

  // 复制按钮事件
  copyBtn.addEventListener('click', function () {
    const rawContent = contentDiv.getAttribute('data-raw');

    navigator.clipboard.writeText(rawContent)
      .then(() => {
        copyBtn.textContent = '已复制!';
        showStatus('内容已复制到剪贴板');
        setTimeout(() => {
          copyBtn.textContent = '复制内容';
        }, 2000);
      })
      .catch(err => {
        console.error('复制失败: ', err);
        copyBtn.textContent = '复制失败';
        showStatus('复制内容失败: ' + err.message, true);
        setTimeout(() => {
          copyBtn.textContent = '复制内容';
        }, 2000);
      });
  });
});