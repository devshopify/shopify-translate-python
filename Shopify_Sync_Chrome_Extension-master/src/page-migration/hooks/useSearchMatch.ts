const normalize = (str: string): string => {
  if (!str) return '';
  // 去掉 HTML 标签
  let cleaned = str.replace(/<[^>]+>/g, '');
  // 去掉所有空白字符（含 \n、\r、\t）
  cleaned = cleaned.replace(/\s+/g, '');
  // 去掉所有标点符号，只保留字母和数字
  cleaned = cleaned.replace(/[^\p{L}\p{N}]/gu, '');
  return cleaned.toLowerCase();
};

const searchMatch = (searchValue: string, value: string[]): boolean => {
  if (!searchValue) {
    return true;
  }

  const nSearch = normalize(searchValue);

  for (const v of value) {
    const nVal = normalize(v);
    if (nVal.includes(nSearch)) {
      return true;
    }
  }

  return false;
};

export default searchMatch;
