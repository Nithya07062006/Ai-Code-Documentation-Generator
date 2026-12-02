import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Code2,
  Terminal,
  Cpu,
  Layers,
  CheckCircle2,
  BookOpen,
  Share2,
  Workflow,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { FeatureCard } from '../../components/ui/FeatureCard';
import { CodePreviewEditor } from '../../components/ui/CodePreviewEditor';
import {
  mockFeatures,
  mockHowItWorksSteps,
  mockSupportedLanguages,
} from '../../data/mockData';

export const LandingPage: React.FC = () => {
  const [selectedLanguage, setSelectedLanguage] = useState(mockSupportedLanguages[0]);

  return (
    <div className="relative overflow-hidden">
      {/* Background Glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] bg-gradient-to-b from-brand-blue-500/10 via-brand-violet-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      {/* HERO SECTION */}
      <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column: Headings & Call to Action */}
            <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
              {/* Product Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-blue-500/10 dark:bg-brand-blue-500/15 border border-brand-blue-500/20 text-brand-blue-600 dark:text-brand-blue-400 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-brand-violet-500 animate-pulse" />
                <span>Next-Gen Developer Productivity Engine</span>
                <span className="hidden sm:inline-block text-slate-400">•</span>
                <span className="hidden sm:inline-block font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  v2.4 Ready
                </span>
              </div>

              {/* Main Heading */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                Your Code Deserves <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-brand-blue-600 via-brand-violet-600 to-sky-400 bg-clip-text text-transparent">
                  Better Documentation.
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed mx-auto lg:mx-0">
                Generate professional technical documentation, code explanations, API references,
                and usage examples with the power of Generative AI.
              </p>

              {/* Call to action buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link to="/register" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="primary"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    className="w-full sm:w-auto shadow-lg shadow-brand-blue-600/25"
                  >
                    Generate Documentation
                  </Button>
                </Link>
                <a href="#features" className="w-full sm:w-auto">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                    Explore Features
                  </Button>
                </a>
              </div>

              {/* Trust signals */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Supports 8+ Core Languages</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Google & Javadoc Compliant</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Zero Setup Required</span>
                </div>
              </div>
            </div>

            {/* Right Column: Code Editor Preview */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-xl">
                <CodePreviewEditor />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-20 bg-slate-100/60 dark:bg-dark-surface/40 border-y border-slate-200 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-blue-600 dark:text-brand-blue-400">
              Workflow
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              How CodeDocs AI Works
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400 text-sm sm:text-base">
              Four streamlined steps from raw source code to comprehensive production-ready documentation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {mockHowItWorksSteps.map((step, idx) => (
              <div
                key={step.step}
                className="relative flex flex-col justify-between p-6 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 shadow-xs hover:border-brand-blue-500/40 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-2xl font-black text-brand-blue-500/40">
                      {step.step}
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-brand-blue-500/10 text-brand-blue-500 flex items-center justify-center font-bold text-xs">
                      {idx + 1}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-violet-600 dark:text-brand-violet-400">
              Capabilities
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              Engineered for Every Documentation Need
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400 text-sm sm:text-base">
              Whether you are generating docstrings for legacy codebases or building complete API catalogs for your team.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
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
        </div>
      </section>

      {/* SUPPORTED LANGUAGES SECTION */}
      <section id="languages" className="py-20 bg-slate-100/50 dark:bg-dark-surface/50 border-y border-slate-200 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-blue-600 dark:text-brand-blue-400">
              Broad Polyglot Ecosystem
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              Supported Programming Languages
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400 text-sm sm:text-base">
              Deep language AST parsers that honor idiomatic conventions and standard documentation styles.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4 mb-8">
            {mockSupportedLanguages.map((lang) => {
              const isSelected = selectedLanguage.name === lang.name;
              return (
                <button
                  key={lang.name}
                  type="button"
                  onClick={() => setSelectedLanguage(lang)}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                    isSelected
                      ? 'bg-brand-blue-600 text-white border-brand-blue-500 shadow-md scale-105'
                      : 'bg-white dark:bg-dark-surface text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span className="font-mono text-base font-bold">{lang.name}</span>
                  <span className={`text-[10px] font-mono mt-1 ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                    {lang.extension}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Language Detail Banner */}
          <div className="rounded-2xl p-6 bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-slate-900 dark:text-white">
                  {selectedLanguage.name} Engine
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${selectedLanguage.badgeColor}`}>
                  {selectedLanguage.extension}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {selectedLanguage.tagline}
              </p>
            </div>
            <div className="w-full md:w-auto font-mono text-xs bg-slate-900 text-slate-300 p-3 rounded-lg border border-slate-800 overflow-x-auto">
              <code>{selectedLanguage.syntaxExample}</code>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT & BENEFITS SECTION */}
      <section id="about" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-violet-600 dark:text-brand-violet-400">
                About The Project
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
                Empowering Developers & Students to Bridge the Code-to-Doc Gap
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
                Writing documentation is notoriously one of the most tedious tasks in software
                engineering. CodeDocs AI was conceived as an academic full-stack platform to eliminate
                the friction between writing code and maintaining accurate, standardized technical docs.
              </p>

              <div className="space-y-3.5 pt-2">
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-lg bg-brand-blue-500/10 text-brand-blue-500 shrink-0">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      80% Faster Documentation Cycles
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Skip hours of manually formatting markdown, typing repetitive signatures, and drafting parameter tables.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-lg bg-brand-violet-500/10 text-brand-violet-500 shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Accelerate Student & Team Onboarding
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Helps new developers understand existing legacy codebases rapidly with human-readable walkthroughs.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500 shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Consistent Standardized Outputs
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Guarantees your entire team writes compliant JSDoc, Sphinx, Javadoc, and OpenAPI documentation.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Benefits Stats Box */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 rounded-2xl bg-gradient-to-br from-brand-blue-500/10 via-slate-900/40 to-slate-950 border border-brand-blue-500/20">
                  <span className="text-3xl sm:text-4xl font-extrabold text-brand-blue-400">8+</span>
                  <h4 className="mt-2 text-sm font-bold text-white">Languages</h4>
                  <p className="text-xs text-slate-400 mt-1">Full syntax and docstring support</p>
                </div>

                <div className="p-6 rounded-2xl bg-gradient-to-br from-brand-violet-500/10 via-slate-900/40 to-slate-950 border border-brand-violet-500/20">
                  <span className="text-3xl sm:text-4xl font-extrabold text-brand-violet-400">4x</span>
                  <h4 className="mt-2 text-sm font-bold text-white">Productivity</h4>
                  <p className="text-xs text-slate-400 mt-1">Faster pull request documentation</p>
                </div>

                <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-slate-900/40 to-slate-950 border border-emerald-500/20">
                  <span className="text-3xl sm:text-4xl font-extrabold text-emerald-400">100%</span>
                  <h4 className="mt-2 text-sm font-bold text-white">Developer First</h4>
                  <p className="text-xs text-slate-400 mt-1">Built with clean SaaS aesthetic</p>
                </div>

                <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/10 via-slate-900/40 to-slate-950 border border-amber-500/20">
                  <span className="text-3xl sm:text-4xl font-extrabold text-amber-400">Free</span>
                  <h4 className="mt-2 text-sm font-bold text-white">Open Academic</h4>
                  <p className="text-xs text-slate-400 mt-1">Ready for peer review & review</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION SECTION */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-blue-700 via-brand-violet-700 to-indigo-900 p-8 sm:p-12 lg:p-16 text-center text-white shadow-2xl">
            {/* Background elements */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-64 h-64 bg-brand-blue-400/20 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-xs font-semibold uppercase tracking-wider backdrop-blur-xs">
                Get Started Today
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
                Ready to Supercharge Your Documentation Workflow?
              </h2>
              <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
                Join developers and students streamlining code documentation with modern generative AI.
                Instant setup. No credit card required.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/register" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto bg-white text-slate-950 hover:bg-slate-100 font-bold shadow-lg shadow-black/20"
                    rightIcon={<ArrowRight className="w-4 h-4 text-brand-blue-600" />}
                  >
                    Start Generating Free
                  </Button>
                </Link>
                <Link to="/user/dashboard" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10"
                  >
                    Preview User Workspace
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

