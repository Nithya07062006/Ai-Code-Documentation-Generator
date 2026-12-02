/**
 * Helper utility functions for CodeDocs AI
 */

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function getLanguageBadgeColor(language: string): string {
  switch (language.toLowerCase()) {
    case 'typescript':
    case 'ts':
      return 'blue';
    case 'python':
    case 'py':
      return 'violet';
    case 'java':
      return 'amber';
    case 'c++':
    case 'cpp':
      return 'emerald';
    default:
      return 'slate';
  }
}

