import React from 'react';
import { Trophy, Medal, Award, ExternalLink, Code, GraduationCap, Star, ScrollText, ArrowRight, BookOpen, FileText } from 'lucide-react';
import Card from './ui/Card';
import Reveal from './ui/Reveal';
import SectionHeading from './ui/SectionHeading';

const tones = {
  orange: {
    spotlight: '#f97316',
    icon: 'bg-orange-500/10 text-orange-700 dark:text-orange-400',
    badge: 'border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-900/60 dark:bg-orange-950/40 dark:text-orange-300',
  },
  amber: {
    spotlight: '#f59e0b',
    icon: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    badge: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
  },
  green: {
    spotlight: '#22c55e',
    icon: 'bg-green-500/10 text-green-700 dark:text-green-400',
    badge: 'border-green-200 bg-green-50 text-green-800 dark:border-green-900/60 dark:bg-green-950/40 dark:text-green-300',
  },
  blue: {
    spotlight: '#3b82f6',
    icon: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
    badge: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300',
  },
  indigo: { spotlight: '#6366f1', icon: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400', badge: '' },
  violet: {
    spotlight: '#8b5cf6',
    icon: 'bg-violet-500/10 text-violet-700 dark:text-violet-400',
    badge: 'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900/60 dark:bg-violet-950/40 dark:text-violet-300',
  },
  rose: {
    spotlight: '#f43f5e',
    icon: 'bg-rose-500/10 text-rose-700 dark:text-rose-400',
    badge: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300',
  },
  cyan: { spotlight: '#06b6d4', icon: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400', badge: '' },
};

const achievements = [
  {
    title: 'LeetCode Scoring',
    description:
      'Consistently solved over 1000+ problems in one year, reaching a peak rating of 1868 — demonstrating strong problem-solving skills and coding consistency.',
    icon: Code,
    tone: tones.orange,
    stats: '1868 Rating • 1000+ Problems',
    link: 'https://leetcode.com/u/Tanishq7-77/',
  },
  {
    title: 'LeetCode Weekly Contest 455',
    description:
      'Ranked in the top 3% (776 out of 28,244) in a global competitive programming contest, solving algorithmic problems under time constraints.',
    icon: Trophy,
    tone: tones.amber,
    stats: 'Rank 776 / 28244',
    link: 'https://leetcode.com/contest/weekly-contest-455/',
  },
  {
    title: 'Top 50 Finalist – MotoGP Burnout 2025 (IEEE MUJ)',
    description:
      'Built a high-performance ML model for predicting MotoGP lap times with a standout RMSE of 5.06 — ranked #46 globally among 1000+ data scientists.',
    icon: GraduationCap,
    tone: tones.green,
    stats: 'Rank: 46',
    link: 'https://www.kaggle.com/competitions/burnout-datathon-ieeecsmuj/leaderboard',
  },
  {
    title: 'Clash Credence – PICT IEEE Student Branch',
    description:
      'Secured Runner-Up position in a multi-round competitive programming + tech quiz event — demonstrating quick thinking and deep technical knowledge.',
    icon: Medal,
    tone: tones.blue,
    stats: 'Runner Up',
    link: 'https://www.linkedin.com/posts/tanishq-shinde977_delighted-to-share-my-latest-progress-activity-7200106549439045633-ra8a?utm_source=share&utm_medium=member_desktop',
  },
];

const SELF = 'Tanishq Shinde';

const publications = [
  {
    title: 'Coreference Resolution for Marathi: Addressing Linguistic Complexity with Hypergraph Method',
    venue: '2025 IEEE Pune Section International Conference (PuneCon)',
    detail: 'Track 9 · Foundations of Intelligent Systems',
    authors: [SELF, 'Mansi Jangle', 'Misbah Bagwan', 'Dr. Sheetal Sonawane'],
    summary:
      'Works out when different words or pronouns in Marathi text refer to the same person or thing — hard for English-first models because word endings change heavily with grammar and pronouns are often dropped (pro-drop). Pairs grammar rules with a weighted hypergraph, IndicBERT embeddings, Stanza parsing and TF-IDF cross-sentence linking.',
    highlights: [
      '21.4% CoNLL F1 on real text (rule-based 6.9%, hypergraph-only 15.2%)',
      'Released Marathi-Coref-Gold: 9,994 sentences, 12,963 coreference pairs',
      '100% on easy and 67.3% on morphologically complex synthetic cases',
    ],
    tags: ['NLP', 'Hypergraphs', 'IndicBERT', 'Stanza', 'Low-resource languages'],
    link: { label: 'IEEE Xplore', href: 'https://ieeexplore.ieee.org/document/11378239/' },
    icon: FileText,
    tone: tones.violet,
  },
  {
    title: 'Intelligent Analysis of Legal Document using NLP',
    venue: '2026 International Conference on Emerging Technologies and Future Innovations (ETFI)',
    detail: 'February 2026 · DOI 10.1109/ETFI68128.2026.11484757',
    authors: [SELF, 'Mansi Jangle', 'Nilakshi Sonawane', 'Vaishnavi Madavi'],
    summary:
      'Statutes, contracts and court rulings are growing fast and rely on dense legal wording; keyword extraction and rule-based summarisation miss legal context. Examines how NLP can speed up contract review, legal research, chatbots and predictive analysis.',
    highlights: [
      'Domain-adapted Legal-BERT, LegalPro-BERT and RoBERTa beat general models on entity recognition, clause extraction and multi-label classification',
      'Summarisation shortens long files well but still struggles with complex legal arguments',
      'Open gaps: data privacy, bias from historical records, scarce labelled legal data',
    ],
    tags: ['NLP', 'Legal-BERT', 'RoBERTa', 'Text classification', 'Summarisation'],
    link: { label: 'DOI', href: 'https://doi.org/10.1109/ETFI68128.2026.11484757' },
    icon: FileText,
    tone: tones.rose,
  },
];

const certifications = [
  {
    title: 'Machine Learning Specialization by Andrew Ng',
    issuer: 'Coursera & Stanford University',
    description: 'Comprehensive specialization covering supervised learning, unsupervised learning, and best practices in ML',
    icon: Star,
    tone: tones.indigo,
    link: 'https://www.coursera.org/account/accomplishments/specialization/YUXDYDZLE8W1',
  },
  {
    title: 'Salesforce Certified AI Associate',
    issuer: 'Salesforce',
    description: 'Professional certification demonstrating proficiency in AI concepts and Salesforce AI technologies',
    icon: Award,
    tone: tones.cyan,
    link: 'https://www.linkedin.com/posts/tanishq-shinde977_certified-ai-associate-certificate-activity-7287810735458455553-gWA5?utm_source=share&utm_medium=member_desktop',
  },
];

const externalLink =
  'shrink-0 rounded-md p-1 text-zinc-500 transition-colors hover:text-accent dark:text-zinc-400';

const AchievementsSection: React.FC = () => {
  return (
    <section id="achievements" className="py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="05"
          eyebrow="Achievements"
          title="Achievements & Recognition"
          description="Recognition of excellence in research, competitive programming, academic performance, and professional development"
        />

        {/* Achievements */}
        <div className="mb-20">
          <h3 className="mb-8 flex items-center gap-3 text-2xl font-bold text-zinc-900 dark:text-white">
            <Trophy className="h-6 w-6 text-accent" aria-hidden="true" />
            Key Achievements
          </h3>

          <div className="grid md:grid-cols-2 gap-6">
            {achievements.map((achievement, index) => (
              <Reveal key={achievement.title} delay={(index % 2) * 0.08} className="h-full">
                <Card spotlightColor={achievement.tone.spotlight} className="h-full p-6">
                  <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${achievement.tone.icon}`}>
                    <achievement.icon className="h-6 w-6" aria-hidden="true" />
                  </div>

                  <div className="mb-3 flex items-start justify-between gap-3">
                    <h4 className="text-lg font-bold text-zinc-900 dark:text-white">{achievement.title}</h4>
                    <a
                      href={achievement.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${achievement.title} (opens in a new tab)`}
                      className={externalLink}
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>

                  <p className="mb-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{achievement.description}</p>

                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${achievement.tone.badge}`}
                  >
                    {achievement.stats}
                  </span>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Research publications */}
        <div className="mb-20">
          <h3 className="mb-8 flex items-center gap-3 text-2xl font-bold text-zinc-900 dark:text-white">
            <BookOpen className="h-6 w-6 text-accent" aria-hidden="true" />
            Research Publications
          </h3>

          <div className="grid gap-6">
            {publications.map((paper, index) => (
              <Reveal key={paper.title} delay={index * 0.08}>
                <Card spotlightColor={paper.tone.spotlight} className="p-6 md:p-8">
                  <article className="flex flex-col gap-5 md:flex-row md:gap-6">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${paper.tone.icon}`}>
                      <paper.icon className="h-6 w-6" aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <span className={`mb-3 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${paper.tone.badge}`}>
                        {paper.venue}
                      </span>
                      <h4 className="text-lg font-bold leading-snug text-zinc-900 dark:text-white md:text-xl">{paper.title}</h4>
                      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{paper.detail}</p>
                      <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                        {paper.authors.map((author, i) => (
                          <span key={author}>
                            {author === SELF ? (
                              <strong className="font-semibold text-zinc-900 dark:text-white">{author}</strong>
                            ) : (
                              author
                            )}
                            {i < paper.authors.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                      </p>

                      <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{paper.summary}</p>

                      <ul className="mt-4 space-y-2">
                        {paper.highlights.map((point) => (
                          <li key={point} className="flex gap-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                            {point}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                        <ul className="flex flex-wrap gap-2" aria-label="Topics">
                          {paper.tags.map((tag) => (
                            <li
                              key={tag}
                              className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                            >
                              {tag}
                            </li>
                          ))}
                        </ul>
                        <a
                          href={paper.link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition hover:underline"
                        >
                          {paper.link.label}
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      </div>
                    </div>
                  </article>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Certifications */}
        <div>
          <h3 className="mb-8 flex items-center gap-3 text-2xl font-bold text-zinc-900 dark:text-white">
            <ScrollText className="h-6 w-6 text-accent" aria-hidden="true" />
            Professional Certifications
          </h3>

          <div className="grid md:grid-cols-2 gap-6">
            {certifications.map((cert, index) => (
              <Reveal key={cert.title} delay={index * 0.08} className="h-full">
                <Card spotlightColor={cert.tone.spotlight} className="h-full p-6">
                  <div className="flex items-start gap-4">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${cert.tone.icon}`}>
                      <cert.icon className="h-6 w-6" aria-hidden="true" />
                    </div>

                    <div className="flex-1">
                      <div className="mb-2 flex items-start justify-between gap-3">
                        <h4 className="text-lg font-bold text-zinc-900 dark:text-white">{cert.title}</h4>
                        <a
                          href={cert.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${cert.title} credential (opens in a new tab)`}
                          className={externalLink}
                        >
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </div>
                      <p className="mb-2 text-sm font-medium text-accent">{cert.issuer}</p>
                      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{cert.description}</p>
                    </div>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <Reveal className="mt-16 text-center">
          <a
            href="#contact"
            className="group inline-flex items-center gap-2 rounded-full bg-accent px-8 py-4 font-semibold text-accent-fg shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <Trophy className="h-5 w-5" aria-hidden="true" />
            Let's Collaborate on Your Next Project
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </a>
        </Reveal>
      </div>
    </section>
  );
};

export default AchievementsSection;
