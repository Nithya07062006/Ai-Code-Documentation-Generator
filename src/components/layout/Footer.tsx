import React from 'react';
import { Link } from 'react-router-dom';
import { Code2, Github, Twitter, Linkedin, Heart, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-dark-bg/95 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand & Description */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-blue-600 to-brand-violet-600 text-white shadow-md shadow-brand-blue-500/20">
                <Code2 className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
                CodeDocs <span className="text-brand-blue-500">AI</span>
              </span>
            </Link>

            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
              Transform Your Code into Clear Documentation. Intelligent AI-powered platform designed
              for modern software engineers, open-source maintainers, and students.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Product Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Product
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a href="/#features" className="hover:text-brand-blue-500 transition-colors">
                  AI Doc Generator
                </a>
              </li>
              <li>
                <a href="/#features" className="hover:text-brand-blue-500 transition-colors">
                  Docstring Engine
                </a>
              </li>
              <li>
                <a href="/#features" className="hover:text-brand-blue-500 transition-colors">
                  API Spec Generator
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-brand-blue-500 transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/user/dashboard" className="hover:text-brand-blue-500 transition-colors">
                  User Workspace
                </Link>
              </li>
            </ul>
          </div>

          {/* Languages */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Supported Stacks
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>Python & FastAPI</li>
              <li>TypeScript & React</li>
              <li>Java & Spring Boot</li>
              <li>C++ & POSIX APIs</li>
              <li>SQL Queries & Schemas</li>
              <li>PHP & Laravel</li>
            </ul>
          </div>

          {/* Platform & Admin */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/login" className="hover:text-brand-blue-500 transition-colors">
                  Developer Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-brand-blue-500 transition-colors">
                  Create Free Account
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="hover:text-brand-violet-500 flex items-center gap-1 transition-colors text-brand-violet-500 dark:text-brand-violet-400 font-medium"
                >
                  Admin Portal
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </li>
              <li>
                <a href="/#about" className="hover:text-brand-blue-500 transition-colors">
                  Academic Project Info
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} CodeDocs AI. Academic Capstone Project. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span>Built with modern developer SaaS aesthetics</span>
            <span>•</span>
            <span className="flex items-center gap-1 text-rose-500">
              <Heart className="w-3.5 h-3.5 fill-current" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

