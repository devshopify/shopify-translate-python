import { PackageList } from './componsnts/PackageList';

const SectionGenerator: React.FC = () => {
  return (
    <div className="flex flex-col gap-4 relative p-4">
      <PackageList />
    </div>
  );
};

export default SectionGenerator;
