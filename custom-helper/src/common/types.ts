// 通用类型定义

// 基础Helper接口
export interface BaseHelper {
  id: string;
  name: string;
  enabled: boolean;
  urlPattern: string;
}

// 配置型Helper接口
export interface ConfigHelper extends BaseHelper {
  type: 'config';
  parentSelector: string;
  buttonIcon: string | '';
  targetUrl: string;
  targetUrlSelector?: string;
  // 新增：指定从哪个属性获取值
  targetUrlSelectorAttr?: string;
  // 新增：自定义处理函数名称
  customHandlerName?: string;
}

// 代码模块型Helper接口
export interface ModuleHelper extends BaseHelper {
  type: 'module';
  moduleName: string;
  config?: Record<string, any>;
}

// Helper联合类型
export type Helper = ConfigHelper | ModuleHelper;

// Helper模块接口
export interface HelperModule {
  init(helper: ModuleHelper): void;
  cleanup(): void;
}

// 新增：自定义处理函数类型
export type CustomHandlerFunction = (value: string | NodeListOf<Element>, helper: ConfigHelper) => void;

// 新增：自定义处理函数注册表接口
export interface CustomHandlers {
  [key: string]: CustomHandlerFunction;
}