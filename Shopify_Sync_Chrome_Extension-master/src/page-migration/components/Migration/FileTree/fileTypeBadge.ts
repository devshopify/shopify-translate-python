export const getFileSuffixLabel = (filePath: string) => {
  const fileName = filePath.split('/').pop() || filePath;
  const lastDotIndex = fileName.lastIndexOf('.');
  if (lastDotIndex <= 0 || lastDotIndex === fileName.length - 1) {
    return 'FILE';
  }
  return fileName.slice(lastDotIndex + 1).toUpperCase();
};

export const getFileSuffixBadgeClassName = (suffix: string) => {
  switch (suffix) {
    case 'LIQUID':
      return 'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-900/50 dark:bg-cyan-950/30 dark:text-cyan-300';
    case 'CSS':
      return 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-300';
    case 'JS':
      return 'border-yellow-300 bg-yellow-50 text-yellow-800 dark:border-yellow-800/50 dark:bg-yellow-950/30 dark:text-yellow-300';
    case 'JSON':
      return 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/50 dark:bg-violet-950/30 dark:text-violet-300';
    default:
      return 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-300';
  }
};
