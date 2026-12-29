import React, { useState } from 'react';
import { ArrowUpRight, Shuffle, Sparkles } from 'lucide-react';

interface SuggestedQuestionsProps {
  onSelect: (question: string) => void;
}

export const QUESTION_POOL = [
  'What are the key points in the uploaded document?',
  'Summarize the main conclusions and recommendations.',
  'What specific data or statistics are mentioned?',
  'Explain the primary methodology used in this file.',
  'What are the main risks or limitations discussed?',
  'List the most important definitions or terms.',
  'What action items or next steps are suggested?',
  'Give me a concise executive summary.',
];

const PICK_COUNT = 4;

function pickQuestions(exclude?: string[]): string[] {
  const pool = exclude ? QUESTION_POOL.filter((q) => !exclude.includes(q)) : [...QUESTION_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, PICK_COUNT);
}

export const SuggestedQuestions: React.FC<SuggestedQuestionsProps> = ({ onSelect }) => {
  const [questions, setQuestions] = useState<string[]>(() => pickQuestions());
  const [round, setRound] = useState(0);

  const shuffle = () => {
    setQuestions((prev) => pickQuestions(prev));
    setRound((r) => r + 1);
  };

  return (
    <div className="relative mt-8 w-full max-w-2xl">
      <div className="flex items-center justify-center gap-2 mb-3">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          <Sparkles className="w-3 h-3 text-clay" />
          <span>Suggested questions</span>
        </span>
        <button
          onClick={shuffle}
          className="group inline-flex items-center gap-1 h-6 px-2 rounded-full border border-cream-300 bg-surface text-[10px] font-medium text-ink-muted hover:text-ink hover:border-cream-400 transition-colors"
          title="Show different suggestions"
        >
          <Shuffle className="w-3 h-3 text-clay transition-transform duration-300 group-hover:rotate-180" />
          <span>Shuffle</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {questions.map((q, idx) => (
          <button
            key={`${round}-${q}`}
            onClick={() => onSelect(q)}
            style={{ animationDelay: `${idx * 50}ms` }}
            className="group flex items-start gap-2.5 p-3.5 rounded-xl bg-surface border border-cream-300 hover:border-clay/40 hover:shadow-soft hover:-translate-y-0.5 text-left text-xs text-ink-soft hover:text-ink transition-all duration-200 animate-fade-in"
          >
            <span className="leading-relaxed flex-1">{q}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-ink-faint group-hover:text-clay shrink-0 mt-0.5 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        ))}
      </div>
    </div>
  );
};
