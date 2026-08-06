import { Button } from '@/components/ui/button';
import FontSizeCalcSingle from './FontSizeCalcSingle.tsx';
import { useStore } from '../../store/index.ts';

const FontSizeCalc: React.FC = () => {
  const { fontSizeCalc, fontSizeCalcExitEdit, fontSizeCalcAdd } = useStore();

  return (
    <div className="flex flex-col gap-2">
      {fontSizeCalc.data.map((item) => {
        return <FontSizeCalcSingle key={item.id} id={item.id} />;
      })}
      <div className="flex justify-end gap-4">
        {fontSizeCalc.isEditing && (
          <Button variant="outline" onClick={fontSizeCalcExitEdit}>
            退出编辑
          </Button>
        )}
        <Button onClick={fontSizeCalcAdd}>新增</Button>
      </div>
    </div>
  );
};

export default FontSizeCalc;
