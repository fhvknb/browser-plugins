import { ModuleHelper, HelperModule } from '../common/types';

// 模块注册表
const moduleRegistry: Record<string, () => HelperModule> = {};

// 活跃的模块实例
const activeModules: Record<string, HelperModule> = {};

// 模块Helper 集合
const moduleHelpers: ModuleHelper[] = [];


/**
 * 注册一个Helper模块
 * @param name 模块名称
 * @param moduleFactory 模块工厂函数
 */
export function registerHelperModule(name: string, moduleFactory: () => HelperModule, moduleHelper: ModuleHelper): void {
  if (moduleRegistry[name]) {
    console.warn(`[ModuleManager] 模块 "${name}" 已经注册，将被覆盖`);
  }
  moduleRegistry[name] = moduleFactory;
  console.log(`[ModuleManager] 模块 "${name}" 注册成功`);

  if (!moduleHelpers.some((helper: ModuleHelper) => helper.id == moduleHelper.id)) {
    moduleHelpers.push(moduleHelper);
  }
}

/**
 * 获取已注册的所有模块名称
 */
export function getRegisteredModules(): string[] {
  return Object.keys(moduleRegistry);
}


/**
 * 获取所有注册模块的Helper
 */
export function getAllModuleHelpers(): ModuleHelper[] {
  return moduleHelpers;
}

/**
 * 应用模块型Helper
 * @param helper 模块型Helper配置
 */
export function applyModuleHelper(helper: ModuleHelper): void {
  // 如果模块已经激活，先清理它
  if (activeModules[helper.id]) {
    activeModules[helper.id].cleanup();
    delete activeModules[helper.id];
  }

  // 如果helper被禁用，直接返回
  if (!helper.enabled) {
    return;
  }

  // 获取模块工厂函数
  const moduleFactory = moduleRegistry[helper.moduleName];
  if (!moduleFactory) {
    console.error(`[ModuleManager] 未找到模块: ${helper.moduleName}`);
    return;
  }

  try {
    // 创建模块实例
    const moduleInstance = moduleFactory();
    // 初始化模块
    moduleInstance.init(helper);
    // 保存活跃的模块实例
    activeModules[helper.id] = moduleInstance;
  } catch (error) {
    console.error(`[ModuleManager] 初始化模块 "${helper.moduleName}" 失败:`, error);
  }
}

/**
 * 清理所有活跃的模块
 */
export function cleanupAllModules(): void {
  Object.values(activeModules).forEach(module => {
    try {
      module.cleanup();
    } catch (error) {
      console.error('[ModuleManager] 清理模块失败:', error);
    }
  });

  // 清空活跃模块列表
  Object.keys(activeModules).forEach(key => {
    delete activeModules[key];
  });
}

/**
 * 清理特定的模块
 * @param helperId Helper ID
 */
export function cleanupModule(helperId: string): void {
  if (activeModules[helperId]) {
    try {
      activeModules[helperId].cleanup();
    } catch (error) {
      console.error(`[ModuleManager] 清理模块 ID "${helperId}" 失败:`, error);
    }
    delete activeModules[helperId];
  }
}