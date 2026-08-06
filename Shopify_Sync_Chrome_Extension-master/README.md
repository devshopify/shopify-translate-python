# Shopify Sync Chrome Extension

一个基于 `React + TypeScript + Vite` 的 Chrome 插件项目

## 技术栈

- React 19
- TypeScript 5
- Vite 7（多入口构建）
- Zustand + Immer
- Tailwind CSS 4
- Shadcn UI

## 本地开发

1. 安装依赖

```bash
pnpm install
```

2. 启动开发服务

```bash
pnpm dev
```

3. 构建产物（用于 Chrome 加载）

```bash
pnpm build
```

构建后会生成 `dist/` 目录。

## 在 Chrome 中加载扩展

1. 打开 `chrome://extensions`
2. 开启右上角“开发者模式”
3. 点击“加载未打包的扩展程序”
4. 选择项目下的 `dist/` 目录

## 常用脚本

- `pnpm dev`：开发模式
- `pnpm build`：TypeScript 检查 + 生产构建
- `pnpm build-watch`：监听构建

## 目录结构

```text
.
├── manifest.json
├── src
│   ├── popup
│   ├── page-migration
│   ├── workflow
│   ├── components
│   │   └── ui
│   └── lib
├── dist
└── vite.config.ts
```

## 架构说明

- 使用 Vite 多入口构建，入口定义在 `vite.config.ts`：
  - `src/popup/index.html`
  - `src/page-migration/index.html`
- `manifest.json` 会在构建时复制到 `dist/`
- 图标资源 `src/icons/**` 会在构建时复制到 `dist/icons/`

## 状态持久化

项目使用 Zustand `persist` 将部分状态保存到 `localStorage`，关键存储键：

- `Sainstore`
- `PageMigration`

变更 Store 结构时请注意兼容历史数据，避免直接破坏旧字段。

## Git Hooks

项目启用了 Husky，当前 `pre-commit` 会执行以下步骤：

```bash
pnpm run build
git add dist
```

## 使用说明

### 1. 商店

用于快速复制预览链接和 Shopify 配置信息。

> 注意：`Preview Key` 需要粘贴【**草稿状态**】商品或页面的预览链接，用于区分页面类型并构建正确的 URL。例如：
>
> https://3xa3ntdk2qacoe2l-55313203405.shopifypreview.com/products_preview?preview_key=f06ec8ebb29fbfcb5ebcbe7242196733
>
> https://3xa3ntdk2qacoe2l-55313203405.shopifypreview.com/pages?preview_key=3f2b6f518deb4c8404518f7b488f482d

![image-20260401173700823](https://pic.galena-mia.com/i/2026/04/01/69cce73ee3297.png)

![image-20260401173730933](https://pic.galena-mia.com/i/2026/04/01/69cce75c90ff5.png)

### 2. HTML 格式化

用于快速转义 HTML，生成 JSON 支持的 `value` 值。

![image-20260401173816683](https://pic.galena-mia.com/i/2026/04/01/69cce78a666de.png)

### 3. 页面迁移

页面迁移用于在不同语种的 Shopify 主题项目之间迁移 template JSON、section、snippet、JS、CSS 等文件，并辅助完成 JSON 文案翻译。

页面迁移分为三个页签：

- 【迁移】：选择源项目和一个或多个待迁移项目，对比并迁移选中文件。
- 【翻译】：读取 template JSON，定位需要翻译的字段，并生成翻译后的 JSON。
- 【映射】：维护原始文案和多语种翻译文案的映射关系。

#### 3.1 配置 Shopify 项目

1. 点击右上角【Shopify 项目】按钮，打开项目管理弹窗。
2. 在项目列表中点击【+】添加项目，填写项目名称。
3. 点击项目行中的【选择】按钮，选择本地 Shopify 主题目录。
4. 目录验证通过后，项目会显示【已验证】状态。

   验证要求目录中包含 Shopify 主题核心文件夹，例如：

   - `assets`
   - `sections`
   - `snippets`
   - `templates`

5. 在【迁移设置】中选择：

   - 【源项目】：提供待复制文件的项目。
   - 【待迁移项目】：接收文件写入的项目，支持多选。
   - 【Template JSON】：从源项目 `templates/*.json` 中选择要迁移的模板文件。

![image-20260513183540661](https://pic.galena-mia.com/i/2026/05/13/6a04540a8d6d4.png)

> 项目目录通过浏览器目录授权读取。刷新页面后，如果浏览器权限失效，需要重新选择并验证项目目录。

#### 3.2 读取或覆盖当前 JSON

在【Shopify 项目】弹窗中选择源项目和 Template JSON 后，可以点击【覆盖当前翻译 JSON】。

该操作会读取源项目中当前选中的 template JSON，并写入【翻译】页签的原始 JSON，用于后续文案定位、映射和翻译。

也可以点击【输入原始 JSON】，手动粘贴需要翻译的 template JSON，并点击【保存】。

![image-20260401174023329](https://pic.galena-mia.com/i/2026/04/01/69cce80b5ee6c.png)

#### 3.3 翻译 template JSON

1. 在【翻译】页签中检查 JSON 字段。
2. 可以使用过滤规则隐藏不需要翻译的字段。
3. 与原始文案不同的路径输入框会被黄色标记。
4. 可点击【Checked 图标】表示已核对正确，并用绿色标记。
5. 如需修改 HTML 结构，可点击【Edit 图标】整体编辑，编辑完成后再次点击确认修改。

过滤规则说明：

1. 过滤规则每行一个。
2. 直接输入字符时，配置项 `id` 中包含该字符的路径会被过滤。例如输入 `css`，配置项 `id` 为 `page_css`、`custom_css`、`sectioncss` 等包含 `css` 的路径会被过滤。
3. 输入被中括号 `[]` 包裹的字符时，配置项 `id` 严格等于该字符的路径会被过滤。例如输入 `[image]`，配置项 `id` 为 `image` 的路径会被过滤。
4. 输入 `[sectionType:common-settings][pc_common_subtitle]`，会过滤所有 `section` 类型为 `common-settings` 且 `section` 配置项 `id` 为 `pc_common_subtitle` 的路径。
5. 输入 `[sectionType:new-common-product-item][blockType:item][left_image]`，会过滤所有 `section` 类型为 `new-common-product-item` 且 `block` 类型为 `item` 且 `block` 配置项 `id` 为 `left_image` 的路径。
6. 过滤规则会持久存储，不会因 JSON 变动而改变。

![image-20260401174228734](https://pic.galena-mia.com/i/2026/04/01/69cce88b00269.png)

可点击路径左侧的【Copy 图标】，快速复制该路径的过滤关键字。

![image-20260401180131373](https://pic.galena-mia.com/i/2026/04/01/69ccecfc27161.png)

可点击路径右侧的【Hide 图标】隐藏该路径，但重新输入 template JSON 后，该路径将不再隐藏。

可点击右上角的【Show 图标】，展示所有路径。

![image-20260401180047907](https://pic.galena-mia.com/i/2026/04/01/69ccecd12b039.png)

与原始文案不同的路径输入框会被黄色标记。可点击【Checked 图标】表示已核对正确，并用绿色标记。如需修改 HTML 结构，可点击【Edit 图标】整体编辑，编辑完成后再次点击确认修改。

![image-20260401180528404](https://pic.galena-mia.com/i/2026/04/01/69ccedead314a.png)

提供的文案对照 Excel 如果存在多个翻译文案共用同一个单元格，且没有编辑权限不方便修改，可直接复制单元格并在右侧【粘贴板】工具中进行分割。

![image-20260401181147163](https://pic.galena-mia.com/i/2026/04/01/69ccef676fe90.png)

翻译完成后，点击右上角【复制】按钮即可复制翻译好的 JSON。

![image-20260401181420564](https://pic.galena-mia.com/i/2026/04/01/69ccefffc2175.png)

#### 3.4 配置 LLM 并解析 Excel

如果有 LLM 的 API Key，可以点击右上角【连接 LLM】按钮配置请求参数。

![image-20260402115645183](https://pic.galena-mia.com/i/2026/04/02/69cde90326e61.png)

| 参数          | 描述                                                                                   |
| ------------- | -------------------------------------------------------------------------------------- |
| Response Path | 请求返回 JSON 的获取路径                                                               |
| Headers       | 需要能被 `JSON.parse` 解析                                                             |
| Body          | 需要能被 `JSON.parse` 解析。工具会多次请求 LLM，包含不同 Prompt，可使用 `{{prompt}}` 占位 |

点击【尝试连接】按钮，如果连接成功会提示【LLM 已连接】。连接失败可在控制台查看错误信息并修改配置参数。

![image-20260402140129404](https://pic.galena-mia.com/i/2026/04/02/69ce063a77ae0.png)

LLM 连接成功后，可以上传翻译对照 Excel：

1. 首次上传原始文案，填写 Excel 页签序号（从 0 开始）和对应文案的单元格范围，例如 `D3:D71`。
2. 继续解析其他语种，填写语种名称和文案单元格范围。
3. 可添加多个语种，并在右上角【当前语种】按钮处切换显示。
4. 回到【翻译】页签，可以全部或逐条翻译。
5. 翻译后 LLM 会返回翻译置信度，同时提供快速定位按钮方便核对。

![image-20260402121521766](https://pic.galena-mia.com/i/2026/04/02/69cded61d71d1.png)

![image-20260402121844671](https://pic.galena-mia.com/i/2026/04/02/69cdee29740e1.png)

接下来可继续解析其他语种，填写语种名称（例如荷兰语）和文案单元格范围，点击【解析】按钮并等待解析完成。

![image-20260402122109253](https://pic.galena-mia.com/i/2026/04/02/69cdeebab88cd.png)

![image-20260402122238864](https://pic.galena-mia.com/i/2026/04/02/69cdef159def2.png)

可添加多个语种，并在右上角【当前语种】按钮处切换显示。

![image-20260402122541198](https://pic.galena-mia.com/i/2026/04/02/69cdefca81c33.png)

回到【翻译】页签，可以全部或逐条翻译。翻译后 LLM 会返回翻译置信度，同时提供快速定位按钮方便核对。

![image-20260402122929874](https://pic.galena-mia.com/i/2026/04/02/69cdf0b0857cd.png)

目前四次调用 LLM 的 Prompt 均可依照自己的 LLM 模型进行调整。部分项目内部约定的输入输出类型格式在右上角图标处列出，并在 Prompt 中使用 `{{参数名}}` 进行占位。

![image-20260402123316095](https://pic.galena-mia.com/i/2026/04/02/69cdf18fe1997.png)

#### 3.5 配置路径关联规则

在【迁移】页签中，可以点击【关联路径】按钮配置路径关联规则。

路径关联规则用于从 template JSON 中读取特定字段值，并映射为项目中的文件路径。例如：

```text
assets/[sectionType:common-settings][page_css].css
assets/[sectionType:assets-import][blockType:css][css]
assets/[sectionType:assets-import][blockType:js][js]
```

规则说明：

- `assets/` 表示最终在源项目 `assets` 文件夹中查找文件。
- `[sectionType:common-settings]` 表示只匹配 `type` 为 `common-settings` 的 section。
- `[blockType:css]` 表示只匹配指定类型的 block。
- 最后的 `[page_css]`、`[css]`、`[js]` 表示读取对应 settings key 的值。
- 规则末尾可以添加后缀，例如 `.css`。如果字段值本身已经包含完整后缀，可以不添加。

![image-20260513183438439](https://pic.galena-mia.com/i/2026/05/13/6a0453c87adca.png)

#### 3.6 选择迁移文件

进入【迁移】页签后，右侧文件树分为三部分：

1. 【JSON 引用文件】

   根据当前选择的 template JSON 解析关联文件：

   - 当前 template JSON 文件本身。
   - template JSON 中 `sections.*.type` 对应的 `sections/*.liquid`。
   - section/snippet 中通过 `render`、`include` 引用的 `snippets/*.liquid`。
   - section/snippet 中通过 `asset_url` 引用的 `assets/*.css`、`assets/*.js`。

   可以在【文件夹】和【引用关系】两种展示方式之间切换。

2. 【路径关联文件】

   根据路径关联规则，从 template JSON 中读取字段值，并在源项目中查找对应文件。

3. 【源项目全部文件】

   展示源项目中的全部文件，用于手动补充选择。

文件树顶部提供统一搜索框，可在三部分中筛选文件路径。勾选文件后，该文件会出现在左侧对比区域。

默认选中规则：

- 切换 Template JSON 时，会清空之前的已选文件。
- 默认选中当前 template JSON 文件本身。
- 默认选中路径关联规则匹配到的文件。
- JSON 引用文件中的 section、snippet、JS、CSS 不会默认选中，需要按需手动勾选。

![image-20260513183644817](https://pic.galena-mia.com/i/2026/05/13/6a045449384ea.png)

#### 3.7 查看文件差异

左侧主区域会展示所有已选文件的对比结果：

- 左侧为待迁移项目文件。
- 右侧为源项目文件。
- 如果待迁移项目中不存在该文件，会标记为【新增文件】。
- 如果两边内容一致，会标记为【无差异】并默认折叠。
- 如果两边内容不同，会标记为【有差异】并默认展开。

如果选择了多个待迁移项目，左侧会分别列出每个待迁移项目与源项目的文件对比；执行迁移时会写入所有已选择的待迁移项目。

每个文件对比组件都支持：

- 点击头部展开或收起。
- 只查看变更块或查看完整文件。
- 勾选或取消勾选当前文件。

![image-20260513183712612](https://pic.galena-mia.com/i/2026/05/13/6a0454656abba.png)

#### 3.8 执行迁移

确认选中文件后，点击右上角【迁移】按钮。

迁移规则：

- 只迁移当前已勾选的文件。

- 会写入所有已选择的待迁移项目。

- 如果待迁移项目中不存在该文件，会自动创建文件。

- 如果待迁移项目中已存在该文件，会**直接覆盖**。

  ![image-20260513183926068](https://pic.galena-mia.com/i/2026/05/13/6a0454eab8955.png)

  迁移按钮右侧的 JSON 开关用于控制 template JSON 的写入内容：

- 未启用时，迁移 template JSON 会复制源项目中的 JSON 文件。

- 启用时，迁移当前选中的 template JSON 会写入【翻译】页签中已经生成的 `translatedJSON`。

- 该开关只应用已有翻译结果，不会触发新的翻译流程。

- 只有选择单个待迁移项目时可以启用该开关；选择多个待迁移项目时，开关会自动关闭并禁用，template JSON 会复制源项目文件。

- 开关状态会持久保存。

![image-20260513183828189](https://pic.galena-mia.com/i/2026/05/13/6a0454a5c083f.png)
