from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SourceItem(BaseModel):
    id: str
    source: str
    cellIndex: int = 0  # 该条 source 来自原始 Excel 的第几行（单元格）


class MappingRequest(BaseModel):
    language: str
    source: list[SourceItem]
    data: list[list[str]]


@app.post("/structure")
def structure(data: list[list[str]]):

    items = []

    # row_idx 即 Excel 行号，原始与小语种只要范围一致，行号严格对应
    for row_idx, row in enumerate(data):

        if not row:
            continue

        for cell in row:

            if cell is None:
                continue

            cell = str(cell).replace("\r\n", "\n")

            for line in cell.split("\n"):

                line = line.strip()

                if line:
                    items.append({
                        "source": line,
                        "cellIndex": row_idx,
                    })

    return {
        "items": items
    }


@app.post("/mapping")
def mapping(req: MappingRequest):

    # 小语种按 Excel 行号聚合：translation_cells[row_idx] = 该行所有单元格内的有效行
    translation_cells: dict[int, list[str]] = {}

    for row_idx, row in enumerate(req.data):

        lines: list[str] = []

        for cell in row:

            if cell is None:
                continue

            cell = str(cell).replace("\r\n", "\n").replace("\r", "\n")

            for line in cell.split("\n"):

                line = line.strip()

                if line:
                    lines.append(line)

        if lines:
            translation_cells[row_idx] = lines

    # 原始 source 按 cellIndex（行号）分组，保证单元格内一一对应，
    # 不会因为某个单元格行数不一致而串到下一个单元格
    source_cells: dict[int, list[SourceItem]] = {}

    for s in req.source:
        source_cells.setdefault(s.cellIndex, []).append(s)

    items = []
    overflow_items = []

    for ci in sorted(source_cells.keys()):

        sources = source_cells[ci]
        translations = translation_cells.get(ci, [])

        # 单元格内按 source 行数对齐：以原始为准，小语种不足的 translation 留空
        for i, s in enumerate(sources):
            translation = translations[i] if i < len(translations) else ""
            items.append({
                "id": s.id,
                "translation": translation
            })

        # 小语种多出的行 → 溢出，追加到映射表末尾（原始列留空）
        # id 用「单元格行号 + 溢出序号」保证稳定，多次映射不同语种能对齐到同一行
        if len(translations) > len(sources):
            for j in range(len(sources), len(translations)):
                overflow_items.append({
                    "id": f"__overflow__cell{ci}_{j - len(sources)}",
                    "translation": translations[j]
                })

    items.extend(overflow_items)

    return {
        "items": items
    }


if __name__ == "__main__":
    import sys
    try:
        import uvicorn
    except ImportError as e:
        print(f"[错误] 缺少依赖: {e}")
        print("请先执行: pip install fastapi uvicorn pydantic")
        input("\n按 Enter 键退出...")
        sys.exit(1)

    # 依次尝试端口 8000, 8001, 8002，防止端口占用闪退
    ports_to_try = [8000, 8001, 8002]
    last_error = None
    for port in ports_to_try:
        try:
            print(f"[启动] 尝试端口 {port}...")
            uvicorn.run(app, host="127.0.0.1", port=port)
            # 正常退出（用户 Ctrl+C 之类）
            break
        except OSError as e:
            # WinError 10048 = 端口已占用
            last_error = e
            print(f"[警告] 端口 {port} 已占用，尝试下一个...")
            continue
        except Exception as e:
            last_error = e
            break

    if last_error is not None:
        print(f"\n[错误] 启动失败: {last_error}")
        print(f"[错误] 类型: {type(last_error).__name__}")
        input("\n按 Enter 键退出...")
        sys.exit(1)
