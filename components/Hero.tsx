
import React, { useState, useEffect, useRef } from 'react';
import { Download, ChevronDown, X, BarChart2, BrainCircuit } from 'lucide-react';
import { USER_INFO } from '../constants';
import { useReducedMotion } from '../hooks/useReducedMotion';
import InteractivePortrait from './InteractivePortrait';
import NeuralBackground from './NeuralBackground';

const ResumeModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousActiveElement = document.activeElement;
    const dialog = dialogRef.current;
    const focusableElements = dialog?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    focusableElements?.[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !focusableElements?.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousActiveElement instanceof HTMLElement) previousActiveElement.focus();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-8"
        style={{ animation: 'modalFadeIn 0.25s ease-out' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-dialog-title"
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition-colors"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        {/* Modal header */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-sage-100 mb-4">
            <Download className="text-sage-500 h-7 w-7" />
          </div>
          <h2 id="resume-dialog-title" className="text-2xl font-serif font-bold text-slate-800 mb-1">Download Resume</h2>
          <p className="text-slate-500 text-sm">Choose the resume that fits your needs</p>
        </div>

        {/* Resume options */}
        <div className="flex flex-col gap-4">
          <a
            href="/Data Analyst Resume (Kaung Si Thu).pdf"
            download="Data Analyst Resume - Kaung Si Thu.pdf"
            className="group flex items-center gap-4 p-4 rounded-xl border-2 border-slate-200 hover:border-sage-400 hover:bg-sage-50 transition-all duration-200 cursor-pointer"
          >
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-blue-50 group-hover:bg-blue-100 flex items-center justify-center transition-colors">
              <BarChart2 className="h-6 w-6 text-blue-500" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-semibold text-slate-800 group-hover:text-sage-600 transition-colors">Data Analyst Resume</p>
              <p className="text-xs text-slate-400 mt-0.5">Analytics, SQL, dashboards & insights</p>
            </div>
            <Download className="h-4 w-4 text-slate-300 group-hover:text-sage-400 transition-colors flex-shrink-0" />
          </a>

          <a
            href="/Data Science Resume (Kaung Si Thu).pdf"
            download="Data Science Resume - Kaung Si Thu.pdf"
            className="group flex items-center gap-4 p-4 rounded-xl border-2 border-slate-200 hover:border-sage-400 hover:bg-sage-50 transition-all duration-200 cursor-pointer"
          >
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-purple-50 group-hover:bg-purple-100 flex items-center justify-center transition-colors">
              <BrainCircuit className="h-6 w-6 text-purple-500" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-semibold text-slate-800 group-hover:text-sage-600 transition-colors">Data Scientist Resume</p>
              <p className="text-xs text-slate-400 mt-0.5">ML, deep learning, modeling & research</p>
            </div>
            <Download className="h-4 w-4 text-slate-300 group-hover:text-sage-400 transition-colors flex-shrink-0" />
          </a>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">Press Escape or click outside to close</p>
      </div>

      <style>{`
        @keyframes modalFadeIn {
          from { opacity: 0; transform: scale(0.95) translateY(-8px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
};

const ROLES = ['Data Analyst', 'BI Analyst', 'Junior Data Scientist', 'ML Engineer'];

const TypingRoleSwitcher: React.FC = () => {
  const [roleIndex, setRoleIndex] = useState(0);
  const [charCount, setCharCount] = useState(ROLES[0].length);
  const [isDeleting, setIsDeleting] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const currentRole = ROLES[roleIndex];

    let delay = isDeleting ? 36 : 68;
    if (!isDeleting && charCount === currentRole.length) {
      delay = 1900;
    } else if (isDeleting && charCount === 0) {
      delay = 260;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        if (charCount < currentRole.length) {
          setCharCount((c) => c + 1);
        } else {
          setIsDeleting(true);
        }
      } else if (charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setIsDeleting(false);
        setRoleIndex((i) => (i + 1) % ROLES.length);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [charCount, isDeleting, roleIndex, reducedMotion]);

  if (reducedMotion) {
    return (
      <>
        Data Analyst <span aria-hidden="true">·</span> Data Scientist
      </>
    );
  }

  const displayText = ROLES[roleIndex].slice(0, charCount);

  return (
    <>
      <span className="sr-only">Data Analyst, BI Analyst, Junior Data Scientist, ML Engineer</span>
      <span aria-hidden="true" className="inline-flex items-center justify-center min-h-[1.6em]">
        <span className="text-sage-600 font-normal">{displayText}</span>
        <span className="ml-0.5 inline-block w-[2px] h-[1.05em] bg-sage-500 animate-pulse" />
      </span>
    </>
  );
};

const Hero: React.FC = () => {
  const [showResumeModal, setShowResumeModal] = useState(false);

  return (
    <>
      {showResumeModal && <ResumeModal onClose={() => setShowResumeModal(false)} />}

      <section id="about" className="relative flex items-center justify-center pt-32 pb-24 md:pb-32 lg:min-h-screen overflow-hidden border-b border-slate-200 bg-slate-50/50">

        {/* Soft Background Gradient Blobs */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-20 right-0 w-96 h-96 bg-sage-200/20 rounded-full blur-3xl transform translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-slate-200/30 rounded-full blur-3xl transform -translate-x-1/4"></div>
        </div>

        <NeuralBackground />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="flex flex-col items-center">
            {/* Profile Image Wrapper */}
            <InteractivePortrait src={USER_INFO.profileImage} alt={USER_INFO.name} />

            <h1 className="text-4xl md:text-6xl font-serif font-bold text-slate-800 mb-4 tracking-tight">
              Hi, I'm {USER_INFO.name}.
            </h1>

            <p className="text-xl md:text-2xl text-slate-500 mb-6 font-light max-w-4xl mx-auto">
              <TypingRoleSwitcher />
            </p>

            <p className="text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed">
              Turning complex data into useful insights from SQL analysis and dashboards to predictive models and machine learning.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="#projects"
                className="inline-flex items-center rounded-full bg-slate-800 px-6 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-sage-700"
              >
                Explore Projects
              </a>
              <button
                type="button"
                onClick={() => setShowResumeModal(true)}
                className="inline-flex items-center rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-sage-300 hover:text-sage-700"
              >
                <Download aria-hidden="true" size={16} className="mr-2" /> Download Resume
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-slate-500">
              <span>Currently pursuing an MSc in Data Science</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <a href="#contact" className="font-medium text-sage-700 hover:text-sage-900">Available to connect</a>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce text-slate-400">
          <ChevronDown size={28} />
        </div>
      </section>
    </>
  );
};

export default Hero;
