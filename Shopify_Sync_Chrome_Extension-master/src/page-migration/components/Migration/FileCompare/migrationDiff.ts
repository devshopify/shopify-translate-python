export type MigrationDiffViewMode = 'changes' | 'full';

export type MigrationDiffLineType = 'context' | 'delete' | 'insert' | 'replace';

export interface MigrationDiffLine {
  type: MigrationDiffLineType;
  leftLineNumber?: number;
  rightLineNumber?: number;
  leftText?: string;
  rightText?: string;
}

export interface MigrationDiffHunk {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  lines: MigrationDiffLine[];
}

const splitLines = (text: string) =>
  text.length ? text.replace(/\r\n/g, '\n').split('\n') : [];

const normalizeLineForCompare = (line: string) =>
  line.trim().length ? line : '';

const areLinesEquivalent = (leftLine = '', rightLine = '') =>
  normalizeLineForCompare(leftLine) === normalizeLineForCompare(rightLine);

const getMatchingBlocks = (leftLines: string[], rightLines: string[]) => {
  const rightLineIndexes = new Map<string, number[]>();

  rightLines.forEach((line, index) => {
    const key = normalizeLineForCompare(line);
    const indexes = rightLineIndexes.get(key) || [];
    indexes.push(index);
    rightLineIndexes.set(key, indexes);
  });

  for (const [line, indexes] of rightLineIndexes) {
    if (indexes.length > 200) {
      rightLineIndexes.delete(line);
    }
  }

  const ranges: Array<[number, number, number, number]> = [
    [0, leftLines.length, 0, rightLines.length],
  ];
  const matches: Array<{ leftStart: number; rightStart: number; size: number }> = [];

  while (ranges.length) {
    const [leftStart, leftEnd, rightStart, rightEnd] = ranges.pop()!;
    let bestLeft = leftStart;
    let bestRight = rightStart;
    let bestSize = 0;
    let previousLengths = new Map<number, number>();

    for (let leftIndex = leftStart; leftIndex < leftEnd; leftIndex += 1) {
      const nextLengths = new Map<number, number>();
      const indexes =
        rightLineIndexes.get(normalizeLineForCompare(leftLines[leftIndex])) || [];

      for (const rightIndex of indexes) {
        if (rightIndex < rightStart || rightIndex >= rightEnd) continue;

        const size = (previousLengths.get(rightIndex - 1) || 0) + 1;
        nextLengths.set(rightIndex, size);

        if (size > bestSize) {
          bestLeft = leftIndex - size + 1;
          bestRight = rightIndex - size + 1;
          bestSize = size;
        }
      }

      previousLengths = nextLengths;
    }

    if (!bestSize) continue;

    matches.push({ leftStart: bestLeft, rightStart: bestRight, size: bestSize });

    if (leftStart < bestLeft && rightStart < bestRight) {
      ranges.push([leftStart, bestLeft, rightStart, bestRight]);
    }
    if (bestLeft + bestSize < leftEnd && bestRight + bestSize < rightEnd) {
      ranges.push([
        bestLeft + bestSize,
        leftEnd,
        bestRight + bestSize,
        rightEnd,
      ]);
    }
  }

  return matches
    .sort((a, b) => a.leftStart - b.leftStart || a.rightStart - b.rightStart)
    .concat({
      leftStart: leftLines.length,
      rightStart: rightLines.length,
      size: 0,
    });
};

const buildRows = (leftText: string, rightText: string): MigrationDiffLine[] => {
  const leftLines = splitLines(leftText);
  const rightLines = splitLines(rightText);
  const matchingBlocks = getMatchingBlocks(leftLines, rightLines);
  const rows: MigrationDiffLine[] = [];
  let leftCursor = 0;
  let rightCursor = 0;

  for (const block of matchingBlocks) {
    const leftChangedCount = block.leftStart - leftCursor;
    const rightChangedCount = block.rightStart - rightCursor;
    const pairedCount = Math.min(leftChangedCount, rightChangedCount);

    for (let index = 0; index < pairedCount; index += 1) {
      const leftText = leftLines[leftCursor + index];
      const rightText = rightLines[rightCursor + index];
      rows.push({
        type: areLinesEquivalent(leftText, rightText) ? 'context' : 'replace',
        leftLineNumber: leftCursor + index + 1,
        rightLineNumber: rightCursor + index + 1,
        leftText,
        rightText,
      });
    }

    for (let index = pairedCount; index < leftChangedCount; index += 1) {
      rows.push({
        type: 'delete',
        leftLineNumber: leftCursor + index + 1,
        leftText: leftLines[leftCursor + index],
      });
    }

    for (let index = pairedCount; index < rightChangedCount; index += 1) {
      rows.push({
        type: 'insert',
        rightLineNumber: rightCursor + index + 1,
        rightText: rightLines[rightCursor + index],
      });
    }

    for (let index = 0; index < block.size; index += 1) {
      rows.push({
        type: 'context',
        leftLineNumber: block.leftStart + index + 1,
        rightLineNumber: block.rightStart + index + 1,
        leftText: leftLines[block.leftStart + index],
        rightText: rightLines[block.rightStart + index],
      });
    }

    leftCursor = block.leftStart + block.size;
    rightCursor = block.rightStart + block.size;
  }

  return rows;
};

const getHunkStart = (
  rows: MigrationDiffLine[],
  key: 'leftLineNumber' | 'rightLineNumber'
) => rows.find((line) => line[key] !== undefined)?.[key] || 0;

const toHunk = (lines: MigrationDiffLine[]): MigrationDiffHunk => ({
  oldStart: getHunkStart(lines, 'leftLineNumber'),
  oldLines: lines.filter((line) => line.leftLineNumber !== undefined).length,
  newStart: getHunkStart(lines, 'rightLineNumber'),
  newLines: lines.filter((line) => line.rightLineNumber !== undefined).length,
  lines,
});

export const buildMigrationDiffHunks = (
  leftText: string,
  rightText: string,
  mode: MigrationDiffViewMode,
  contextLines = 3
): MigrationDiffHunk[] => {
  const rows = buildRows(leftText, rightText);

  if (mode === 'full') {
    return rows.length ? [toHunk(rows)] : [];
  }

  const changedIndexes = rows
    .map((line, index) => (line.type === 'context' ? -1 : index))
    .filter((index) => index >= 0);

  if (!changedIndexes.length) {
    return [];
  }

  const ranges: Array<[number, number]> = [];
  for (const index of changedIndexes) {
    const start = Math.max(0, index - contextLines);
    const end = Math.min(rows.length - 1, index + contextLines);
    const previous = ranges[ranges.length - 1];

    if (previous && start <= previous[1] + 1) {
      previous[1] = Math.max(previous[1], end);
    } else {
      ranges.push([start, end]);
    }
  }

  return ranges.map(([start, end]) => toHunk(rows.slice(start, end + 1)));
};
