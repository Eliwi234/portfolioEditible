import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  id?: string;
  disabled?: boolean;
}

const Select: React.FC<SelectProps> = ({ value, onChange, options, placeholder = 'Select...', id, disabled }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selectedLabel = options.find((o) => o.value === value)?.label ?? placeholder;

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative w-full" id={id}>
      {/* Trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className={`
          w-full flex items-center justify-between
          px-4 py-2.5 text-sm rounded-xl
          bg-white/5 border transition-all
          ${open
            ? 'border-accent-indigo bg-white/10 text-text-primary'
            : 'border-[rgba(99,102,241,0.2)] text-text-primary hover:border-accent-indigo/50 hover:bg-white/8'
          }
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        <span className={value ? 'text-text-primary' : 'text-[#64748b]'}>{selectedLabel}</span>
        <ChevronDown
          size={16}
          className={`text-accent-indigo flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          className="absolute z-50 w-full mt-1.5 rounded-xl overflow-hidden shadow-2xl"
          style={{ background: '#1a1a2e', border: '1px solid rgba(99,102,241,0.25)' }}
        >
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className={`
                w-full text-left px-4 py-2.5 text-sm transition-all
                ${opt.value === value
                  ? 'bg-accent-indigo/20 text-accent-indigo font-medium'
                  : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
                }
              `}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Select;
