import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { GraduationCap, MapPin, Languages } from 'lucide-react';
import { getProfile } from '@portfolio/shared/firebase';
import { DEFAULT_PROFILE, DEFAULT_SKILLS } from '@portfolio/shared';
import type { Profile } from '@portfolio/shared/types';

const Counter: React.FC<{ target: number; label: string; suffix?: string }> = ({ target, label, suffix = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 2000;
    const steps = 60;
    const step = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(current));
    }, duration / steps);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <div ref={ref} className="text-center">
      <p className="text-4xl font-black gradient-text">{count}{suffix}</p>
      <p className="text-sm text-text-secondary mt-1 font-medium">{label}</p>
    </div>
  );
};

const AboutSection: React.FC = () => {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  useEffect(() => {
    getProfile().then((p) => { if (p) setProfile(p); }).catch(() => {});
  }, []);

  const variants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
  };

  const projectsBuilt = profile.projectsBuilt ?? DEFAULT_PROFILE.projectsBuilt ?? 10;
  const skillsCount   = DEFAULT_SKILLS.length;
  const rolesCount    = 5;

  return (
    <section id="about" className="py-24">
      <div className="section-container">
        <motion.div
          ref={ref}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
          className="grid lg:grid-cols-2 gap-12 items-start"
        >
          {/* Left: Text */}
          <div className="space-y-6">
            <motion.div variants={variants}>
              <span className="text-accent-cyan text-sm font-mono font-medium">// about me</span>
              <h2 className="section-title mt-2">Who I <span className="gradient-text">Am</span></h2>
            </motion.div>

            <motion.p variants={variants} className="text-text-secondary leading-relaxed">
              {profile.bio}
            </motion.p>

            {/* Education Card */}
            <motion.div variants={variants} className="glass-card p-5">
              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-accent-indigo/10 rounded-xl">
                  <GraduationCap size={22} className="text-accent-indigo" />
                </div>
                <div>
                  <p className="font-semibold text-text-primary">
                    {profile.university ?? DEFAULT_PROFILE.university}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {profile.universityDegree ?? DEFAULT_PROFILE.universityDegree}
                  </p>
                  <p className="text-sm text-accent-cyan font-mono mt-0.5">
                    {profile.universityYear ?? DEFAULT_PROFILE.universityYear}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div variants={variants} className="flex flex-wrap gap-4">
              {profile.location && (
                <div className="glass-card px-4 py-3 flex items-center gap-2">
                  <MapPin size={16} className="text-accent-cyan" />
                  <span className="text-sm text-text-secondary">{profile.location}</span>
                </div>
              )}
              {profile.languages && (
                <div className="glass-card px-4 py-3 flex items-center gap-2">
                  <Languages size={16} className="text-accent-indigo" />
                  <span className="text-sm text-text-secondary">{profile.languages}</span>
                </div>
              )}
            </motion.div>
          </div>

          {/* Right: Stats + Values */}
          <div className="space-y-6">
            <motion.div variants={variants} className="glass-card p-8">
              <div className="grid grid-cols-3 gap-6">
                <Counter target={projectsBuilt} label="Projects Built" suffix="+" />
                <Counter target={skillsCount}   label="Technologies" />
                <Counter target={rolesCount}    label="Experience Roles" />
              </div>
            </motion.div>

            {[
              { title: 'Front-End Focus', desc: 'React and Flutter for web and cross-platform apps', icon: '⚛️' },
              { title: 'Full Project Work', desc: 'Laravel, FastAPI, and practical product features', icon: '🛠️' },
              { title: 'Solid Foundations', desc: 'Data structures, algorithms, and software engineering', icon: '🎓' },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                variants={variants}
                custom={i}
                className="glass-card-hover p-5 flex items-start gap-4 cursor-default"
              >
                <span className="text-2xl">{item.icon}</span>
                <div>
                  <h3 className="font-semibold text-text-primary">{item.title}</h3>
                  <p className="text-sm text-text-secondary mt-0.5">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;
