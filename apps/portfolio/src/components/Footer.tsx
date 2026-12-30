import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, Heart } from 'lucide-react';

const Footer: React.FC = () => {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const year = new Date().getFullYear();

  return (
    <footer className="relative py-10 border-t border-white/[0.06]">
      <div className="section-container">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <span className="gradient-text font-bold">Ahmad Eliwi</span>
            <span>·</span>
            <span>Built with React, TypeScript & Firebase</span>
            <span>·</span>
            <span>{year}</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Made with</span>
            <Heart size={12} className="text-purple-400 fill-purple-400" />
            <span>in Damascus</span>
          </div>

          <motion.button
            onClick={scrollToTop}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Back to top"
            className="p-3 glass-card hover:border-accent-indigo/30 text-text-secondary hover:text-accent-indigo transition-all"
          >
            <ArrowUp size={18} />
          </motion.button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
