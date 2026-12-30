import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FolderKanban, Globe, Wrench, MessageSquare, Plus, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getAllProjects } from '@portfolio/shared/firebase';
import { getSkills } from '@portfolio/shared/firebase';
import { getMessages } from '@portfolio/shared/firebase';
import type { Message } from '@portfolio/shared/types';

const StatCard: React.FC<{
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  delay: number;
}> = ({ label, value, icon, color, delay }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl p-6 hover:border-[rgba(99,102,241,0.3)] transition-all duration-300 hover:shadow-glow-card group"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-text-secondary text-sm font-medium">{label}</p>
          <p className={`text-4xl font-bold mt-2 ${color}`}>{count}</p>
        </div>
        <div className={`p-3 rounded-xl bg-white/5 ${color} group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
};

const OverviewPage: React.FC = () => {
  const [stats, setStats] = useState({ total: 0, published: 0, skills: 0, messages: 0 });
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [projects, skills, msgs] = await Promise.all([
          getAllProjects(),
          getSkills(),
          getMessages(),
        ]);
        setStats({
          total: projects.length,
          published: projects.filter((p) => p.isPublished).length,
          skills: skills.length,
          messages: msgs.length,
        });
        setMessages(msgs.slice(0, 5));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-2xl font-bold text-text-primary">Overview</h1>
        <p className="text-text-secondary text-sm mt-1">
          Welcome back! Here's what's happening with your portfolio.
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Projects" value={stats.total} icon={<FolderKanban size={20} />} color="text-accent-indigo" delay={0.1} />
        <StatCard label="Published" value={stats.published} icon={<Globe size={20} />} color="text-accent-cyan" delay={0.2} />
        <StatCard label="Skills" value={stats.skills} icon={<Wrench size={20} />} color="text-accent-purple" delay={0.3} />
        <StatCard label="Messages" value={stats.messages} icon={<MessageSquare size={20} />} color="text-emerald-400" delay={0.4} />
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl p-6"
      >
        <h2 className="text-lg font-semibold text-text-primary mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Add Project', to: '/projects/new', color: 'bg-accent-indigo' },
            { label: 'Add Skill', to: '/skills', color: 'bg-accent-cyan' },
            { label: 'Add Experience', to: '/experience', color: 'bg-accent-purple' },
            { label: 'Edit Profile', to: '/profile', color: 'bg-emerald-500' },
          ].map(({ label, to, color }) => (
            <Link key={to} to={to}>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={`flex items-center gap-2 px-4 py-2.5 ${color} text-white text-sm font-medium rounded-xl transition-opacity hover:opacity-90`}
              >
                <Plus size={15} />
                {label}
              </motion.button>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Recent Messages */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-text-primary">Recent Messages</h2>
          <Link to="/messages" className="text-sm text-accent-indigo hover:text-accent-cyan flex items-center gap-1 transition-colors">
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <p className="text-text-secondary text-sm text-center py-8">No messages yet</p>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${
                  msg.read
                    ? 'bg-white/3 border-white/5'
                    : 'bg-accent-indigo/5 border-accent-indigo/20'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent-indigo to-accent-cyan flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {msg.name[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-text-primary">{msg.name}</span>
                    {!msg.read && (
                      <span className="w-2 h-2 bg-accent-cyan rounded-full" />
                    )}
                  </div>
                  <p className="text-xs text-text-secondary mt-0.5 truncate">{msg.message}</p>
                  <p className="text-xs text-text-muted mt-1">{msg.email}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default OverviewPage;
