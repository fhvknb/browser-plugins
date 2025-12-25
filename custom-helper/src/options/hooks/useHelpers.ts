import { useState, useEffect, useCallback } from 'react';
import { Helper, ConfigHelper, ModuleHelper } from '../../common/types';

import { getRegisteredModules, getAllModuleHelpers } from '@//helpers/moduleManager';


export const useHelpers = () => {
  const [helpers, setHelpers] = useState<Helper[]>([]);
  const [registeredModules, setRegisteredModules] = useState<string[]>([]);
  const [editingHelper, setEditingHelper] = useState<ConfigHelper | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);


  // 判断是否已经注册了模块　helper
  const hasModuleHelper = useCallback((helperArray: Helper[]): boolean => {
    if (helperArray && Array.isArray(helperArray)) {
      return helperArray.some((h: Helper) => h.type === 'module');
    }
    return false;
  }, [])

  useEffect(() => {
    // 获取已注册的模块列表
    try {
      const registeredModulesList = getRegisteredModules();
      setRegisteredModules(registeredModulesList);
      
      const moduleHelpersList = getAllModuleHelpers();

      // 从存储中获取已配置的helper
      chrome.storage.sync.get('helpers', (data) => {
        if (data.helpers) {
          if (hasModuleHelper(data.helpers)) {
            // 如果已有模块型助手，直接使用存储的数据
            setHelpers(data.helpers);
          } else {
            // 如果没有模块型助手，合并本地模块和存储的配置
            const mergedHelpers = [...data.helpers, ...moduleHelpersList];
            // 保存合并后的结果到存储
            chrome.storage.sync.set({ helpers: mergedHelpers })
              .then(() => {
                // 更新状态为合并后的结果
                setHelpers(mergedHelpers);
              })
              .catch(err => {
                console.error('保存合并助手失败:', err);
                // 即使保存失败，也应该更新本地状态
                setHelpers(mergedHelpers);
              });
          }
        } else {
          // 如果存储中没有数据，直接使用模块助手列表
          setHelpers(moduleHelpersList);
          chrome.storage.sync.set({ helpers: moduleHelpersList });
        }
      });

    } catch (error) {
      console.error('获取注册模块时出错:', error);
      setRegisteredModules([]);
    }
  }, [hasModuleHelper]);

  // 其余代码保持不变...
  
  const saveHelpers = useCallback((updatedHelpers: Helper[]) => {
    setHelpers(updatedHelpers);
    chrome.storage.sync.set({ helpers: updatedHelpers });
  }, []);

  const addConfigHelper = useCallback(() => {
    setEditingHelper({
      id: Date.now().toString(),
      name: '',
      enabled: true,
      type: 'config',
      urlPattern: '',
      parentSelector: '',
      buttonIcon: '',
      targetUrl: '',
      targetUrlSelector: '',
      targetUrlSelectorAttr: '',
      customHandlerName: ''
    });
    setIsAdding(true);
    setDialogOpen(true);
  }, []);

  const editHelper = useCallback((helper: ConfigHelper) => {
    setEditingHelper({ ...helper });
    setIsAdding(false);
    setDialogOpen(true);
  }, []);

  const deleteHelper = useCallback((id: string) => {
    if (window.confirm('确定要删除这个助手吗？')) {
      const updatedHelpers = helpers.filter(helper => helper.id !== id);
      saveHelpers(updatedHelpers);
    }
  }, [helpers, saveHelpers]);

  const toggleHelperEnabled = useCallback((id: string) => {
    const updatedHelpers = helpers.map(helper =>
      helper.id === id ? { ...helper, enabled: !helper.enabled } : helper
    );
    saveHelpers(updatedHelpers);
  }, [helpers, saveHelpers]);

  const handleDialogSave = useCallback(() => {
    if (!editingHelper) return;

    if (!editingHelper.name || !editingHelper.urlPattern || !editingHelper.parentSelector) {
      alert('请填写所有必填字段');
      return;
    }

    let updatedHelpers: Helper[];

    if (isAdding) {
      updatedHelpers = [...helpers, editingHelper];
    } else {
      updatedHelpers = helpers.map(helper =>
        helper.id === editingHelper.id ? editingHelper : helper
      );
    }

    saveHelpers(updatedHelpers);
    setEditingHelper(null);
    setDialogOpen(false);
  }, [editingHelper, isAdding, helpers, saveHelpers]);

  const handleDialogCancel = useCallback(() => {
    setEditingHelper(null);
    setDialogOpen(false);
  }, []);

  const handleDialogChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!editingHelper) return;

    const { name, value } = e.target;
    setEditingHelper(prev => ({
      ...prev!,
      [name]: value
    }));
  }, [editingHelper]);

  const handleDialogEnabledChange = useCallback((checked: boolean) => {
    if (!editingHelper) return;

    setEditingHelper(prev => ({
      ...prev!,
      enabled: checked
    }));
  }, [editingHelper]);

  // 新增：处理图标变更
  const handleDialogIconChange = useCallback((value: string) => {
    if (!editingHelper) return;

    setEditingHelper(prev => ({
      ...prev!,
      buttonIcon: value
    }));
  }, [editingHelper]);

  // 新增：处理自定义处理函数变更
  const handleDialogCustomHandlerChange = useCallback((value: string) => {
    if (!editingHelper) return;

    setEditingHelper(prev => ({
      ...prev!,
      customHandlerName: value
    }));
  }, [editingHelper]);

  // 过滤出配置型Helper
  const configHelpers = helpers.filter(helper => helper.type === 'config');

  // 过滤出模块型Helper
  const moduleHelpers = helpers.filter(helper => helper.type === 'module');

  return {
    helpers,
    configHelpers,
    moduleHelpers,
    registeredModules,
    editingHelper,
    isAdding,
    dialogOpen,
    setDialogOpen,
    addConfigHelper,
    editHelper,
    deleteHelper,
    toggleHelperEnabled,
    handleDialogSave,
    handleDialogCancel,
    handleDialogChange,
    handleDialogEnabledChange,
    handleDialogIconChange,
    handleDialogCustomHandlerChange
  };
};