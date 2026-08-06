import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Languages } from 'lucide-react';
import { useStore } from '../../store';

const LanguageSelector = () => {
  const { languages, setSelectedLanguage } = useStore();
  if (!languages || languages.length === 0) {
    return null;
  }
  return (
    <Select
      value={(languages || []).find((l) => l.selected)?.name}
      onValueChange={(value) => setSelectedLanguage(value)}
    >
      <SelectTrigger className="font-medium text-(--foreground)">
        <Languages className='text-(--foreground)'/>
        当前语种:
        <SelectValue placeholder="选择当前语种" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {languages?.map((l) => (
            <SelectItem key={l.name} value={l.name}>
              {l.name}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

export default LanguageSelector;
