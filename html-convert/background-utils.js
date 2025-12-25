// background-utils.js - 专门用于background.js的Utils模块
export const Utils = {
  LogLevel: {
    INFO: 'INFO',
    WARN: 'WARN',
    ERROR: 'ERROR',
    DEBUG: 'DEBUG',
  },
  currentLogLevel: 'INFO', // 默认级别

  setLogLevel: function (level) {
    this.currentLogLevel = level;
    this.info(`Log level set to ${level}`);
  },

  setupErrorHandling: function () {
    // 简单的全局错误处理示例
    // 在 Service Worker 中，onerror 可能不像在 window 上那样直接捕获所有
    // chrome.runtime.lastError 通常用于检查异步 API 调用后的错误
    console.log('Error handling setup (basic).');
  },

  _log: function (level, ...args) {
    const levels = [this.LogLevel.DEBUG, this.LogLevel.INFO, this.LogLevel.WARN, this.LogLevel.ERROR];
    if (levels.indexOf(this.currentLogLevel) <= levels.indexOf(level)) {
      console.log(`[${level}]`, ...args);
    }
  },

  info: function (...args) {
    this._log(this.LogLevel.INFO, ...args);
  },

  warn: function (...args) {
    this._log(this.LogLevel.WARN, ...args);
  },

  error: function (...args) {
    this._log(this.LogLevel.ERROR, ...args);
  },

  debug: function (...args) {
    this._log(this.LogLevel.DEBUG, ...args);
  }
};