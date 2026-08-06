import * as XLSX from 'xlsx';

const decodeCell = (addr: string) => {
  const m = addr.match(/^([A-Z]+)(\d+)$/);
  if (!m) throw new Error(`Invalid cell address: ${addr}`);
  const [, col, row] = m;
  return {
    c: XLSX.utils.decode_col(col),
    r: Number(row) - 1, // 0-based
  };
};

const parseFieldRange = (range: string) => {
  // 兼容中文全角冒号 "：" 和首尾空格
  const [start, end] = range.replace(/：/g, ':').trim().split(':');
  if (!start || !end) throw new Error(`Invalid fieldRange: ${range}`);
  return {
    start: decodeCell(start.trim()),
    end: decodeCell(end.trim()),
  };
};

export const useParseExcel = async (
  excel: File,
  sheet: number,
  fieldRange: string
): Promise<string[][]> => {
  const buffer = await excel.arrayBuffer();

  const workbook = XLSX.read(buffer, {
    type: 'array',
    raw: false,
  });

  const sheetName = workbook.SheetNames[sheet];
  if (!sheetName) throw new Error(`Sheet ${sheet} not found`);

  const worksheet = workbook.Sheets[sheetName];

  const { start, end } = parseFieldRange(fieldRange);

  const result: string[][] = [];

  for (let r = start.r; r <= end.r; r++) {
    const row: string[] = [];
    for (let c = start.c; c <= end.c; c++) {
      const cellRef = XLSX.utils.encode_cell({ r, c });
      const cell = worksheet[cellRef];
      if (cell?.v != null) {
        row.push(String(cell.v));
      }
    }
    result.push(row);
  }

  return result;
};
