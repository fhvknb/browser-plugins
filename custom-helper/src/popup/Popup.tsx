import React, { useEffect, useState } from 'react';
import './popup.scss';
import { Helper } from '../common/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { ExternalLink } from 'lucide-react';


const Popup: React.FC = () => {
  const [helpers, setHelpers] = useState<Helper[]>([]);
  const [currentUrl, setCurrentUrl] = useState<string>('');
  const [matchingHelpers, setMatchingHelpers] = useState<Helper[]>([]);

  // 更新匹配的助手列表的函数
  const updateMatchingHelpers = (allHelpers: Helper[], url: string) => {
    // 筛选出与当前URL匹配的helper
    const matching = allHelpers.filter((helper: Helper) => {
      // 将URL模式转换为正则表达式
      const pattern = helper.urlPattern
        .replace(/\./g, '\\.')
        .replace(/\*/g, '.*');

      const regex = new RegExp(`^${pattern}$`);
      return regex.test(url);
    });

    setMatchingHelpers(matching);
  };

  useEffect(() => {
    // 获取当前标签页的URL
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0].url) {
        const url = tabs[0].url;
        setCurrentUrl(url);

        // 从存储中获取已配置的helper
        chrome.storage.sync.get('helpers', (data) => {
          if (data.helpers) {
            setHelpers(data.helpers);
            updateMatchingHelpers(data.helpers, url);
          }
        });
      }
    });

    // 添加存储变化监听器
    const storageChangeListener = (changes: any, areaName: string) => {
      if (areaName === 'sync' && changes.helpers) {
        const newHelpers = changes.helpers.newValue;
        setHelpers(newHelpers);
        // 当助手配置变化时，重新计算匹配的助手
        updateMatchingHelpers(newHelpers, currentUrl);
      }
    };

    chrome.storage.onChanged.addListener(storageChangeListener);

    // 清理函数
    return () => {
      chrome.storage.onChanged.removeListener(storageChangeListener);
    };
  }, [currentUrl]);

  const toggleHelper = (id: string) => {
    const updatedHelpers = helpers.map(helper =>
      helper.id === id ? { ...helper, enabled: !helper.enabled } : helper
    );

    setHelpers(updatedHelpers);

    // 更新匹配的helper列表
    const updatedMatching = matchingHelpers.map(helper =>
      helper.id === id ? { ...helper, enabled: !helper.enabled } : helper
    );
    setMatchingHelpers(updatedMatching);

    // 保存到存储
    chrome.storage.sync.set({ helpers: updatedHelpers });

    // 通知content script更新helper状态
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0].id) {
        try {
          chrome.tabs.sendMessage(tabs[0].id, {
            type: 'UPDATE_HELPERS',
            helpers: updatedMatching
          }, (response) => {
            // 检查是否有错误发生
            if (chrome.runtime.lastError) {
              console.log('Error updating helpers:', chrome.runtime.lastError.message);
              // 内容脚本可能未加载，这是正常的，不需要特殊处理
              return;
            }
          });
        } catch (error) {
          console.error('Error sending message:', error);
        }
      }
    });
  };

  const openOptions = () => {
    chrome.runtime.openOptionsPage();
  };

  const getHelperTypeLabel = (helper: Helper) => {
    return helper.type === 'config' ? '配置型' : '模块型';
  };

  return (
    <Card className="w-[350px] border-0 rounded-none">
      <CardHeader className="pb-2">
        <CardTitle>浏览器助手</CardTitle>
        <CardDescription className="text-xs truncate" title={currentUrl}>
          当前网页: {currentUrl}
        </CardDescription>
      </CardHeader>

      <CardContent className="p-4 pt-0">
        <h3 className="text-sm font-medium mb-2">当前网页可用助手</h3>

        <ScrollArea className="h-[200px] rounded-md border p-2">
          {matchingHelpers.length > 0 ? (
            <div className="space-y-2">
              {matchingHelpers.map(helper => (
                <div key={helper.id} className="flex items-center justify-between py-2">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{helper.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {getHelperTypeLabel(helper)}
                      </Badge>
                    </div>
                  </div>
                  <Switch
                    checked={helper.enabled}
                    onCheckedChange={() => toggleHelper(helper.id)}
                    aria-label={`${helper.enabled ? '禁用' : '启用'} ${helper.name}`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              当前网页没有匹配的助手
            </div>
          )}
        </ScrollArea>

        <Separator className="my-4" />

        <div className="flex flex-col gap-2">
          <Button onClick={openOptions} className="w-full">
            <ExternalLink className="h-4 w-4 mr-2" />
            配置助手
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            提示：模块型助手需要通过代码添加
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default Popup;