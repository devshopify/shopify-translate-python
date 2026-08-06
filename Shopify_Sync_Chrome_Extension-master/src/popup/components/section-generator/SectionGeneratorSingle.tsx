import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '@/components/ui/item.tsx';

const SectionGeneratorSingle: React.FC<{
  name: string;
  children: React.ReactNode;
  buttons: React.ReactNode;
}> = (props) => {
  return (
    <Item variant="outline" className="items-center">
      <>
        <ItemContent>
          <ItemTitle className='mb-2'>{props.name}</ItemTitle>
          <ItemDescription className="flex gap-2">
            <div className="flex flex-col gap-1 flex-1 align-center">
              {props.children}
            </div>
          </ItemDescription>
        </ItemContent>
        <ItemActions>{props.buttons}</ItemActions>
      </>
    </Item>
  );
};

export default SectionGeneratorSingle;
