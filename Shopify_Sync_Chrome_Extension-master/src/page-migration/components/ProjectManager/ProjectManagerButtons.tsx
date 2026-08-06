import { Button } from '@/components/ui/button';
import { FolderOpen } from 'lucide-react';
import ProjectManagerInput from './ProjectManagerInput';

const ProjectManagerButtons = () => {
  return (
    <ProjectManagerInput>
      <Button variant="outline">
        <FolderOpen />
        Shopify 项目
      </Button>
    </ProjectManagerInput>
  );
};

export default ProjectManagerButtons;
