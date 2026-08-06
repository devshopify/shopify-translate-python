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


class MappingRequest(BaseModel):
    language: str
    source: list[SourceItem]
    data: list[list[str]]


@app.post("/structure")
def structure(data: list[list[str]]):

    items = []

    for row in data:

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
                        "source": line
                    })

    return {
        "items": items
    }

@app.post("/mapping")
def mapping(req: MappingRequest):

    # 把 Excel 中所有单元格按换行拆开
    translations = []

    for row in req.data:

        for cell in row:

            if cell is None:
                continue

            cell = str(cell).replace("\r\n", "\n").replace("\r", "\n")

            for line in cell.split("\n"):

                line = line.strip()

                if line:
                    translations.append(line)

    # 按顺序与 source 一一对应
    items = []

    for i, source in enumerate(req.source):

        translation = ""

        if i < len(translations):
            translation = translations[i]

        items.append({
            "id": source.id,
            "translation": translation
        })

    return {
        "items": items
    }
