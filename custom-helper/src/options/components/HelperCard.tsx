import React from 'react';
import { Helper, ConfigHelper, ModuleHelper } from '../../common/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2 } from 'lucide-react';

interface HelperCardProps {
  helper: Helper;
  onEdit?: (helper: ConfigHelper) => void;
  onDelete?: (id: string) => void;
  onToggleEnabled: (id: string) => void;
}

export const HelperCard: React.FC<HelperCardProps> = ({
  helper,
  onEdit,
  onDelete,
  onToggleEnabled
}) => {
  const isConfigHelper = helper.type === 'config';

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle>{helper.name}</CardTitle>
          <Switch
            checked={helper.enabled}
            onCheckedChange={() => onToggleEnabled(helper.id)}
            aria-label={`${helper.enabled ? '禁用' : '启用'} ${helper.name}`}
          />
        </div>
        <CardDescription>URL模式: {helper.urlPattern}</CardDescription>
      </CardHeader>
      <CardContent className="pb-2">
        {isConfigHelper ? (
          <ConfigHelperContent helper={helper as ConfigHelper} />
        ) : (
          <ModuleHelperContent helper={helper as ModuleHelper} />
        )}
      </CardContent>
      <CardFooter className="pt-2 flex justify-end space-x-2">
        {isConfigHelper && onEdit && (
          <Button variant="outline" size="sm" onClick={() => onEdit(helper as ConfigHelper)}>
            <Edit className="h-4 w-4 mr-2" />
            编辑
          </Button>
        )}
        {
          !!onDelete && (
            <Button variant="destructive" size="sm" onClick={() => onDelete(helper.id)}>
              <Trash2 className="h-4 w-4 mr-2" />
              删除
            </Button>
          )
        }
      </CardFooter>
    </Card>
  );
};

const ConfigHelperContent: React.FC<{ helper: ConfigHelper }> = ({ helper }) => (
  <div className="space-y-1 text-sm">
    <div className="flex justify-between">
      <span className="font-medium">父级选择器:</span>
      <span className="text-muted-foreground">{helper.parentSelector}</span>
    </div>
    <div className="flex justify-between">
      <span className="font-medium">目标URL:</span>
      <span className="text-muted-foreground truncate max-w-[180px]" title={helper.targetUrl}>
        {helper.targetUrl}
      </span>
    </div>
    {helper.targetUrlSelector && (
      <div className="flex justify-between">
        <span className="font-medium">URL选择器:</span>
        <span className="text-muted-foreground">{helper.targetUrlSelector}</span>
      </div>
    )}
    {helper.targetUrlSelectorAttr && (
      <div className="flex justify-between">
        <span className="font-medium">选择器属性:</span>
        <span className="text-muted-foreground">{helper.targetUrlSelectorAttr}</span>
      </div>
    )}
    {helper.customHandlerName && (
      <div className="flex justify-between">
        <span className="font-medium">自定义处理:</span>
        <Badge variant="secondary">{helper.customHandlerName}</Badge>
      </div>
    )}
  </div>
);

const ModuleHelperContent: React.FC<{ helper: ModuleHelper }> = ({ helper }) => (
  <div className="space-y-1 text-sm">
    <div className="flex justify-between">
      <span className="font-medium">模块名称:</span>
      <Badge variant="outline">{helper.moduleName}</Badge>
    </div>
  </div>
);