import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupTextarea,
} from '@/components/ui/input-group';
import { ButtonGroup } from '@/components/ui/button-group';
import { Button } from '@/components/ui/button.tsx';
import { Label } from '@/components/ui/label.tsx';
import SectionGeneratorSingle from '../SectionGeneratorSingle';
import { useStore } from '../../../store';
import { getSectionDataByName } from '../sectionGeneratorSlice';
import { deserialize, serialize } from '@/lib/utils';
import { Copy } from 'lucide-react';
import { copy } from '@/lib/utils';

type ValueKeys = 'originText' | 'productTitle';

type ValueObject = Record<ValueKeys, string>;

const sectionName = 'PackageList';

const PackageListKeys: Record<
  ValueKeys,
  {
    key: ValueKeys;
    label: string;
    Cmp: React.ComponentType<any>;
  }
> = {
  originText: {
    key: 'originText',
    label: '原始文案',
    Cmp: InputGroupTextarea,
  },
  productTitle: {
    key: 'productTitle',
    label: 'product_title',
    Cmp: InputGroupInput,
  },
};

const PackageListButtons: React.FC<{
  value: ValueObject;
}> = (props) => {
  return (
    <ButtonGroup orientation="vertical">
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          copy('success', getJSONTemplate(props.value));
        }}
      >
        <Copy />
        JSON
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          copy('success', getCSSTemplate(props.value));
        }}
      >
        <Copy />
        CSS
      </Button>
    </ButtonGroup>
  );
};

const PackageList: React.FC = () => {
  const { sectionGenerator, sectionGeneratorUpdate } = useStore();
  const section = getSectionDataByName(sectionGenerator.sections, sectionName);
  if (!section) {
    return;
  }
  const valueObject = deserialize<ValueObject>(section.data);
  const handleChange = (key: string, v: string) => {
    const newValue = Object.assign({}, valueObject, { [key]: v });
    sectionGeneratorUpdate(sectionName, serialize(newValue));
  };
  return (
    <SectionGeneratorSingle
      name={sectionName}
      buttons={<PackageListButtons value={valueObject} />}
    >
      {(Object.keys(PackageListKeys) as ValueKeys[]).map((k) => {
        const { label, key, Cmp } = PackageListKeys[k];
        return (
          <div key={key} className="flex gap-1 align-center">
            <InputGroup>
              <Cmp
                id={key}
                value={valueObject[key]}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                  handleChange(key, e.target.value);
                }}
                className="overflow-y-auto max-h-[50px]"
              />
              <InputGroupAddon>
                <Label className="w-30 justify-start" htmlFor={key}>
                  {label}:
                </Label>
              </InputGroupAddon>
            </InputGroup>
          </div>
        );
      })}
    </SectionGeneratorSingle>
  );
};

const getJSONTemplate = (valueObject: ValueObject): string => {
  const { originText, productTitle } = valueObject;

  const prefix = productTitle.toLocaleLowerCase().replaceAll(' ', '-');

  const productItems = originText
    .split('\n')
    .reduce<{ key: string; title: string }[]>((acc, cur, index) => {
      if (index % 2 === 0) {
        acc.push({
          key: `item${acc.length + 1}`,
          title: `<span>${cur}</span>`,
        });
      } else {
        acc[acc.length - 1].title += `<span>${cur}</span>`;
      }
      return acc;
    }, []);

  const getShopifyImage = (index: number) =>
    `shopify://shop_images/${prefix}-package-${index}.webp`;

  const blocks = productItems
    .map((item, index) => {
      return `${index !== 0 ? '      ' : ''}"${item.key}": {
        "type": "item",
        "settings": {
          "left_image": "${getShopifyImage(index + 1)}",
          "image": "${getShopifyImage(index + 1)}",
          "title": "${item.title}",
          "showblocktips": false,
          "tips": ""
        }
      }`;
    })
    .join(',\n');

  const blockOrder = productItems.map((item) => `"${item.key}"`).join(', ');

  return `"${productTitle.toLocaleLowerCase().replaceAll(' ', '_')}_package": {
    "type": "new-common-product-item",
    "blocks": {
      ${blocks}
    },
    "block_order": [${blockOrder}],
    "name": "New Common Product Item",
    "settings": {
      "section_css": "${prefix}-package",
      "section_banner_title": "",
      "section_title": "<h3>Package List</h3>",
      "product_title": "${productTitle}",
      "subtitle": "",
      "color_background": "#fff",
      "left_content": "",
      "left_image": "${getShopifyImage(0)}",
      "left_text": "",
      "showsectiontips": true,
      "tips": "",
      "total_tips": "",
      "isnoeffect": false,
      "left-middle-right": "3-3-3-3-3",
      "left-middle-right-mb": "4-4-4-4",
      "enable_custom_settings": false,
      "each_precent": "33.33%-33.33%-33.33%",
      "show_left_block_title": false,
      "additional_content": "",
      "learn_more_row": 4,
      "show_learn_more": true,
      "enable_font_settings": false,
      "pc_font_size": 14,
      "mb_font_size": 10,
      "text_font_color_pc": "#000000",
      "text_font_color_mb": "#000000"
    }
  },`;
};

const getCSSTemplate = (valueObject: ValueObject): string => {
  const { productTitle } = valueObject;

  const formatTitle = productTitle.toLocaleLowerCase().replaceAll(' ', '-');

  const prefix = formatTitle + '-package';

  return `/* #region package */
.${prefix} {
  padding-top: calc(120 * var(--${formatTitle}-px));
  padding-bottom: calc(60 * var(--${formatTitle}-px));
}

.${prefix} .common-header {
  margin-bottom: calc(59 * var(--${formatTitle}-px));
}

.${prefix} .common-header .title > * {
  color: #1a1a1a;
  font-weight: 700;
  font-size: calc(44 * var(--${formatTitle}-px));
  line-height: 120%;
}

.${prefix}.new-common-product-item .right-box .title {
  margin-top: calc(8 * var(--${formatTitle}-px));
}

.${prefix}.new-common-product-item .right-box .title span:first-child {
  margin-top: 0;
  color: #1a1a1a;
  font-weight: 500;
  font-size: calc(14 * var(--${formatTitle}-px));
  line-height: 130%;
}

.${prefix}.new-common-product-item .right-box .title span:last-child {
  margin-top: calc(4 * var(--${formatTitle}-px));
  color: rgba(26, 26, 26, 0.8);
  font-weight: 500;
  font-size: calc(14 * var(--${formatTitle}-px));
  line-height: 130%;
}

.${prefix}.common-item-container .left-box .image-box {
  margin-bottom: calc(16 * var(--${formatTitle}-px));
}

.${prefix}.new-common-product-item .left-box .title {
  color: #1a1a1a;
  font-weight: 600;
  font-size: calc(20 * var(--${formatTitle}-px));
  line-height: 110%;
}

.${prefix} .new-product-content-btn {
  color: #ae7d56;
  font-weight: 600;
  font-size: calc(14 * var(--${formatTitle}-px));
  line-height: 140%;
}

.${prefix} .new-product-content-btn svg {
  width: calc(20 * var(--${formatTitle}-px));
  height: calc(20 * var(--${formatTitle}-px));
  transform: rotate(180deg);
}

.${prefix} .new-product-content-btn.active svg {
  transform: rotate(0deg);
}

@media (max-width: 850px) {
  .${prefix} {
    padding-top: calc(60 * var(--${formatTitle}-px));
    padding-bottom: calc(20 * var(--${formatTitle}-px));
  }

  .${prefix} .common-wrapper {
    padding: 0;
  }

  .${prefix} .common-header .title > * {
    color: #313131;
    font-weight: 700;
    font-size: calc(32 * var(--${formatTitle}-px));
    line-height: normal;
  }

  .${prefix}.new-common-product-item .left-box .title {
    color: #1a1a1a;
    font-weight: 900;
    font-size: calc(16 * var(--${formatTitle}-px));
    line-height: 130%;
  }

  .${prefix}.new-common-product-item .right-box .title span:first-child {
    color: #1a1a1a;
    font-weight: 900;
    font-size: calc(14 * var(--${formatTitle}-px));
    line-height: 130%;
  }

  .${prefix}.new-common-product-item .right-box .title span:last-child {
    color: rgba(26, 26, 26, 0.8);
    font-weight: 900;
    font-size: calc(14 * var(--${formatTitle}-px));
    line-height: 130%;
  }

  .${prefix} .new-product-content-btn {
    padding: 0;
    padding-top: calc(20 * var(--${formatTitle}-px));
    color: #ae7d56;
    font-weight: 900;
    font-size: calc(14 * var(--${formatTitle}-px));
    line-height: 140%;
  }
}
/* #endregion */`;
};

export { PackageList };
