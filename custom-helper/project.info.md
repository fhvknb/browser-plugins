# 高度灵活自定义谷歌浏览器插件项目说明

## 项目概述

本项目是一个高度灵活自定义的谷歌浏览器插件，允许开发者针对不同网站添加各种helper功能。插件采用现代化的UI设计，遵循最新的Chrome扩展开发规范（Manifest V3），并使用TypeScript、React和Webpack进行工程化开发。插件支持两种方式添加helper功能：通过UI界面配置和通过代码模块实现，特别适合有开发能力的用户进行功能扩展。

## 项目结构

```

flexible-browser-helper/
├── public/                  # 静态资源目录
│   └── icons/               # 插件图标
│       ├── icon16.png       # 16x16 图标
│       ├── icon48.png       # 48x48 图标
│       └── icon128.png      # 128x128 图标
├── src/                     # 源代码目录
│   ├── background/          # 后台脚本
│   │   └── index.ts         # 后台脚本入口文件
│   ├── common/              # 通用代码
│   │   └── types.ts         # 类型定义
│   ├── components/          # UI组件
│   │   └── ui/              # 基础UI组件（使用shadcn/ui）
│   ├── content/             # 内容脚本
│   │   ├── index.ts         # 内容脚本入口文件
│   │   ├── helperManager.ts # 配置型Helper管理器
│   │   └── configHelperClickHandler.ts # 配置型Helper自定义点击处理器
│   ├── helpers/             # Helper功能实现
│   │   ├── index.ts         # 模块注册文件
│   │   ├── moduleManager.ts # 模块管理器
│   │   └── exampleHelper.ts # 示例模块实现
│   ├── lib/                 # 工具库
│   │   └── utils.ts         # 通用工具函数
│   ├── options/             # 选项页面
│   │   ├── components/      # 选项页面组件
│   │   ├── hooks/           # 选项页面钩子函数
│   │   ├── index.html       # 选项页面HTML
│   │   ├── index.tsx        # 选项页面入口
│   │   ├── Options.tsx      # 选项页面组件
│   │   └── options.scss     # 选项页面样式
│   ├── popup/               # 弹出窗口
│   │   ├── index.html       # 弹出窗口HTML
│   │   ├── index.tsx        # 弹出窗口入口
│   │   ├── Popup.tsx        # 弹出窗口组件
│   │   └── popup.scss       # 弹出窗口样式
│   ├── styles/              # 全局样式
│   │   └── globals.css      # 全局CSS（包含Tailwind指令）
│   └── manifest.json        # 插件清单文件
├── package.json             # 项目配置
├── tailwind.config.js       # Tailwind CSS配置
├── postcss.config.js        # PostCSS配置
├── tsconfig.json            # TypeScript配置
└── webpack.config.js        # Webpack配置
```

## 核心文件功能说明

### 配置文件

1. **manifest.json**
   - 插件的清单文件，定义了插件的基本信息、权限和功能入口
   - 使用Manifest V3规范

2. **package.json**
   - 项目依赖和脚本配置
   - 包含构建和开发命令

3. **tsconfig.json**
   - TypeScript编译配置

4. **webpack.config.js**
   - Webpack打包配置
   - 定义了不同入口文件和输出设置

5. **tailwind.config.js**
   - Tailwind CSS配置文件
   - 定义了主题、插件和内容路径

### 核心功能模块

1. **background/index.ts**
   - 后台脚本，在浏览器启动时运行
   - 处理插件安装和更新逻辑
   - 管理helper配置
   - 响应内容脚本的消息请求
   - 支持两种类型的helper：配置型和模块型

2. **content/index.ts**
   - 内容脚本，在匹配的网页中执行
   - 初始化和应用helper功能
   - 处理来自popup或background的消息
   - 分别处理配置型和模块型helper

3. **content/helperManager.ts**
   - 配置型Helper管理器类
   - 负责在页面上添加按钮元素
   - 处理按钮点击事件
   - 支持从页面元素获取变量值
   - 使用MutationObserver监听DOM变化
   - 支持自定义处理函数注册机制
   - 内置多种图标支持（使用Lucide图标）

4. **content/configHelperClickHandler.ts**
   - 包含预定义的自定义点击处理函数
   - 提供批量处理功能（如链接重写）
   - 可扩展添加更多自定义处理函数

5. **helpers/moduleManager.ts**
   - 模块型Helper管理器
   - 提供模块注册、应用和清理功能
   - 管理活跃的模块实例

6. **helpers/exampleHelper.ts**
   - 示例helper模块实现
   - 展示如何创建自定义helper模块

7. **common/types.ts**
   - 定义了Helper接口和其他通用类型
   - 包含配置型Helper和模块型Helper的类型定义
   - 定义了HelperModule接口规范
   - 定义了自定义处理函数类型和接口

### 用户界面

1. **popup/**
   - 点击插件图标显示的弹出窗口
   - 显示当前网页可用的helper列表
   - 允许快速启用/禁用helper
   - 提供进入选项页面的入口
   - 区分显示配置型和模块型helper

2. **options/**
   - 插件的选项配置页面
   - 提供添加、编辑、删除helper的界面
   - 支持配置helper的各种参数
   - 分为"配置型助手"和"模块型助手"两个选项卡
   - 显示已注册的模块列表

3. **components/ui/**
   - 基于shadcn/ui的组件库
   - 包含按钮、对话框、选择器等UI组件
   - 使用Tailwind CSS进行样式设计

## Helper类型说明

插件支持两种类型的Helper：

### 1. 配置型Helper

通过UI界面配置，包含以下属性：
- **id**: 唯一标识符
- **name**: 助手名称
- **enabled**: 是否启用
- **type**: 固定为'config'
- **urlPattern**: URL匹配模式，支持通配符
- **parentSelector**: 父级元素选择器，用于定位插入按钮的位置
- **buttonIcon**: 按钮图标名称（支持Lucide图标）
- **targetUrl**: 点击按钮后打开的URL，支持变量占位符
- **targetUrlSelector**: (可选) 从页面获取变量值的元素选择器
- **targetUrlSelectorAttr**: (可选) 指定从哪个属性获取值
- **customHandlerName**: (可选) 自定义处理函数名称

### 2. 模块型Helper

通过代码实现，包含以下属性：
- **id**: 唯一标识符
- **name**: 助手名称
- **enabled**: 是否启用
- **type**: 固定为'module'
- **urlPattern**: URL匹配模式，支持通配符
- **moduleName**: 模块名称，对应已注册的模块
- **config**: (可选) 模块配置对象，根据具体模块需求设置

## 高级功能

### 自定义处理函数

插件支持注册自定义处理函数，用于处理特殊场景：

1. **注册自定义处理函数**
   - 通过`HelperManager.registerCustomHandler`方法注册
   - 可以在`configHelperClickHandler.ts`中添加新的处理函数

2. **自动批处理功能**
   - 支持以`AutoBatch`结尾的处理函数名称
   - 可以自动处理页面上的多个元素
   - 示例：`rewriteAtagAutoBatch`函数可以批量重写页面上的链接

3. **智能URL处理**
   - 支持智能URL编码，根据不同情况选择合适的编码方式
   - 支持从页面元素的不同属性中获取值

## 使用方法

1. **安装依赖**
   ```
   npm install
   ```

2. **构建插件**
   ```
   npm run build
   ```

3. **开发模式**
   ```
   npm run dev
   ```

4. **在Chrome中加载插件**
   - 打开 chrome://extensions/
   - 启用开发者模式
   - 点击"加载已解压的扩展程序"
   - 选择项目的dist目录

## 添加新的Helper功能

### 方式一：通过UI界面配置（配置型Helper）

1. 打开插件选项页面
2. 选择"配置型助手"选项卡
3. 点击"添加配置型助手"按钮
4. 填写以下信息：
   - 助手名称
   - URL模式（支持通配符）
   - 父级元素选择器
   - 按钮图标（支持Lucide图标）
   - 目标URL（可以包含变量占位符）
   - URL变量选择器（可选）
   - 选择器属性（可选）
   - 自定义处理函数（可选）
5. 保存配置

### 方式二：通过代码模块实现（模块型Helper）

1. **创建模块文件**
   - 在 `src/helpers` 目录下创建新的模块文件（如 `myHelper.ts`）
   - 实现 `HelperModule` 接口，包含 `init` 和 `cleanup` 方法
   - 使用 `registerHelperModule` 函数注册模块

   ```typescript
   import { ModuleHelper, HelperModule } from '../common/types';
   import { registerHelperModule } from './moduleManager';

   class MyHelperModule implements HelperModule {
     private helper: ModuleHelper | null = null;

     init(helper: ModuleHelper): void {
       this.helper = helper;
       // 实现自定义功能
     }

     cleanup(): void {
       // 清理资源
       this.helper = null;
     }
   }

   // 注册模块
   registerHelperModule('my-helper', () => new MyHelperModule());
   ```

2. **在模块注册文件中导入**
   - 编辑 `src/helpers/index.ts` 文件
   - 导入新创建的模块

   ```typescript
   // 导入所有模块
   import './exampleHelper';
   import './myHelper'; // 添加这一行
   ```

3. **重新构建插件**
   ```
   npm run build
   ```

4. **在选项页面添加模块型Helper**
   - 打开插件选项页面
   - 选择"模块型助手"选项卡
   - 点击"添加模块型助手"按钮
   - 选择您的模块名称
   - 设置URL匹配模式
   - 保存配置

### 方式三：添加自定义处理函数

1. **编辑configHelperClickHandler.ts文件**
   - 创建新的自定义处理函数
   - 在`genCustomHanders`函数中注册

   ```typescript
   function addMyCustomHandler(handlerList: HandlerList[]) {
     handlerList.push({
       name: 'myCustomHandler',
       handler: (value, helper) => {
         // 实现自定义处理逻辑
       }
     });
   }

   function genCustomHanders() {
     const customHandlerArr: { name: string, hander: CustomHandlerFunction }[] = [];
     
     addRewriteAtagHander(customHandlerArr);
     addMyCustomHandler(customHandlerArr); // 添加这一行
     
     return customHandlerArr;
   }
   ```

2. **在选项页面配置使用自定义处理函数**
   - 创建或编辑配置型Helper
   - 在"自定义处理函数"字段中输入处理函数名称

## 项目特点

1. **双重配置方式**: 
   - 支持通过UI界面配置简单功能
   - 支持通过代码模块实现复杂功能

2. **高度灵活性**: 
   - 配置型helper无需修改代码即可添加
   - 模块型helper可以实现任意复杂的功能
   - 自定义处理函数可以处理特殊场景

3. **现代美观UI**: 
   - 使用Tailwind CSS和shadcn/ui组件
   - 支持Lucide图标库
   - 响应式设计

4. **符合最新规范**: 
   - 使用Manifest V3规范开发
   - 遵循Chrome扩展最佳实践

5. **工程化结构**: 
   - 使用TypeScript提供类型安全
   - 使用React构建用户界面
   - 使用Webpack进行模块打包
   - 使用PostCSS处理样式

6. **易于扩展**: 
   - 模块化设计便于后期功能扩展
   - 清晰的接口定义
   - 完善的类型系统

7. **面向开发者**: 
   - 特别适合有开发能力的用户定制和扩展
   - 提供详细的示例和文档
