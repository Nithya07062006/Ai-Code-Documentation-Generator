import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Award, BookOpen, GitBranch, Heart, ArrowRight } from 'lucide-react';
import { Button } from '../../components/common/Button';

export const AboutPage: React.FC = () => {
  return (
    <div className="py-16 sm:py-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-violet-500/10 text-brand-violet-500 text-xs font-semibold mb-4">
          <GraduationCap className="w-3.5 h-3.5" /> Academic Capstone Project
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          About CodeDocs AI
        </h1>
        <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-400">
          Transform Your Code into Clear Documentation. An intelligent developer-first platform
          bridging software engineering practices with cutting-edge Generative AI.
        </p>
      </div>

      <div className="space-y-12">
        {/* Mission Card */}
        <div className="p-8 rounded-3xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Project Vision & Mission</h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            In modern software engineering, up-to-date documentation is vital for collaboration, open-source
            contributions, and onboarding. However, engineers frequently cite documentation as their most
            time-consuming obstacle. CodeDocs AI was built as an academic initiative to solve this problem by
            combining compiler AST parsing principles with large language models.
          </p>
        </div>

        {/* Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-blue-500/10 text-brand-blue-500 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Academic Rigor</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Designed according to computer science software engineering methodologies, modular design
              patterns, and clean architecture.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-violet-500/10 text-brand-violet-500 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Standards Compliance</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Enforces industry standards like Google Docstrings, JSDoc 3, Javadoc specification, and OpenAPI 3.0.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <GitBranch className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Future Roadmap</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              The MVP connects the frontend to an Express API, MongoDB persistence, and local AI generation.
              Future work can add vector search and fully persisted real-time collaboration.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-16 text-center">
        <Link to="/register">
          <Button size="lg" variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
            Explore User Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};
