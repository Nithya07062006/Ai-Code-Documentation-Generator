/**
 * API client for the Express backend.
 */
export const API_BASE_URL = `${(import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '')}/api`;

const authorizationHeader = (token: string): string => `Bearer ${token}`;

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
    status: string;
  };
  admin?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export interface GenerateDocParams {
  sourceCode: string;
  language: string;
  docType: 'Full API' | 'Docstring' | 'Explanation' | 'Architecture' | 'Refactor Guide';
  title?: string;
}

export interface GenerateDocResponse {
  success: boolean;
  message?: string;
  data?: {
    id: string;
    title: string;
    language: string;
    docType: GenerateDocParams['docType'];
    content: string;
    tokensUsed: number;
    model: string;
    createdAt: string;
  };
}

export interface SavedDocument {
  id: string;
  title: string;
  language: string;
  docType: GenerateDocParams['docType'];
  content: string;
  snippetPreview: string;
  tokensUsed: number;
  isSaved: boolean;
  status: 'completed' | 'generating' | 'failed';
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  status: 'active' | 'suspended' | 'pending';
  createdAt: string;
  documentsGenerated: number;
  tokensUsed: number;
}

export interface AdminDocumentRecord {
  id: string;
  title: string;
  language: string;
  docType: GenerateDocParams['docType'];
  snippetPreview: string;
  tokensUsed: number;
  isSaved: boolean;
  status: SavedDocument['status'];
  createdAt: string;
  owner: { id: string; name: string; email: string } | null;
}

export interface AdminDocumentDetail extends AdminDocumentRecord {
  sourceCode: string;
  generatedContent: string;
}

export interface AdminGroupRecord {
  id: string;
  name: string;
  description: string;
  category: string;
  slug: string;
  memberCount: number;
  messageCount: number;
  createdAt: string;
  creator: { id: string; name: string; email: string } | null;
  latestMessage: { text: string; createdAt: string } | null;
}

export interface AdminAnalytics {
  days: number;
  stats: {
    totalUsers: number;
    activeUsers: number;
    newUsers: number;
    totalDocs: number;
    periodDocs: number;
    totalGroups: number;
    totalMessages: number;
    totalTokens: number;
    periodTokens: number;
    averageDocsPerUser: number;
  };
  activityTrends: Array<{
    date: string;
    label: string;
    documents: number;
    users: number;
  }>;
  languageStats: Array<{ name: string; docCount: number; percentage: number }>;
  docTypeStats: Array<{ name: string; count: number }>;
  topUsers: Array<{ name: string; email: string; documents: number; tokens: number }>;
}

export interface AdminActivityLog {
  id: string;
  actorName: string;
  actorEmail: string;
  actorRole: 'user' | 'admin' | 'system';
  action: string;
  category: 'auth' | 'documents' | 'users' | 'groups' | 'chat' | 'system';
  targetType: string;
  targetId: string;
  targetName: string;
  details: string;
  ipAddress: string;
  createdAt: string;
}

export interface AdminActivityLogPage {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  lastDayCount: number;
  logs: AdminActivityLog[];
}

export interface UserDashboardSummary {
  stats: {
    totalDocs: number;
    generatedThisWeek: number;
    savedDocs: number;
    totalTokensUsed: number;
    groupsJoined: number;
  };
  languageStats: Array<{
    name: string;
    docCount: number;
    percentage: number;
    color: string;
  }>;
  generationTrends: Array<{
    day: string;
    documents: number;
  }>;
  recentDocs: Array<Pick<
    SavedDocument,
    'id' | 'title' | 'language' | 'docType' | 'snippetPreview' | 'tokensUsed' | 'isSaved' | 'status' | 'createdAt'
  >>;
}

export interface ChatGroup {
  id: string;
  name: string;
  description: string;
  category: string;
  memberCount: number;
  isMember: boolean;
}

export interface ChatMessageRecord {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  text: string;
  createdAt: string;
}

export interface UserNotification {
  id: string;
  title: string;
  description: string;
  type: 'documentation' | 'chat' | 'system';
  readAt: string | null;
  createdAt: string;
}

export interface NotificationSummary {
  unreadCount: number;
  data: UserNotification[];
}

export const getStoredAuthToken = (): string | null =>
  localStorage.getItem('codedocs_token') || sessionStorage.getItem('codedocs_token');

export const getStoredUser = (): AuthResponse['user'] | null => {
  try {
    const stored = localStorage.getItem('codedocs_user') || sessionStorage.getItem('codedocs_user');
    return stored ? JSON.parse(stored) as AuthResponse['user'] : null;
  } catch {
    return null;
  }
};

export const getStoredAdmin = (): AuthResponse['admin'] | null => {
  try {
    const stored = sessionStorage.getItem('codedocs_admin');
    return stored ? JSON.parse(stored) as AuthResponse['admin'] : null;
  } catch {
    return null;
  }
};

async function readJson<T>(response: Response): Promise<T> {
  const result = await response.json() as T & { success?: boolean; message?: string };
  if (!response.ok || result.success === false) {
    throw new Error(result.message || `Request failed (${response.status}).`);
  }
  return result;
}

async function readAuthResponse(response: Response): Promise<AuthResponse> {
  const result = await readJson<AuthResponse>(response);
  if (!result.success) {
    throw new Error(result.message || `Authentication failed (${response.status}).`);
  }
  return result;
}

async function fetchWithNetworkMessage(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Could not reach the server. Start the backend and try again.');
    }
    throw error;
  }
}

export const authService = {
  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
    });
    return readAuthResponse(response);
  },

  async login(email: string, password: string, rememberMe = true): Promise<AuthResponse> {
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const result = await readAuthResponse(response);
    if (!result.token || !result.user) {
      throw new Error('The server did not return a valid sign-in session.');
    }
    if (result.user.role !== 'user') {
      throw new Error('Invalid email or password.');
    }
    if (rememberMe) {
      localStorage.setItem('codedocs_token', result.token);
      localStorage.setItem('codedocs_user', JSON.stringify(result.user));
      sessionStorage.removeItem('codedocs_token');
      sessionStorage.removeItem('codedocs_user');
    } else {
      sessionStorage.setItem('codedocs_token', result.token);
      sessionStorage.setItem('codedocs_user', JSON.stringify(result.user));
      localStorage.removeItem('codedocs_token');
      localStorage.removeItem('codedocs_user');
    }
    return result;
  },

  async adminLogin(email: string, password: string): Promise<AuthResponse> {
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/auth/admin-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const result = await readAuthResponse(response);
    if (!result.token || !result.admin) {
      throw new Error('The server did not return a valid administrator session.');
    }
    sessionStorage.setItem('codedocs_admin_token', result.token);
    sessionStorage.setItem('codedocs_admin', JSON.stringify(result.admin));
    return result;
  },

  logout() {
    localStorage.removeItem('codedocs_token');
    localStorage.removeItem('codedocs_user');
    sessionStorage.removeItem('codedocs_token');
    sessionStorage.removeItem('codedocs_user');
    sessionStorage.removeItem('codedocs_admin_token');
    sessionStorage.removeItem('codedocs_admin');
  },
};

export const docService = {
  async getDashboardSummary(): Promise<UserDashboardSummary> {
    const token = getStoredAuthToken() || '';
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/docs/dashboard-summary`, {
      headers: { Authorization: authorizationHeader(token) },
    });
    return readJson<UserDashboardSummary>(response);
  },

  async generate(params: GenerateDocParams): Promise<GenerateDocResponse> {
    const token = getStoredAuthToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = authorizationHeader(token);
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/docs/generate`, {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
    });
    return readJson<GenerateDocResponse>(response);
  },

  async getHistory(): Promise<SavedDocument[]> {
    const token = getStoredAuthToken() || '';
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/docs/history`, {
      headers: { Authorization: authorizationHeader(token) },
    });
    const result = await readJson<{ data: SavedDocument[] }>(response);
    return result.data;
  },

  async toggleSave(id: string): Promise<{ isSaved: boolean }> {
    const token = getStoredAuthToken() || '';
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/docs/${encodeURIComponent(id)}/save`, {
      method: 'PUT',
      headers: { Authorization: authorizationHeader(token) },
    });
    return readJson<{ isSaved: boolean }>(response);
  },

  async delete(id: string): Promise<void> {
    const token = getStoredAuthToken() || '';
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/docs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: authorizationHeader(token) },
    });
    await readJson<{ success: boolean }>(response);
  },

  async checkOllama(): Promise<{ isOnline: boolean; models: string[]; host: string }> {
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/docs/ollama-status`);
    const result = await readJson<{ isOnline: boolean; models: string[]; host: string }>(response);
    return result;
  },
};

export const chatService = {
  async getGroups(): Promise<ChatGroup[]> {
    const token = getStoredAuthToken() || '';
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/chat/groups`, {
      headers: { Authorization: authorizationHeader(token) },
    });
    const result = await readJson<{ data: ChatGroup[] }>(response);
    return result.data;
  },

  async createGroup(name: string, description = ''): Promise<ChatGroup> {
    const token = getStoredAuthToken() || '';
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/chat/groups`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authorizationHeader(token),
      },
      body: JSON.stringify({ name, description }),
    });
    const result = await readJson<{ data: ChatGroup }>(response);
    return result.data;
  },

  async joinGroup(groupId: string): Promise<ChatGroup> {
    const token = getStoredAuthToken() || '';
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/chat/groups/${encodeURIComponent(groupId)}/join`, {
      method: 'POST',
      headers: { Authorization: authorizationHeader(token) },
    });
    const result = await readJson<{ data: ChatGroup }>(response);
    return result.data;
  },

  async getMessages(groupId: string): Promise<ChatMessageRecord[]> {
    const token = getStoredAuthToken() || '';
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/chat/${encodeURIComponent(groupId)}`, {
      headers: { Authorization: authorizationHeader(token) },
    });
    const result = await readJson<{ data: ChatMessageRecord[] }>(response);
    return result.data;
  },

  async sendMessage(groupId: string, text: string): Promise<ChatMessageRecord> {
    const token = getStoredAuthToken() || '';
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/chat/${encodeURIComponent(groupId)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authorizationHeader(token),
      },
      body: JSON.stringify({ text }),
    });
    const result = await readJson<{ data: ChatMessageRecord }>(response);
    return result.data;
  },
};

export const notificationService = {
  async getAll(): Promise<NotificationSummary> {
    const token = getStoredAuthToken() || '';
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/notifications`, {
      headers: { Authorization: authorizationHeader(token) },
    });
    return readJson<NotificationSummary>(response);
  },

  async markRead(id: string): Promise<void> {
    const token = getStoredAuthToken() || '';
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/notifications/${encodeURIComponent(id)}/read`, {
      method: 'PUT',
      headers: { Authorization: authorizationHeader(token) },
    });
    await readJson<{ success: boolean }>(response);
  },

  async markAllRead(): Promise<void> {
    const token = getStoredAuthToken() || '';
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/notifications/read-all`, {
      method: 'PUT',
      headers: { Authorization: authorizationHeader(token) },
    });
    await readJson<{ success: boolean }>(response);
  },
};

export const adminService = {
  getAdminHeaders(): Record<string, string> {
    const token = sessionStorage.getItem('codedocs_admin_token') || '';
    return {
      'Content-Type': 'application/json',
      Authorization: authorizationHeader(token),
    };
  },

  async getStats() {
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/admin/stats`, {
      headers: this.getAdminHeaders(),
    });
    return readJson<{
      stats: {
        totalUsers: number;
        activeUsers: number;
        totalDocs: number;
        totalGroups: number;
        totalTokensUsed: number;
      };
      recentUsers: Array<{ id: string; name: string; email: string; status: AdminUserRecord['status']; createdAt: string }>;
      recentDocs: Array<{
        id: string;
        title: string;
        language: string;
        docType: GenerateDocParams['docType'];
        tokensUsed: number;
        createdAt: string;
        owner: { name: string; email: string } | null;
      }>;
    }>(response);
  },

  async getUsers(search?: string, status?: string): Promise<{ count: number; users: AdminUserRecord[] }> {
    const query = new URLSearchParams();
    if (search) query.append('search', search);
    if (status) query.append('status', status);
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/admin/users?${query.toString()}`, {
      headers: this.getAdminHeaders(),
    });
    return readJson<{ count: number; users: AdminUserRecord[] }>(response);
  },

  async getDocuments(search?: string): Promise<{ count: number; limit: number; documents: AdminDocumentRecord[] }> {
    const query = new URLSearchParams();
    if (search) query.append('search', search);
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/admin/documents?${query.toString()}`, {
      headers: this.getAdminHeaders(),
    });
    return readJson<{ count: number; limit: number; documents: AdminDocumentRecord[] }>(response);
  },

  async getDocument(id: string): Promise<AdminDocumentDetail> {
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/admin/documents/${encodeURIComponent(id)}`, {
      headers: this.getAdminHeaders(),
    });
    const result = await readJson<{ document: AdminDocumentDetail }>(response);
    return result.document;
  },

  async toggleUserStatus(userId: string): Promise<{ user: { id: string; status: AdminUserRecord['status'] } }> {
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/admin/users/${encodeURIComponent(userId)}/status`, {
      method: 'PUT',
      headers: this.getAdminHeaders(),
    });
    return readJson<{ user: { id: string; status: AdminUserRecord['status'] } }>(response);
  },

  async getAnalytics(days = 30): Promise<AdminAnalytics> {
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/admin/analytics?days=${days}`, {
      headers: this.getAdminHeaders(),
    });
    return readJson<AdminAnalytics>(response);
  },

  async getGroups(search?: string): Promise<{ count: number; groups: AdminGroupRecord[] }> {
    const query = new URLSearchParams();
    if (search) query.append('search', search);
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/admin/groups?${query.toString()}`, {
      headers: this.getAdminHeaders(),
    });
    return readJson<{ count: number; groups: AdminGroupRecord[] }>(response);
  },

  async deleteGroup(id: string): Promise<void> {
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/admin/groups/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: this.getAdminHeaders(),
    });
    await readJson<{ success: boolean }>(response);
  },

  async getActivityLogs(options: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
  } = {}): Promise<AdminActivityLogPage> {
    const query = new URLSearchParams();
    if (options.page) query.append('page', options.page.toString());
    if (options.limit) query.append('limit', options.limit.toString());
    if (options.search) query.append('search', options.search);
    if (options.category && options.category !== 'all') query.append('category', options.category);
    const response = await fetchWithNetworkMessage(`${API_BASE_URL}/admin/activity-logs?${query.toString()}`, {
      headers: this.getAdminHeaders(),
    });
    return readJson<AdminActivityLogPage>(response);
  },
};
