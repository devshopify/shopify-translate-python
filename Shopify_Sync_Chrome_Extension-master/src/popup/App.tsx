import { Toaster } from '@/components/ui/sonner';
import './App.css';
import Stores from './components/stores/Stores';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useStore } from './store';
import { TabValue } from './store/model';
import SectionGenerator from './components/section-generator/SectionGenerator';
import { SquareArrowOutUpRight } from 'lucide-react';
import HtmlFormatter from './components/html-formatter/HtmlFormatter';

function App() {
  const { tabValue, setTabValue } = useStore();
  return (
    <div id="app" className="w-3xl h-[600px] overflow-hidden">
      <Tabs
        defaultValue={tabValue}
        onValueChange={setTabValue}
        className="flex flex-col h-full"
      >
        <div className="flex p-4">
          <TabsList>
            <TabsTrigger value={TabValue.store}>商店</TabsTrigger>
            {/* <TabsTrigger value={TabValue.sectionGenerator}>
              模块生成
            </TabsTrigger> */}
            <TabsTrigger value={TabValue.htmlFormatter}>HTML格式化</TabsTrigger>
            <TabsTrigger
              value={TabValue.pageMigration}
              onClick={() => {
                chrome.tabs.create({
                  url: chrome.runtime.getURL('page-migration/index.html'),
                });
              }}
            >
              <SquareArrowOutUpRight />
              页面迁移
            </TabsTrigger>
            {/* <TabsTrigger
              value={TabValue.workFlow}
              onClick={() => {
                chrome.tabs.create({
                  url: chrome.runtime.getURL('workflow/index.html'),
                });
              }}
            >
              <SquareArrowOutUpRight />
              工作流
            </TabsTrigger> */}
          </TabsList>
        </div>
        <TabsContent value={TabValue.store} className="overflow-auto">
          <Stores />
        </TabsContent>
        <TabsContent
          value={TabValue.sectionGenerator}
          className="overflow-auto"
        >
          <SectionGenerator />
        </TabsContent>
        <TabsContent
          value={TabValue.htmlFormatter}
          className="overflow-auto"
        >
          <HtmlFormatter />
        </TabsContent>
      </Tabs>
      <Toaster />
    </div>
  );
}

export default App;
