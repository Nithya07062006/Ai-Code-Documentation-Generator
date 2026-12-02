export type ThemeMode = 'light' | 'dark';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatarUrl?: string;
  createdAt: string;
  status: 'active' | 'suspended' | 'pending';
}

export interface DocumentationItem {
  id: string;
  title: string;
  language: string;
  type: 'Full API' | 'Docstring' | 'Explanation' | 'Architecture' | 'Refactor Guide';
  createdAt: string;
  updatedAt: string;
  snippetPreview: string;
  status: 'completed' | 'generating' | 'failed';
  tokensUsed: number;
  isSaved?: boolean;
}

export interface ActivityLog {
  id: string;
  action: string;
  target: string;
  user: string;
  timestamp: string;
  type: 'doc_gen' | 'auth' | 'group' | 'export' | 'admin';
}

export interface StatMetric {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  iconName: string;
  description?: string;
}

export interface LanguageStat {
  name: string;
  percentage: number;
  docCount: number;
  color: string;
}

export interface GroupItem {
  id: string;
  name: string;
  description: string;
  membersCount: number;
  category: string;
  isJoined?: boolean;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  badge?: string;
}

export interface SupportedLanguage {
  name: string;
  extension: string;
  tagline: string;
  badgeColor: string;
  syntaxExample: string;
}

