import FileTree from './FileTree/FileTree';
import MigrationFileCompareList from './FileCompare/MigrationFileCompareList';

const Migration = () => {
  return (
    <div className="flex h-full gap-2 overflow-hidden">
      <MigrationFileCompareList />
      <FileTree />
    </div>
  );
};

export default Migration;
