import React, { useState } from 'react';
import './options.scss';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { ConfigHelperTab } from './components/ConfigHelperTab';
import { ModuleHelperTab } from './components/ModuleHelperTab';
import { EditHelperDialog } from './components/EditHelperDialog';

import { useHelpers } from './hooks/useHelpers';

// 导入所有自定义模块
import '@/helpers';



const Options: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<'config' | 'module'>('config');
  
  const {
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
  } = useHelpers();

  return (
    <div className="container mx-auto py-12 px-8 max-w-6xl min-h-screen flex flex-col">
      <header className="flex flex-col space-y-6 text-center mb-14">
        <h1 className="text-4xl font-bold tracking-tight">浏览器助手配置</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">在这里配置不同网站的助手功能</p>
      </header>

      <main className="flex-grow">
        <div className="bg-card rounded-xl  shadow-sm border my-8 p-6">
          <Tabs value={selectedTab} onValueChange={(value) => setSelectedTab(value as 'config' | 'module')} className="w-full">
            <TabsList className="grid grid-cols-2 mb-12 w-full max-w-md mx-auto">
              <TabsTrigger value="config" className="py-4 px-6 transition-all duration-200">
                <span className="flex items-center gap-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                  <span className="font-semibold text-base">配置型助手</span>
                </span>
              </TabsTrigger>
              <TabsTrigger value="module" className="py-4 px-6 transition-all duration-200">
                <span className="flex items-center gap-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path>
                  </svg>
                  <span className="font-semibold text-base">模块型助手</span>
                </span>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="config" className="p-6 bg-background rounded-lg border">
              <ConfigHelperTab 
                configHelpers={configHelpers}
                onAddHelper={addConfigHelper}
                onEditHelper={editHelper}
                onDeleteHelper={deleteHelper}
                onToggleEnabled={toggleHelperEnabled}
              />
            </TabsContent>
            
            <TabsContent value="module" className="p-6 bg-background rounded-lg border">
              <ModuleHelperTab 
                moduleHelpers={moduleHelpers}
                registeredModules={registeredModules}
                onToggleEnabled={toggleHelperEnabled}
              />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <EditHelperDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingHelper={editingHelper}
        isAdding={isAdding}
        onSave={handleDialogSave}
        onCancel={handleDialogCancel}
        onChange={handleDialogChange}
        onEnabledChange={handleDialogEnabledChange}
        onIconChange={handleDialogIconChange}
        onCustomHandlerChange={handleDialogCustomHandlerChange}
      />
      
      <footer className="mt-auto pt-10 pb-6 text-center text-muted-foreground">
        <p className="text-sm">&copy; {new Date().getFullYear()} 浏览器助手 | 版权所有</p>
      </footer>
    </div>
  );
};

export default Options;