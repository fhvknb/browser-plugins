// 网站配置管理模块

// 网站配置数据结构
// {
//   id: 自动生成的唯一标识符,
//   urlPattern: 网站URL模式（支持通配符，如 "*.example.com/*"）,
//   name: 配置名称（用户自定义）,
//   selectorType: 选择器类型（"css" 或 "xpath"）,
//   selector: 选择器（CSS选择器或XPath表达式）,
//   description: 配置描述（可选）,
//   excludeSelectors: 需要排除的元素的选择器（可选，数组）,
//   excludeSelectorType: 排除选择器类型（"css" 或 "xpath"），
//   createdAt: 创建时间,
//   updatedAt: 更新时间
// }

// 获取所有网站配置
function getAllSiteConfigs() {
  return new Promise((resolve) => {
    chrome.storage.sync.get({ siteConfigs: [] }, (result) => {
      // 确保旧的配置也有选择器类型字段
      const configs = result.siteConfigs.map(config => {
        if (!config.selectorType) {
          config.selectorType = 'css'; // 默认为CSS选择器
        }
        if (!config.excludeSelectorType) {
          config.excludeSelectorType = 'css'; // 默认为CSS选择器
        }
        return config;
      });
      resolve(configs);
    });
  });
}

// 添加新的网站配置
function addSiteConfig(config) {
  return new Promise((resolve) => {
    getAllSiteConfigs().then((configs) => {
      // 生成唯一ID
      const newConfig = {
        ...config,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        selectorType: config.selectorType || 'css', // 确保有选择器类型
        excludeSelectorType: config.excludeSelectorType || 'css' // 确保有排除选择器类型
      };
      
      configs.push(newConfig);
      
      chrome.storage.sync.set({ siteConfigs: configs }, () => {
        resolve(newConfig);
      });
    });
  });
}

// 更新现有网站配置
function updateSiteConfig(id, updatedConfig) {
  return new Promise((resolve) => {
    getAllSiteConfigs().then((configs) => {
      const index = configs.findIndex(config => config.id === id);
      
      if (index !== -1) {
        configs[index] = {
          ...configs[index],
          ...updatedConfig,
          updatedAt: new Date().toISOString()
        };
        
        // 确保有选择器类型
        if (!configs[index].selectorType) {
          configs[index].selectorType = 'css';
        }
        
        // 确保有排除选择器类型
        if (!configs[index].excludeSelectorType) {
          configs[index].excludeSelectorType = 'css';
        }
        
        chrome.storage.sync.set({ siteConfigs: configs }, () => {
          resolve(configs[index]);
        });
      } else {
        resolve(null);
      }
    });
  });
}

// 删除网站配置
function deleteSiteConfig(id) {
  return new Promise((resolve) => {
    getAllSiteConfigs().then((configs) => {
      const newConfigs = configs.filter(config => config.id !== id);
      
      chrome.storage.sync.set({ siteConfigs: newConfigs }, () => {
        resolve(true);
      });
    });
  });
}

// 根据URL查找匹配的网站配置
function findMatchingConfig(url) {
  return new Promise((resolve) => {
    getAllSiteConfigs().then((configs) => {
      // 转换URL为小写以进行不区分大小写的匹配
      const lowerUrl = url.toLowerCase();
      
      // 查找精确匹配
      for (const config of configs) {
        if (isUrlMatch(lowerUrl, config.urlPattern.toLowerCase())) {
          return resolve(config);
        }
      }
      
      // 如果没有找到精确匹配，返回null
      resolve(null);
    });
  });
}

// 检查URL是否匹配模式
// 支持简单的通配符: * 匹配任意字符
function isUrlMatch(url, pattern) {
  // 将通配符模式转换为正则表达式
  const regexPattern = pattern
    .replace(/\./g, '\\.')   // 转义点号
    .replace(/\*/g, '.*');   // 将*转换为.*
  
  const regex = new RegExp(`^${regexPattern}$`);
  return regex.test(url);
}

// 导出配置
function exportConfigs() {
  return new Promise((resolve) => {
    getAllSiteConfigs().then((configs) => {
      const exportData = {
        version: '1.1',
        exportDate: new Date().toISOString(),
        configs: configs
      };
      
      resolve(JSON.stringify(exportData, null, 2));
    });
  });
}

// 导入配置
function importConfigs(jsonData) {
  return new Promise((resolve, reject) => {
    try {
      const importedData = JSON.parse(jsonData);
      
      if (!importedData.configs || !Array.isArray(importedData.configs)) {
        return reject(new Error('无效的配置数据格式'));
      }
      
      // 确保导入的配置有选择器类型字段
      const processedConfigs = importedData.configs.map(config => {
        if (!config.selectorType) {
          config.selectorType = 'css';
        }
        if (!config.excludeSelectorType) {
          config.excludeSelectorType = 'css';
        }
        return config;
      });
      
      // 合并导入的配置与现有配置
      getAllSiteConfigs().then((existingConfigs) => {
        // 创建ID到配置的映射，用于快速查找
        const existingConfigMap = {};
        existingConfigs.forEach(config => {
          existingConfigMap[config.id] = true;
        });
        
        // 过滤掉已存在ID的配置，避免重复
        const newConfigs = processedConfigs.filter(config => !existingConfigMap[config.id]);
        
        // 合并配置
        const mergedConfigs = [...existingConfigs, ...newConfigs];
        
        // 保存合并后的配置
        chrome.storage.sync.set({ siteConfigs: mergedConfigs }, () => {
          resolve({
            total: mergedConfigs.length,
            added: newConfigs.length
          });
        });
      });
    } catch (error) {
      reject(new Error('解析导入数据时出错: ' + error.message));
    }
  });
}

// 导出模块
window.SiteConfigManager = {
  getAllSiteConfigs,
  addSiteConfig,
  updateSiteConfig,
  deleteSiteConfig,
  findMatchingConfig,
  exportConfigs,
  importConfigs
};