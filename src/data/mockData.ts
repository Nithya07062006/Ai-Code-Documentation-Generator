import {
  DocumentationItem,
  LanguageStat,
  ActivityLog,
  SupportedLanguage,
  FeatureItem,
  User,
  GroupItem
} from '../types';

export const mockUserStats = [
  {
    title: 'Total Documentation',
    value: '128',
    change: '+14% from last month',
    isPositive: true,
    iconName: 'FileText',
    description: 'Generated technical docs & summaries',
  },
  {
    title: 'Generated This Week',
    value: '34',
    change: '+8 docs vs last week',
    isPositive: true,
    iconName: 'Zap',
    description: 'Active documentation workflows',
  },
  {
    title: 'Saved Documents',
    value: '42',
    change: '3 new starred',
    isPositive: true,
    iconName: 'Bookmark',
    description: 'Bookmarked for quick reference',
  },
  {
    title: 'Groups Joined',
    value: '6',
    change: '2 active discussions',
    isPositive: true,
    iconName: 'Users',
    description: 'Developer workspaces & teams',
  },
];

export const mockAdminStats = [
  {
    title: 'Total Users',
    value: '14,280',
    change: '+18.2% MoM',
    isPositive: true,
    iconName: 'Users',
    description: 'Registered developers & students',
  },
  {
    title: 'Active Users',
    value: '8,740',
    change: '+5.4% this week',
    isPositive: true,
    iconName: 'Activity',
    description: 'Users active in past 7 days',
  },
  {
    title: 'Total Documents Generated',
    value: '184,520',
    change: '+32.8% MoM',
    isPositive: true,
    iconName: 'FileCode',
    description: 'Across all supported languages',
  },
  {
    title: 'Active Groups & Teams',
    value: '428',
    change: '+24 new this month',
    isPositive: true,
    iconName: 'FolderGit2',
    description: 'Collaborative code study groups',
  },
];

export const mockLanguageStats: LanguageStat[] = [
  { name: 'Python', percentage: 36, docCount: 46, color: '#3b82f6' },
  { name: 'TypeScript', percentage: 28, docCount: 36, color: '#8b5cf6' },
  { name: 'Java', percentage: 16, docCount: 20, color: '#ec4899' },
  { name: 'C++', percentage: 10, docCount: 13, color: '#10b981' },
  { name: 'SQL', percentage: 6, docCount: 8, color: '#f59e0b' },
  { name: 'Others', percentage: 4, docCount: 5, color: '#64748b' },
];

export const mockDocGenerationTrends = [
  { day: 'Mon', docs: 18, tokens: 42 },
  { day: 'Tue', docs: 28, tokens: 68 },
  { day: 'Wed', docs: 35, tokens: 85 },
  { day: 'Thu', docs: 42, tokens: 102 },
  { day: 'Fri', docs: 38, tokens: 94 },
  { day: 'Sat', docs: 22, tokens: 55 },
  { day: 'Sun', docs: 25, tokens: 60 },
];

export const mockAdminActivityTrends = [
  { month: 'Jun', users: 5400, docs: 45000 },
  { month: 'Jul', users: 7100, docs: 68000 },
  { month: 'Aug', users: 9200, docs: 95000 },
  { month: 'Sep', users: 11400, docs: 128000 },
  { month: 'Oct', users: 13100, docs: 156000 },
  { month: 'Nov', users: 14280, docs: 184520 },
];

export const mockRecentDocs: DocumentationItem[] = [
  {
    id: 'doc-01',
    title: 'PaymentGatewayService.ts',
    language: 'TypeScript',
    type: 'Full API',
    createdAt: '12 mins ago',
    updatedAt: '12 mins ago',
    snippetPreview: 'Enterprise Stripe webhook handler with idempotent retry logic and event signature verification.',
    status: 'completed',
    tokensUsed: 1420,
    isSaved: true,
  },
  {
    id: 'doc-02',
    title: 'auth_controller.py',
    language: 'Python',
    type: 'Docstring',
    createdAt: '2 hours ago',
    updatedAt: '2 hours ago',
    snippetPreview: 'FastAPI dependency injection authentication handler with JWT token rotation and OAuth2 schemes.',
    status: 'completed',
    tokensUsed: 890,
    isSaved: true,
  },
  {
    id: 'doc-03',
    title: 'OrderProcessingEngine.java',
    language: 'Java',
    type: 'Architecture',
    createdAt: 'Yesterday',
    updatedAt: 'Yesterday',
    snippetPreview: 'Spring Boot Kafka stream consumer implementing transactional outbox pattern and saga orchestration.',
    status: 'completed',
    tokensUsed: 2150,
    isSaved: false,
  },
  {
    id: 'doc-04',
    title: 'MemoryPoolManager.cpp',
    language: 'C++',
    type: 'Explanation',
    createdAt: '2 days ago',
    updatedAt: '2 days ago',
    snippetPreview: 'Lock-free thread-safe custom allocator optimizing cache line alignment for real-time graphics rendering.',
    status: 'completed',
    tokensUsed: 1680,
    isSaved: true,
  },
  {
    id: 'doc-05',
    title: 'user_analytics_aggregation.sql',
    language: 'SQL',
    type: 'Refactor Guide',
    createdAt: '3 days ago',
    updatedAt: '3 days ago',
    snippetPreview: 'Complex recursive CTE query partitioning monthly cohort retention metrics over clickstream logs.',
    status: 'completed',
    tokensUsed: 740,
    isSaved: false,
  },
];

export const mockRecentActivities: ActivityLog[] = [
  {
    id: 'act-1',
    action: 'Generated Full API Documentation',
    target: 'PaymentGatewayService.ts',
    user: 'Alex Rivera',
    timestamp: '15 mins ago',
    type: 'doc_gen',
  },
  {
    id: 'act-2',
    action: 'Saved to Documentation Vault',
    target: 'auth_controller.py',
    user: 'Alex Rivera',
    timestamp: '2 hours ago',
    type: 'export',
  },
  {
    id: 'act-3',
    action: 'Shared to Study Group',
    target: 'Full Stack Engineering 2026',
    user: 'Alex Rivera',
    timestamp: 'Yesterday',
    type: 'group',
  },
  {
    id: 'act-4',
    action: 'Generated Google-Style Docstrings',
    target: 'OrderProcessingEngine.java',
    user: 'Alex Rivera',
    timestamp: 'Yesterday',
    type: 'doc_gen',
  },
  {
    id: 'act-5',
    action: 'Exported Markdown & OpenAPI JSON',
    target: 'InventoryService.go',
    user: 'Alex Rivera',
    timestamp: '3 days ago',
    type: 'export',
  },
];

export const mockAdminRecentRegistrations: User[] = [
  {
    id: 'usr-101',
    name: 'Sarah Chen',
    email: 'sarah.c@developer.io',
    role: 'user',
    status: 'active',
    createdAt: '10 mins ago',
  },
  {
    id: 'usr-102',
    name: 'Marcus Brody',
    email: 'marcus.b@mit.edu',
    role: 'user',
    status: 'active',
    createdAt: '45 mins ago',
  },
  {
    id: 'usr-103',
    name: 'Elena Rostova',
    email: 'elena@cloudscale.net',
    role: 'user',
    status: 'active',
    createdAt: '2 hours ago',
  },
  {
    id: 'usr-104',
    name: 'Devon Patel',
    email: 'd.patel@stanford.edu',
    role: 'user',
    status: 'pending',
    createdAt: '4 hours ago',
  },
  {
    id: 'usr-105',
    name: 'Liam Vance',
    email: 'liam.vance@techcorp.org',
    role: 'user',
    status: 'active',
    createdAt: '6 hours ago',
  },
];

export const mockAdminActivityLogs: ActivityLog[] = [
  {
    id: 'log-1',
    action: 'High token generation request',
    target: '15,000 tokens / 45 files',
    user: 'enterprise_tenant_08',
    timestamp: '5 mins ago',
    type: 'doc_gen',
  },
  {
    id: 'log-2',
    action: 'New collaborative group created',
    target: 'Distributed Systems Capstone',
    user: 'marcus.b@mit.edu',
    timestamp: '32 mins ago',
    type: 'group',
  },
  {
    id: 'log-3',
    action: 'Flagged chat message reviewed',
    target: 'Spam filter auto-quarantine',
    user: 'system_automod',
    timestamp: '1 hour ago',
    type: 'admin',
  },
  {
    id: 'log-4',
    action: 'Admin password policy update',
    target: 'Enforce 2FA for staff',
    user: 'security_admin',
    timestamp: '3 hours ago',
    type: 'admin',
  },
];

export const mockSupportedLanguages: SupportedLanguage[] = [
  {
    name: 'Java',
    extension: '.java',
    tagline: 'Enterprise Spring Boot, Javadoc, and OOP architectures',
    badgeColor: 'border-orange-500/30 text-orange-400 bg-orange-500/10',
    syntaxExample: 'public class OrderPipeline implements Runnable { ... }',
  },
  {
    name: 'Python',
    extension: '.py',
    tagline: 'PEP 257 docstrings, FastAPI, NumPy, and PyTorch ML modules',
    badgeColor: 'border-blue-500/30 text-blue-400 bg-blue-500/10',
    syntaxExample: 'def execute_inference(model: Tensor, ctx: Context) -> Result:',
  },
  {
    name: 'JavaScript',
    extension: '.js',
    tagline: 'JSDoc specifications, React components, and Node.js servers',
    badgeColor: 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10',
    syntaxExample: 'export const processPaymentStream = async (intent) => { ... }',
  },
  {
    name: 'TypeScript',
    extension: '.ts',
    tagline: 'Type-safe interfaces, generics, decorators, and OpenAPI types',
    badgeColor: 'border-sky-500/30 text-sky-400 bg-sky-500/10',
    syntaxExample: 'export interface MutationResponse<TData = unknown> { ... }',
  },
  {
    name: 'C',
    extension: '.c',
    tagline: 'Kernel modules, Doxygen headers, memory structs, and POSIX APIs',
    badgeColor: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10',
    syntaxExample: 'int sys_allocate_buffer(size_t cap, void** out_ptr);',
  },
  {
    name: 'C++',
    extension: '.cpp',
    tagline: 'Modern C++20 templates, smart pointers, and concurrency pipelines',
    badgeColor: 'border-purple-500/30 text-purple-400 bg-purple-500/10',
    syntaxExample: 'template <typename T> requires std::integral auto compute() { }',
  },
  {
    name: 'PHP',
    extension: '.php',
    tagline: 'Laravel controllers, PHPDoc, Symfony bundles, and Eloquent models',
    badgeColor: 'border-violet-500/30 text-violet-400 bg-violet-500/10',
    syntaxExample: 'public function handleWebhook(Request $request): JsonResponse',
  },
  {
    name: 'SQL',
    extension: '.sql',
    tagline: 'PostgreSQL, MySQL, complex window functions, and schema definitions',
    badgeColor: 'border-amber-500/30 text-amber-400 bg-amber-500/10',
    syntaxExample: 'WITH ranked_revenue AS (SELECT customer_id, DENSE_RANK() ...)',
  },
];

export const mockFeatures: FeatureItem[] = [
  {
    id: 'feat-1',
    title: 'AI Documentation Generation',
    description: 'Instantly transform raw source code files into structured, publication-ready technical markdown with comprehensive architecture insights.',
    icon: 'BrainCircuit',
    badge: 'Core Engine',
  },
  {
    id: 'feat-2',
    title: 'Intelligent Code Explanation',
    description: 'Unpack cryptic algorithms, legacy spaghetti code, and complex concurrency flows into intuitive step-by-step human explanations.',
    icon: 'Sparkles',
    badge: 'Deep Reasoning',
  },
  {
    id: 'feat-3',
    title: 'Automatic Docstring Generation',
    description: 'Format compliant comments for Google, NumPy, JSDoc, Javadoc, and Sphinx standards with type annotations and parameter validations.',
    icon: 'Code2',
    badge: 'Standards Ready',
  },
  {
    id: 'feat-4',
    title: 'API Documentation & OpenAPI',
    description: 'Extract endpoints, request schemas, headers, query parameters, and curl samples directly into developer-friendly API reference sheets.',
    icon: 'Terminal',
    badge: 'REST & GraphQL',
  },
  {
    id: 'feat-5',
    title: 'Multi-Language Support',
    description: 'Seamless cross-language syntax parsing across Java, Python, TypeScript, C++, Go, Rust, PHP, and SQL with framework awareness.',
    icon: 'Layers',
    badge: '8+ Languages',
  },
  {
    id: 'feat-6',
    title: 'Developer Collaboration',
    description: 'Organize documentation inside shared community workspaces, peer-review code summaries, and engage in real-time group chats.',
    icon: 'Users',
    badge: 'Team First',
  },
];

export const mockHowItWorksSteps = [
  {
    step: '01',
    title: 'Upload or Paste Your Code',
    description: 'Drop source files or paste code snippets directly into the editor with instant syntax highlighting.',
    icon: 'UploadCloud',
  },
  {
    step: '02',
    title: 'Select Documentation Type',
    description: 'Choose between Full Technical Specification, In-line Docstrings, Architectural Breakdown, or Beginner Explanation.',
    icon: 'SlidersHorizontal',
  },
  {
    step: '03',
    title: 'AI Analyzes Your Code',
    description: 'Our specialized LLM pipeline parses AST, logic flows, dependencies, edge cases, and algorithmic complexity.',
    icon: 'Cpu',
  },
  {
    step: '04',
    title: 'Get Structured Documentation',
    description: 'Preview interactive documentation, copy markdown, export to PDF or HTML, and save to your collaborative library.',
    icon: 'FileCheck',
  },
];

export const mockSampleCodeSnippet = `// Production Authentication Middleware
export async function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as UserJwtPayload;
    const session = await cache.get(\`session:\${payload.sub}\`);
    if (!session) {
      throw new Error('Session revoked');
    }
    req.user = payload;
    next();
  } catch (err) {
    res.status(403).json({ error: 'Invalid or expired credentials' });
  }
}`;

export const mockGeneratedDocPreview = `### 📘 Technical Specification: authenticateToken

**Overview**
Validates client bearer authentication tokens using asynchronous Redis session verification and JWT signature validation.

**Security Constraints**
- Requires \`Bearer <jwt_token>\` in \`Authorization\` header.
- Enforces instant token revocation by cross-checking active Redis session cache (\`session:<userId>\`).

| Parameter | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| \`req\` | \`AuthenticatedRequest\` | Yes | Extended Express request object |
| \`res\` | \`Response\` | Yes | HTTP response stream |
| \`next\` | \`NextFunction\` | Yes | Middleware continuation hook |

**Return Values**
- **401 Unauthorized**: Missing Authorization bearer header.
- **403 Forbidden**: Expired signature or revoked cache session.
- **200 Next()**: Authenticated user context attached to \`req.user\`.
`;

