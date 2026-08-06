import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Search } from 'lucide-react';
import { ReactSortable } from 'react-sortablejs';
import { useStore } from '../../store/index.ts';
import StoreSingle from './StoreSingle.tsx';

const Stores: React.FC = () => {
  const {
    store,
    storeAdd,
    storeExitEdit,
    storeHandleSearchValueChange,
    storeHandleArchivedShow,
    storeSort,
  } = useStore();

  const filteredData = structuredClone(
    store.data.filter((item) => {
      if (!store.isArchivedShow && item.archive) {
        return false;
      }
      return true;
    })
  );

  return (
    <div className="flex flex-col gap-4 relative h-full">
      <div className='px-4'>
        <InputGroup>
          <InputGroupInput
            placeholder="Search..."
            value={store.searchValue}
            onChange={(e) => storeHandleSearchValueChange(e.target.value)}
          />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
      </div>
      <ReactSortable
        list={filteredData}
        setList={storeSort}
        handle=".sort-handle"
        className="flex flex-col gap-2 flex-1 overflow-auto px-4"
      >
        {filteredData.map((item) => {
          return <StoreSingle key={item.id} id={item.id} />;
        })}
      </ReactSortable>
      <div className=" flex justify-end gap-4 p-4 pt-0">
        {store.isEditing && (
          <Button variant="outline" onClick={storeExitEdit}>
            退出编辑
          </Button>
        )}
        <Button
          variant="outline"
          onClick={() => storeHandleArchivedShow(!store.isArchivedShow)}
        >
          {store.isArchivedShow ? '隐藏存档内容' : '展示存档内容'}
        </Button>
        <Button onClick={storeAdd}>新增</Button>
      </div>
    </div>
  );
};

export default Stores;
