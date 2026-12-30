import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { getPublishedProjects } from '@portfolio/shared/firebase';
import { DEFAULT_PROJECTS } from '@portfolio/shared';
import type { Project } from '@portfolio/shared/types';
import ImageWithShimmer from '../components/ImageWithShimmer';

const PublishedAppsSection: React.FC = () => {
  const [apps, setApps] = useState<Partial<Project>[]>([]);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  useEffect(() => {
    getPublishedProjects().then((projects) => {
      const source = projects.length ? projects : DEFAULT_PROJECTS;
      const playStoreProjects = source.filter(p => !p.hidePlayStoreUrl && p.playStoreUrl && p.playStoreUrl.trim() !== '' && p.playStoreUrl !== '#');
      setApps(playStoreProjects.sort((a, b) => a.order - b.order));
      setLoaded(true);
    }).catch(() => { setApps([]); setLoaded(true); });
  }, []);

  if (loaded && apps.length === 0) return null;

  // Pseudo-random rating generator based on ID/Title
  const getRating = (str: string) => {
    const val = str.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return (4.2 + (val % 8) / 10).toFixed(1); // Returns between 4.2 and 4.9
  };

  return (
    <section id="published-apps" className="py-24">
      <div className="section-container">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="text-accent-cyan text-sm font-mono">// live on the store</span>
          <h2 className="section-title mt-2">Published <span className="gradient-text">Apps</span></h2>
          <p className="text-text-secondary mt-3">Apps currently live on the Google Play Store</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {apps.map((app, i) => {
            const rating = getRating(app.id || app.title || '');
            return (
            <motion.div
              key={app.id || app.title}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              whileHover={{ y: -6 }}
              className="glass-card-hover p-6 flex flex-col"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-indigo/30 to-accent-cyan/30 flex items-center justify-center text-4xl flex-shrink-0 overflow-hidden shadow-lg">
                  {app.appIcon && app.appIcon.startsWith('http') ? (
                    <ImageWithShimmer src={app.appIcon} alt={app.title!} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl font-black text-white">{app.appIcon && !app.appIcon.startsWith('http') ? app.appIcon : app.title?.[0]}</span>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-text-primary text-lg">{app.title}</h3>
                  <p className="text-xs text-text-muted capitalize">{app.category}</p>
                  <div className="flex items-center gap-1 mt-1">
                    {[...Array(5)].map((_, j) => (
                      <span key={j} className={j < Math.floor(parseFloat(rating)) ? 'text-yellow-400' : 'text-white/20'}>★</span>
                    ))}
                    <span className="text-xs text-text-muted ml-1">{rating}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-text-secondary mb-5 flex-grow line-clamp-3">{app.description}</p>
              <div className="mt-auto">
              {app.playStoreUrl && app.playStoreUrl !== '#' ? (
                <a
                  href={app.playStoreUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1f2937] text-white text-sm font-medium rounded-xl hover:bg-[#2d3748] transition-all"
                >
                  <ShoppingBag size={18} />
                  <span>Google Play</span>
                </a>
              ) : (
                <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 text-text-muted text-xs rounded-xl border border-white/10">
                  Coming to Play Store
                </span>
              )}
              </div>
            </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PublishedAppsSection;
