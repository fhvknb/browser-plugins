import React, { useEffect } from 'react';
import { ConfigHelper } from '../../common/types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface EditHelperDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingHelper: ConfigHelper | null;
  isAdding: boolean;
  onSave: () => void;
  onCancel: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onIconChange: (value: string) => void; // 图标变更处理函数
  onEnabledChange: (checked: boolean) => void;
  onCustomHandlerChange: (value: string) => void; // 新增自定义处理函数变更处理
}

// 图标选项列表
const ICON_OPTIONS = [
  { value: '', label: '空' },
  { value: 'search', label: '搜索' },
  { value: 'link', label: '链接' },
  { value: 'external-link', label: '外部链接' },
  { value: 'arrow-right', label: '右箭头' },
  { value: 'open', label: '打开' },
  { value: 'plus', label: '加号' },
  { value: 'info', label: '信息' },
  { value: 'help', label: '帮助' },
  { value: 'settings', label: '设置' },
  { value: 'edit', label: '编辑' },
];

// 自定义处理函数选项列表
const CUSTOM_HANDLER_OPTIONS = [
  { value: '', label: '无 (使用默认行为)' },
  { value: 'rewriteAtagAutoBatch', label: '重写a标签链接' }
];

export const EditHelperDialog: React.FC<EditHelperDialogProps> = ({
  open,
  onOpenChange,
  editingHelper,
  isAdding,
  onSave,
  onCancel,
  onChange,
  onIconChange,
  onEnabledChange,
  onCustomHandlerChange
}) => {
  if (!editingHelper) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isAdding ? '添加新助手' : '编辑助手'}</DialogTitle>
          <DialogDescription>
            配置助手的详细信息。带 * 的字段为必填项。
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          <div className="grid gap-4 py-4 px-1">
            <div className="grid gap-2">
              <Label htmlFor="name">
                助手名称 <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                name="name"
                value={editingHelper.name}
                onChange={onChange}
                placeholder="输入助手名称"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="urlPattern">
                URL模式 <span className="text-destructive">*</span>
              </Label>
              <Input
                id="urlPattern"
                name="urlPattern"
                value={editingHelper.urlPattern}
                onChange={onChange}
                placeholder="例如: https://*.example.com/*"
              />
              <p className="text-sm text-muted-foreground">支持通配符 * 匹配多个字符</p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="parentSelector">
                父级元素选择器 <span className="text-destructive">*</span>
              </Label>
              <Input
                id="parentSelector"
                name="parentSelector"
                value={editingHelper.parentSelector}
                onChange={onChange}
                placeholder="例如: #header, .navigation"
              />
              <p className="text-sm text-muted-foreground">CSS选择器，用于定位插入按钮的父元素</p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="buttonIcon">
              </Label>
              <Select 
                value={editingHelper.buttonIcon} 
                onValueChange={onIconChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择图标" />
                </SelectTrigger>
                <SelectContent>
                  {ICON_OPTIONS.map((icon) => (
                    <SelectItem key={icon.value} value={icon.value}>
                      {icon.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                选择一个图标作为按钮显示。
                <a 
                  href="https://lucide.dev/icons/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary ml-1"
                >
                  查看所有图标
                </a>
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="targetUrl">
                跳转URL
              </Label>
              <Input
                id="targetUrl"
                name="targetUrl"
                value={editingHelper.targetUrl}
                onChange={onChange}
                placeholder="例如: https://example.com/page?id={id}"
              />
              <p className="text-sm text-muted-foreground">可以使用{` {变量名} `}从选择器获取内容进行替换</p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="targetUrlSelector">数据选择器</Label>
              <Input
                id="targetUrlSelector"
                name="targetUrlSelector"
                value={editingHelper.targetUrlSelector || ''}
                onChange={onChange}
                placeholder="例如: #item-id, .product-code"
              />
              <p className="text-sm text-muted-foreground">CSS选择器，用于从页面获取数据</p>
            </div>

            {/* 新增：选择器属性字段 */}
            <div className="grid gap-2">
              <Label htmlFor="targetUrlSelectorAttr">选择器属性</Label>
              <Input
                id="targetUrlSelectorAttr"
                name="targetUrlSelectorAttr"
                value={editingHelper.targetUrlSelectorAttr || ''}
                onChange={onChange}
                placeholder="例如: href, data-id, textContent"
              />
              <p className="text-sm text-muted-foreground">指定从选择器元素的哪个属性获取值，如留空默认使用元素的textContent</p>
            </div>

            {/* 新增：自定义处理函数选择 */}
            <div className="grid gap-2">
              <Label htmlFor="customHandlerName">自定义处理函数</Label>
              <Select 
                value={editingHelper.customHandlerName || ''} 
                onValueChange={onCustomHandlerChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择处理函数" />
                </SelectTrigger>
                <SelectContent>
                  {CUSTOM_HANDLER_OPTIONS.map((handler) => (
                    <SelectItem key={handler.value} value={handler.value}>
                      {handler.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">选择点击按钮后的自定义处理行为，留空则使用默认行为</p>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="enabled"
                checked={editingHelper.enabled}
                onCheckedChange={(checked) => onEnabledChange(checked === true)}
              />
              <Label htmlFor="enabled">启用此助手</Label>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>取消</Button>
          <Button onClick={onSave}>保存</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};