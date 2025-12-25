import React from 'react';
import { Helper, ModuleHelper } from '../../common/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings, Plus, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { HelperCard } from './HelperCard';

interface ModuleHelperTabProps {
  moduleHelpers: Helper[];
  registeredModules: string[];
  onToggleEnabled: (id: string) => void;
}

export const ModuleHelperTab: React.FC<ModuleHelperTabProps> = ({
  moduleHelpers,
  registeredModules,
  onToggleEnabled
}) => {

  console.log(moduleHelpers);

  
  
  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">模块型助手</h2>
      </div>

      {moduleHelpers.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 mb-8">
          {moduleHelpers.map(helper => (
            <HelperCard
              key={helper.id}
              helper={helper}
              onToggleEnabled={onToggleEnabled}
            />
          ))}
        </div>
      ) : (
        <Card className="bg-muted/50 mb-8">
          <CardContent className="flex flex-col items-center justify-center py-10">
            <Settings className="h-10 w-10 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">暂无模块型助手</p>
            {registeredModules.length === 0 && (
              <p className="text-muted-foreground text-center mt-2">没有可用的模块。模块需要通过代码添加，请参考文档。</p>
            )}
          </CardContent>
        </Card>
      )}

      <Alert className="mt-8">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>如何添加新模块?</AlertTitle>
        <AlertDescription>
          <p className="mb-2">模块型助手需要通过代码方式添加。请按照以下步骤操作：</p>
          <ol className="list-decimal pl-5 space-y-1">
            <li>在 src/helpers 目录下创建新的模块文件</li>
            <li>实现 HelperModule 接口</li>
            <li>使用 registerHelperModule 函数注册模块</li>
            <li>在 src/helpers/index.ts 中导入您的模块</li>
            <li>重新构建插件</li>
          </ol>
          <p className="mt-2 text-sm">更多详细信息，请参考项目文档。</p>
        </AlertDescription>
      </Alert>
    </>
  );
};