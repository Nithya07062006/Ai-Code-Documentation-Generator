import React from 'react';
import { Link } from 'react-router-dom';
import { FeatureCard } from '../../components/ui/FeatureCard';
import { Button } from '../../components/common/Button';
import { mockFeatures } from '../../data/mockData';
import { ArrowRight, Sparkles, Layers, ShieldCheck, Zap } from 'lucide-react';

export const FeaturesPage: React.FC = () => {
  return (
    <div className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-blue-500/10 text-brand-blue-500 text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" /> Comprehensive Feature Suite
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Every Tool You Need to Document Software
        </h1>
        <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-400">
          From micro-functions to multi-repo architectures, CodeDocs AI analyzes and documents your
          code with high accuracy and speed.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {mockFeatures.map((feat) => (
          <FeatureCard
            key={feat.id}
            title={feat.title}
            description={feat.description}
            iconName={feat.icon}
            badge={feat.badge}
          />
        ))}
      </div>

      {/* Deep Dive Cards */}
      <div className="mt-20 space-y-12">
        <div className="p-8 rounded-3xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold text-brand-blue-500 uppercase tracking-widest">
              AST Semantic Parsing
            </span>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
              Understands Intent, Not Just Syntax
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              CodeDocs AI builds an Abstract Syntax Tree (AST) representing the exact control flow,
              asynchronous states, and variable mutations before passing structured context to our
              specialized code documentation LLM.
            </p>
            <div className="pt-2 flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-500" /> Type Safe Verification
              </span>
              <span className="flex items-center gap-1">
                <Zap className="w-4 h-4 text-amber-500" /> Real-time Parsing
              </span>
            </div>
          </div>
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 font-mono text-xs text-slate-300">
            <div className="text-emerald-400 mb-2">// Structural Graph Extraction</div>
            <div>[FunctionDeclaration: authenticateToken]</div>
            <div>├── [Parameter: req (Type: AuthenticatedRequest)]</div>
            <div>├── [Parameter: res (Type: Response)]</div>
            <div>├── [TryStatement: Redis session lookup]</div>
            <div>└── [ReturnStatement: Promise&lt;void&gt;]</div>
          </div>
        </div>
      </div>

      {/* Call to action */}
      <div className="mt-16 text-center">
        <Link to="/register">
          <Button size="lg" variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
            Try CodeDocs AI Free
          </Button>
        </Link>
      </div>
    </div>
  );
};

