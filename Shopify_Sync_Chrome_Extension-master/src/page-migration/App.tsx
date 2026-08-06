import { Toaster } from '@/components/ui/sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Translate from './components/Translate/Translate';
import { useStore } from './store';
import { TabValue } from './store/model';
import TranslateButtons from './components/Translate/TranslateButtons';
import MappintButtons from './components/Mapping/MappingButtons';
import LLMButtons from './components/LLM/LLMButtons';
import Mapping from './components/Mapping/Mapping';
import Migration from './components/Migration/Migration';
import MigrationApplyButton from './components/Migration/MigrationApplyButton';
import ProjectManagerButtons from './components/ProjectManager/ProjectManagerButtons';
import LanguageSelector from './components/Utils/LanguageSelector';

function App() {
  const { tabValue, setTabValue } = useStore();
  return (
    <div id="app" className="min-w-screen w-screen h-dvh overflow-hidden">
      <Tabs
        defaultValue={tabValue}
        onValueChange={setTabValue}
        className="flex flex-col h-full"
      >
        <div className="flex p-4">
          <TabsList>
            <TabsTrigger value={TabValue.migration}>迁移</TabsTrigger>
            <TabsTrigger value={TabValue.translate}>翻译</TabsTrigger>
            <TabsTrigger value={TabValue.mapping}>映射</TabsTrigger>
          </TabsList>
          <div className="grow flex justify-end gap-2">
            {tabValue === TabValue.translate && <TranslateButtons />}
            {tabValue === TabValue.mapping && <MappintButtons />}
            {tabValue === TabValue.migration && <MigrationApplyButton />}
            <LanguageSelector />
            <ProjectManagerButtons />
            <LLMButtons />
          </div>
        </div>
        <TabsContent
          value={TabValue.translate}
          className="p-4 pt-0 pb-0 flex-1 overflow-hidden"
        >
          <Translate />
        </TabsContent>
        <TabsContent
          value={TabValue.mapping}
          className="p-4 pt-0 pb-0 flex-1 overflow-hidden"
        >
          <Mapping />
        </TabsContent>
        <TabsContent
          value={TabValue.migration}
          className="p-4 pt-0 pb-0 flex-1 overflow-hidden"
        >
          <Migration />
        </TabsContent>
      </Tabs>
      <Toaster />
    </div>
  );
}

export default App;
