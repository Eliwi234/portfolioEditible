import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Github, Linkedin, Mail, Download, ChevronDown } from 'lucide-react';
import { getProfile } from '@portfolio/shared/firebase';
import { DEFAULT_PROFILE } from '@portfolio/shared';
import type { Profile } from '@portfolio/shared/types';
import ImageWithShimmer from '../components/ImageWithShimmer';

const ROLES = ['Front-End Developer', 'React Developer', 'Flutter Developer', 'Software Engineer'];

const TypewriterText: React.FC = () => {
  const [roleIdx, setRoleIdx] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const role = ROLES[roleIdx];
    let timeout: ReturnType<typeof setTimeout>;

    if (!deleting && text === role) {
      timeout = setTimeout(() => setDeleting(true), 2000);
    } else if (deleting && text === '') {
      setDeleting(false);
      setRoleIdx((i) => (i + 1) % ROLES.length);
    } else {
      timeout = setTimeout(() => {
        setText(deleting ? text.slice(0, -1) : role.slice(0, text.length + 1));
      }, deleting ? 50 : 80);
    }

    return () => clearTimeout(timeout);
  }, [text, deleting, roleIdx]);

  return (
    <span className="gradient-text font-mono">
      {text}
      <span className="animate-pulse text-accent-cyan">|</span>
    </span>
  );
};

// Animated particles background
const ParticleCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Array<{ x: number; y: number; vx: number; vy: number; r: number; alpha: number }> = [];

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.4 + 0.1,
      });
    }

    let animId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 102, 241, ${p.alpha})`;
        ctx.fill();
      });

      // Draw connections
      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach((b) => {
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });

      animId = requestAnimationFrame(animate);
    };
    animate();

    const onResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
};

const HeroSection: React.FC = () => {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    getProfile().then((p) => {
      if (p) setProfile(p);
    }).catch(() => {});
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
  };

  const showAvatar = profile.avatarUrl && !avatarError;

  return (
    <section id="hero" className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background elements */}
      <ParticleCanvas />
      <div className="absolute inset-0 bg-gradient-radial from-accent-indigo/10 via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-accent-cyan/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-accent-indigo/5 rounded-full blur-3xl pointer-events-none" />

      <div className="section-container w-full relative z-10 py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            <motion.div variants={itemVariants}>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-indigo/10 border border-accent-indigo/20 text-accent-indigo text-sm font-medium">
                <span className="w-2 h-2 bg-accent-cyan rounded-full animate-pulse" />
                Available for opportunities
              </span>
            </motion.div>

            <motion.h1 variants={itemVariants} className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight">
              <span className="text-text-secondary text-3xl sm:text-4xl font-medium block mb-2">Hi, I'm</span>
              <span className="gradient-text">{profile.name.split(' ')[0]}</span>
              <br />
              <span className="text-text-primary">{profile.name.split(' ').slice(1).join(' ')}</span>
            </motion.h1>

            <motion.div variants={itemVariants} className="text-2xl sm:text-3xl font-semibold text-text-secondary h-10">
              <TypewriterText />
            </motion.div>

            <motion.p variants={itemVariants} className="text-text-secondary leading-relaxed max-w-lg">
              {profile.bio}
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
              <a href="#projects" onClick={(e) => { e.preventDefault(); document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }); }}>
                <button className="btn-primary">View Projects</button>
              </a>
              {profile.cvUrl ? (
                <a href={profile.cvUrl} target="_blank" rel="noreferrer" aria-label="Download CV">
                  <button className="btn-outline">
                    <Download size={16} />
                    Download CV
                  </button>
                </a>
              ) : (
                <button className="btn-outline" disabled aria-label="CV not available">
                  <Download size={16} />
                  Download CV
                </button>
              )}
            </motion.div>

            <motion.div variants={itemVariants} className="flex items-center gap-4">
              <a
                href={profile.github}
                target="_blank" rel="noreferrer" aria-label="GitHub"
                className="p-3 rounded-xl glass-card hover:border-accent-indigo/30 text-text-secondary hover:text-accent-indigo transition-all"
              >
                <Github size={20} />
              </a>
              {profile.linkedin && (
                <a
                  href={profile.linkedin}
                  target="_blank" rel="noreferrer" aria-label="LinkedIn"
                  className="p-3 rounded-xl glass-card hover:border-accent-cyan/30 text-text-secondary hover:text-accent-cyan transition-all"
                >
                  <Linkedin size={20} />
                </a>
              )}
              <a
                href={`mailto:${profile.email}`}
                aria-label="Email"
                className="p-3 rounded-xl glass-card hover:border-accent-indigo/30 text-text-secondary hover:text-accent-indigo transition-all"
              >
                <Mail size={20} />
              </a>
            </motion.div>
          </motion.div>

          {/* Avatar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
            className="flex justify-center lg:justify-end"
          >
            <div className="relative">
              {/* Outer rings */}
              <div className="absolute inset-[-12px] rounded-full border-2 border-accent-indigo/30 animate-spin" style={{ animationDuration: '12s' }} />
              <div className="absolute inset-[-24px] rounded-full border border-accent-cyan/15 animate-spin" style={{ animationDuration: '20s', animationDirection: 'reverse' }} />

              {/* Avatar container */}
              <div className="relative w-64 h-64 sm:w-80 sm:h-80">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-accent-indigo via-accent-purple to-accent-cyan p-1 animate-pulse-ring">
                  <div className="w-full h-full rounded-full bg-[#0a0a0f] flex items-center justify-center overflow-hidden">
                    {showAvatar ? (
                      /* Real avatar from Firebase Storage */
                      <ImageWithShimmer
                        src={profile.avatarUrl}
                        alt={profile.name}
                        onError={() => setAvatarError(true)}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      /* Fallback: gradient initials */
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-accent-indigo/40 via-accent-purple/20 to-accent-cyan/40 flex items-center justify-center">
                        <span className="text-7xl font-black gradient-text">
                          {profile.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Floating badges */}
                <motion.div
                  animate={{ y: [-8, 8, -8] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -top-4 -right-4 glass-card px-3 py-2 flex items-center gap-2 rounded-xl border border-accent-cyan/30"
                >
                  <span className="text-lg">📱</span>
                  <span className="text-xs font-medium text-text-primary">Flutter Dev</span>
                </motion.div>

                <motion.div
                  animate={{ y: [8, -8, 8] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -bottom-4 -left-4 glass-card px-3 py-2 flex items-center gap-2 rounded-xl border border-accent-indigo/30"
                >
                  <span className="text-lg">⚛️</span>
                  <span className="text-xs font-medium text-text-primary">React Dev</span>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-xs text-text-muted">Scroll down</span>
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
            <ChevronDown size={20} className="text-text-muted" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
