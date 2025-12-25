import React from 'react';
import { ConfigHelper, Helper } from '../../common/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Settings, Plus } from 'lucide-react';
import { HelperCard } from './HelperCard';

interface ConfigHelperTabProps {
  configHelpers: Helper[];
  onAddHelper: () => void;
  onEditHelper: (helper: ConfigHelper) => void;
  onDeleteHelper: (id: string) => void;
  onToggleEnabled: (id: string) => void;
}

export const ConfigHelperTab: React.FC<ConfigHelperTabProps> = ({
  configHelpers,
  onAddHelper,
  onEditHelper,
  onDeleteHelper,
  onToggleEnabled
}) => {
  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">配置型助手</h2>
        <Button onClick={onAddHelper}>
          <Plus className="h-4 w-4 mr-2" />
          添加配置型助手
        </Button>
      </div>

      {configHelpers.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {configHelpers.map(helper => (
            <HelperCard
              key={helper.id}
              helper={helper}
              onEdit={onEditHelper}
              onDelete={onDeleteHelper}
              onToggleEnabled={onToggleEnabled}
            />
          ))}
        </div>
      ) : (
        <Card className="bg-muted/50">
          <CardContent className="flex flex-col items-center justify-center py-10">
            <Settings className="h-10 w-10 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">暂无配置型助手，点击"添加配置型助手"按钮开始配置</p>
          </CardContent>
        </Card>
      )}
    </>
  );
};