import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getSkills } from '@portfolio/shared/firebase';
import { DEFAULT_SKILLS } from '@portfolio/shared';
import type { Skill, SkillCategory } from '@portfolio/shared/types';

const CATEGORIES: SkillCategory[] = ['Web', 'Mobile', 'Backend', 'Database', 'Languages', 'Tools', 'State Management', 'Architecture', 'APIs'];

const LEVEL_STYLES: Record<string, string> = {
  Intermediate: 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20',
  Advanced:     'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/20',
  Expert:       'bg-accent-indigo/10 text-accent-indigo border-accent-indigo/20',
};

const SkillsSection: React.FC = () => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('Web');

  useEffect(() => {
    getSkills()
      .then((data) => { setSkills(data.length ? data : DEFAULT_SKILLS); setLoading(false); })
      .catch(() => { setSkills(DEFAULT_SKILLS); setLoading(false); });
  }, []);

  const visibleCategories = CATEGORIES.filter((cat) => skills.some((s) => s.category === cat));
  const filtered = skills.filter((s) => s.category === activeCategory);

  if (loading) return (
    <section id="skills" className="py-24">
      <div className="section-container flex justify-center">
        <div className="w-8 h-8 border-2 border-accent-indigo border-t-transparent rounded-full animate-spin" />
      </div>
    </section>
  );

  return (
    <section id="skills" className="py-24">
      <div className="section-container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="text-accent-cyan text-sm font-mono">// what I work with</span>
          <h2 className="section-title mt-2">
            Technical <span className="gradient-text">Skills</span>
          </h2>
          <p className="text-text-secondary mt-3 max-w-xl mx-auto">
            Technologies and tools I use to craft exceptional digital experiences
          </p>
        </motion.div>

        {/* Category Tabs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex flex-wrap justify-center gap-2 mb-10"
        >
          {visibleCategories.map((cat) => (
            <motion.button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeCategory === cat
                  ? 'bg-gradient-to-r from-accent-indigo to-accent-cyan text-white shadow-glow-indigo'
                  : 'glass-card text-text-secondary hover:text-text-primary'
              }`}
            >
              {cat}
            </motion.button>
          ))}
        </motion.div>

        {/* Skills Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3"
          >
            {filtered.map((skill, i) => (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
                whileHover={{ scale: 1.05, y: -4 }}
                className="glass-card-hover p-4 text-center cursor-default group"
              >
                <p className="font-semibold text-text-primary font-mono text-sm group-hover:text-accent-indigo transition-colors">
                  {skill.name}
                </p>
                <span className={`inline-block mt-2 px-2 py-0.5 text-[10px] font-medium border rounded-md ${LEVEL_STYLES[skill.level]}`}>
                  {skill.level}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

export default SkillsSection;
