import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, MapPin, Linkedin, Send, MessageCircle, CheckCircle, ArrowRight, AlertCircle } from 'lucide-react';
import Card from './ui/Card';
import ProfileCard from './ui/ProfileCard';
import { useTheme } from '@/context/ThemeContext';
import Reveal from './ui/Reveal';
import SectionHeading from './ui/SectionHeading';

const contactInfo = [
  {
    icon: Mail,
    label: 'Email',
    value: 'tanishqshinde295@gmail.com',
    href: 'mailto:tanishqshinde295@gmail.com',
    description: 'Drop me a line anytime',
  },
  {
    icon: MapPin,
    label: 'Location',
    value: 'Pune, Maharashtra',
    description: 'India · Remote-ready',
  },
  {
    icon: Linkedin,
    label: 'LinkedIn',
    value: 'Connect with me',
    href: 'https://www.linkedin.com/in/tanishq-shinde977',
    description: 'Professional network',
  },
];

const emailHref = contactInfo.find((c) => c.label === 'Email')?.href ?? '';

const iconTile = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent';
const surface =
  'rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60';
const inputClass =
  'w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 placeholder-zinc-500 transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder-zinc-500';
const labelClass = 'mb-2 block text-sm font-medium text-zinc-900 dark:text-white';

const ContactSection: React.FC = () => {
  const { theme } = useTheme();
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    const FORMSPREE_ID = import.meta.env.VITE_FORMSPREE_ID;

    if (!FORMSPREE_ID) {
      setError('Form service not configured');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitted(true);
        setFormData({ name: '', email: '', subject: '', message: '' });
        setTimeout(() => setSubmitted(false), 5000);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Something went wrong.');
    }

    setIsSubmitting(false);
  };

  return (
    <section id="contact" className="py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="06"
          eyebrow="Contact"
          title="Let's Connect"
          description="Ready to collaborate on your next project? Let's discuss how we can work together to bring your ideas to life."
        />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Profile card + contact details */}
          <Reveal className="space-y-6 lg:col-span-5">
            <ProfileCard
              theme={theme}
              avatarUrl="/profile.jpeg"
              miniAvatarUrl="/logo.webp"
              name="Tanishq Shinde"
              title="Associate Data Engineer · CertifyOS"
              handle="Tanishq-789"
              status="Replies within 24h"
              statusColor="#10b981"
              contactText="Email me"
              onContactClick={() => {
                window.location.href = emailHref;
              }}
              intro={false}
              className="mx-auto lg:mx-0"
            />

            <ul className={`mx-auto max-w-[340px] divide-y divide-zinc-200 overflow-hidden lg:mx-0 lg:max-w-none dark:divide-zinc-800 ${surface}`}>
              {contactInfo.map((item) => {
                const body = (
                  <>
                    <div className={iconTile}>
                      <item.icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">{item.label}</p>
                      {/* zero-width space after '@' lets long emails wrap there instead of mid-word */}
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">{item.value.replace('@', '@\u200b')}</p>
                      <p className="text-sm text-zinc-500">{item.description}</p>
                    </div>
                  </>
                );
                return (
                  <li key={item.label}>
                    {item.href ? (
                      <a
                        href={item.href}
                        target={item.href.startsWith('http') ? '_blank' : undefined}
                        rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="group flex items-center gap-4 p-4 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900"
                      >
                        {body}
                        <ArrowRight
                          className="h-5 w-5 text-zinc-400 transition-all group-hover:translate-x-1 group-hover:text-accent"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <div className="flex items-center gap-4 p-4">{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>

          {/* Intro + form */}
          <Reveal delay={0.08} className="space-y-6 lg:col-span-7">
            <div>
              <h3 className="mb-3 text-2xl font-bold text-zinc-900 dark:text-white">Get In Touch</h3>
              <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
                I'm always open to discussing new opportunities, innovative projects, and potential collaborations.
                Whether you have a project in mind or just want to connect, I'd love to hear from you.
              </p>
            </div>
            <Card>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-bold text-zinc-900 dark:text-white">Send Message</h3>
              </div>

              <div aria-live="polite">
                {submitted ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-12 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                      <CheckCircle className="h-8 w-8 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    </div>
                    <h4 className="mb-2 text-xl font-semibold text-zinc-900 dark:text-white">Message Sent Successfully!</h4>
                    <p className="text-zinc-600 dark:text-zinc-400">
                      Thank you for reaching out. I'll get back to you within 24 hours.
                    </p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label htmlFor="name" className={labelClass}>Full Name</label>
                        <input type="text" id="name" name="name" autoComplete="name" value={formData.name}
                          onChange={handleInputChange} required className={inputClass} placeholder="Your Name" />
                      </div>
                      <div>
                        <label htmlFor="email" className={labelClass}>Email Address</label>
                        <input type="email" id="email" name="email" autoComplete="email" value={formData.email}
                          onChange={handleInputChange} required className={inputClass} placeholder="your.email@example.com" />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="subject" className={labelClass}>Subject</label>
                      <input type="text" id="subject" name="subject" value={formData.subject}
                        onChange={handleInputChange} required className={inputClass} placeholder="What's this about?" />
                    </div>

                    <div>
                      <label htmlFor="message" className={labelClass}>Message</label>
                      <textarea id="message" name="message" rows={6} value={formData.message}
                        onChange={handleInputChange} required className={`${inputClass} resize-none`}
                        placeholder="Tell me about your project or just say hello!" />
                    </div>

                    {error && (
                      <p role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-8 py-4 font-semibold text-accent-fg shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-5 w-5" aria-hidden="true" />
                          <span>Send Message</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
