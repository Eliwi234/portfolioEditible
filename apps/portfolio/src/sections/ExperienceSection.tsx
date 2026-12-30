import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { getExperiences } from '@portfolio/shared/firebase';
import { DEFAULT_EXPERIENCES } from '@portfolio/shared';
import type { Experience } from '@portfolio/shared/types';

const TYPE_STYLES: Record<string, string> = {
  fulltime:   'bg-accent-cyan/20 text-accent-cyan border-accent-cyan/30',
  freelance:  'bg-accent-indigo/20 text-accent-indigo border-accent-indigo/30',
  internship: 'bg-accent-purple/20 text-accent-purple border-accent-purple/30',
  volunteer:  'bg-emerald-400/20 text-emerald-400 border-emerald-400/30',
};

const TYPE_LABELS: Record<string, string> = {
  fulltime: 'Full-time', freelance: 'Freelance', internship: 'Internship', volunteer: 'Volunteer',
};

const ExperienceSection: React.FC = () => {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading]         = useState(true);
  const [fetchError, setFetchError]   = useState('');
  const ref   = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  useEffect(() => {
    getExperiences()
      .then((data) => {
        setExperiences(data.length ? data : DEFAULT_EXPERIENCES);
        setLoading(false);
      })
      .catch(() => {
        setExperiences(DEFAULT_EXPERIENCES);
        setLoading(false);
      });
  }, []);

  return (
    <section id="experience" className="py-24">
      <div className="section-container">

        {/* Header — always visible, no opacity animation dependency */}
        <div ref={ref} className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-accent-cyan text-sm font-mono">// my journey</span>
            <h2 className="section-title mt-2">
              Work <span className="gradient-text">Experience</span>
            </h2>
          </motion.div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="text-accent-indigo animate-spin" />
          </div>
        )}

        {/* Error */}
        {!loading && fetchError && (
          <p className="text-center text-red-400 text-sm py-10">
            Failed to load experience data: {fetchError}
          </p>
        )}

        {/* Empty */}
        {!loading && !fetchError && experiences.length === 0 && (
          <p className="text-center text-text-muted text-sm py-10">
            No experience entries yet.
          </p>
        )}

        {/* Timeline */}
        {!loading && experiences.length > 0 && (
          <div className="relative max-w-3xl mx-auto">
            {/* Vertical line */}
            <motion.div
              initial={{ scaleY: 0 }}
              animate={inView ? { scaleY: 1 } : { scaleY: 0 }}
              transition={{ duration: 1.2, ease: 'easeInOut', delay: 0.3 }}
              style={{ transformOrigin: 'top' }}
              className="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-accent-indigo via-accent-cyan to-transparent hidden sm:block"
            />

            <div className="space-y-8">
              {experiences.map((exp, i) => (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.2, duration: 0.6 }}
                  className="relative sm:pl-20"
                >
                  {/* Timeline dot */}
                  <div className="absolute left-5 top-6 w-5 h-5 rounded-full bg-gradient-to-br from-accent-indigo to-accent-cyan hidden sm:flex items-center justify-center shadow-glow-indigo">
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </div>

                  {/* Card */}
                  <div className="glass-card-hover p-6 sm:p-7">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-text-primary">{exp.role}</h3>
                        <p className="text-accent-cyan font-semibold mt-0.5">{exp.company}</p>
                      </div>
                      <div className="flex flex-wrap gap-2 items-center">
                        <span className={`px-3 py-1 text-xs font-medium border rounded-lg ${TYPE_STYLES[exp.type] ?? 'bg-white/10 text-text-muted border-white/10'}`}>
                          {TYPE_LABELS[exp.type] ?? exp.type}
                        </span>
                        {exp.startDate && exp.startDate !== '—' && (
                          <span className="text-sm text-text-muted font-mono">
                            {exp.startDate} – {exp.endDate ?? 'Present'}
                          </span>
                        )}
                      </div>
                    </div>

                    {Array.isArray(exp.description) && (
                      <ul className="space-y-2 mb-5">
                        {exp.description.map((d, j) => (
                          <motion.li
                            key={j}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.2 + j * 0.05 + 0.3 }}
                            className="flex items-start gap-2 text-sm text-text-secondary"
                          >
                            <span className="text-accent-indigo mt-1 flex-shrink-0">▸</span>
                            {d}
                          </motion.li>
                        ))}
                      </ul>
                    )}

                    {Array.isArray(exp.techUsed) && (
                      <div className="flex flex-wrap gap-2">
                        {exp.techUsed.map((t) => (
                          <span key={t} className="tag-pill">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ExperienceSection;
