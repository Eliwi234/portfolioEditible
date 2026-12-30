import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Send, Mail, Phone, MapPin, Github, Linkedin, CheckCircle, Loader2 } from 'lucide-react';
import { sendMessage, getProfile } from '@portfolio/shared/firebase';
import { DEFAULT_PROFILE } from '@portfolio/shared';
import type { Profile } from '@portfolio/shared/types';
import toast from 'react-hot-toast';

const schema = z.object({
  name:    z.string().min(2, 'Name must be at least 2 characters'),
  email:   z.string().email('Enter a valid email'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});
type FormData = z.infer<typeof schema>;

const ContactSection: React.FC = () => {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [sent, setSent] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  useEffect(() => {
    getProfile().then((p) => { if (p) setProfile(p); }).catch(() => {});
  }, []);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await sendMessage(data);
      setSent(true);
      reset();
      toast.success("Message sent! I'll get back to you soon.");
      setTimeout(() => setSent(false), 5000);
    } catch {
      toast.error('Failed to send message. Try again.');
    }
  };

  const email    = profile.email;
  const phone    = profile.phone;
  const location = profile.location;
  const github   = profile.github;
  const linkedin = profile.linkedin;

  const CONTACT_ITEMS = [
    { icon: Mail,   label: 'Email',    value: email,    href: `mailto:${email}` },
    { icon: Phone,  label: 'Phone',    value: phone,    href: `tel:${phone.replace(/\s/g, '')}` },
    { icon: MapPin, label: 'Location', value: location, href: '#' },
  ];

  return (
    <section id="contact" className="py-24">
      <div className="section-container">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-accent-cyan text-sm font-mono">// let's connect</span>
          <h2 className="section-title mt-2">Get In <span className="gradient-text">Touch</span></h2>
          <p className="text-text-secondary mt-3 max-w-xl mx-auto">
            Have a project in mind? Let's build something amazing together.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Left: Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="space-y-6"
          >
            <p className="text-text-secondary leading-relaxed">
              I'm always open to discussing new projects, creative ideas, or opportunities to be part of something great.
              Don't hesitate to reach out!
            </p>

            {CONTACT_ITEMS.map(({ icon: Icon, label, value, href }) => (
              <a key={label} href={href} className="flex items-center gap-4 glass-card-hover p-4 group">
                <div className="p-3 bg-accent-indigo/10 rounded-xl group-hover:bg-accent-indigo/20 transition-colors">
                  <Icon size={20} className="text-accent-indigo" />
                </div>
                <div>
                  <p className="text-xs text-text-muted font-medium">{label}</p>
                  <p className="text-sm text-text-primary font-medium mt-0.5">{value}</p>
                </div>
              </a>
            ))}

            {/* Social Links */}
            <div className="flex gap-3 pt-2">
              {[
                { href: github,   icon: Github,   label: 'GitHub' },
                ...(linkedin ? [{ href: linkedin, icon: Linkedin, label: 'LinkedIn' }] : []),
              ].map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex items-center gap-2 px-4 py-2.5 glass-card-hover text-text-secondary hover:text-text-primary transition-all text-sm font-medium"
                >
                  <Icon size={16} />
                  {label}
                </a>
              ))}
            </div>
          </motion.div>

          {/* Right: Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            {sent ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="glass-card p-10 flex flex-col items-center justify-center gap-4 text-center h-full min-h-[300px]"
              >
                <CheckCircle size={56} className="text-emerald-400" />
                <h3 className="text-xl font-bold text-text-primary">Message Sent!</h3>
                <p className="text-text-secondary text-sm">I'll get back to you as soon as possible.</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="glass-card p-6 space-y-5">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-text-secondary mb-2">Name</label>
                  <input
                    id="contact-name"
                    {...register('name')}
                    placeholder="Your name"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-text-primary placeholder-[#64748b] focus:outline-none focus:border-accent-indigo transition-all text-sm"
                  />
                  {errors.name && <p className="text-red-400 text-xs mt-1.5">{errors.name.message}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-text-secondary mb-2">Email</label>
                  <input
                    id="contact-email"
                    {...register('email')}
                    type="email"
                    placeholder="your@email.com"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-text-primary placeholder-[#64748b] focus:outline-none focus:border-accent-indigo transition-all text-sm"
                  />
                  {errors.email && <p className="text-red-400 text-xs mt-1.5">{errors.email.message}</p>}
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-text-secondary mb-2">Message</label>
                  <textarea
                    id="contact-message"
                    {...register('message')}
                    rows={5}
                    placeholder="Tell me about your project..."
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-text-primary placeholder-[#64748b] focus:outline-none focus:border-accent-indigo transition-all text-sm resize-none"
                  />
                  {errors.message && <p className="text-red-400 text-xs mt-1.5">{errors.message.message}</p>}
                </div>

                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <><Send size={18} />Send Message</>}
                </motion.button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
