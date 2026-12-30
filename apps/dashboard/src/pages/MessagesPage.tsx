import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, MailOpen, Mail, ChevronDown, ChevronUp } from 'lucide-react';
import { getMessages, markMessageRead, deleteMessage } from '@portfolio/shared/firebase';
import type { Message } from '@portfolio/shared/types';
import toast from 'react-hot-toast';

const MessagesPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setMessages(await getMessages());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleExpand = async (msg: Message) => {
    if (expanded === msg.id) {
      setExpanded(null);
      return;
    }
    setExpanded(msg.id);
    if (!msg.read) {
      await markMessageRead(msg.id, true);
      setMessages((prev) => prev.map((m) => m.id === msg.id ? { ...m, read: true } : m));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMessage(id);
      toast.success('Message deleted');
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch {
      toast.error('Delete failed');
    }
  };

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Messages</h1>
        <p className="text-text-secondary text-sm mt-1">
          {messages.length} total · <span className="text-accent-cyan">{unreadCount} unread</span>
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-[#1a1a2e] rounded-xl animate-pulse" />)}</div>
      ) : messages.length === 0 ? (
        <div className="text-center py-16 text-text-secondary">
          <Mail size={48} className="mx-auto mb-3 opacity-30" />
          <p>No messages yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg, i) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`bg-[#1a1a2e] border rounded-2xl overflow-hidden transition-all ${
                msg.read ? 'border-[rgba(99,102,241,0.1)]' : 'border-accent-cyan/30'
              }`}
            >
              <div
                className="flex items-center gap-4 p-5 cursor-pointer hover:bg-white/3 transition-colors"
                onClick={() => handleExpand(msg)}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0 ${msg.read ? 'bg-white/10' : 'bg-gradient-to-br from-accent-indigo to-accent-cyan'}`}>
                  {msg.name[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-text-primary">{msg.name}</span>
                    {!msg.read && <span className="w-2 h-2 bg-accent-cyan rounded-full" />}
                  </div>
                  <p className="text-xs text-text-secondary mt-0.5">{msg.email}</p>
                  <p className="text-xs text-text-muted mt-0.5 truncate">{msg.message}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(msg.id); }}
                    className="p-2 rounded-lg hover:text-red-400 hover:bg-red-400/10 text-text-muted transition-all"
                  >
                    <Trash2 size={15} />
                  </button>
                  {expanded === msg.id ? <ChevronUp size={16} className="text-text-muted" /> : <ChevronDown size={16} className="text-text-muted" />}
                </div>
              </div>

              <AnimatePresence>
                {expanded === msg.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-[rgba(99,102,241,0.1)] overflow-hidden"
                  >
                    <div className="p-5">
                      <p className="text-sm text-text-primary leading-relaxed">{msg.message}</p>
                      <div className="flex items-center gap-4 mt-4">
                        <a href={`mailto:${msg.email}`} className="text-xs text-accent-cyan hover:text-accent-indigo transition-colors">Reply via email</a>
                        <button
                          onClick={() => markMessageRead(msg.id, !msg.read).then(load)}
                          className="text-xs text-text-muted hover:text-text-secondary flex items-center gap-1 transition-colors"
                        >
                          {msg.read ? <Mail size={12} /> : <MailOpen size={12} />}
                          Mark as {msg.read ? 'unread' : 'read'}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MessagesPage;
