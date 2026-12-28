import React, { type ReactNode } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import Card from './ui/Card';
import CountUp from './ui/CountUp';
import MilestoneTimeline, { type Milestone } from './ui/MilestoneTimeline';
import Reveal from './ui/Reveal';
import SectionHeading from './ui/SectionHeading';
import Tag from './ui/Tag';
import { cn } from '@/lib/utils';

/** Subtle emphasis for key phrases: brighter text with a faint accent underline. */
const Em = ({ children }: { children: ReactNode }) => (
  <span className="font-medium text-zinc-900 underline decoration-accent/40 decoration-2 underline-offset-4 dark:text-white">
    {children}
  </span>
);

const journey: Milestone[] = [
  { date: 'Nov 2022', title: 'Started BE, Computer Engineering', detail: 'Pune Institute of Computer Technology' },
  { date: 'Dec 2024', title: 'Intern, Iotiot.in', detail: 'Knowledge graphs and LLM fine-tuning' },
  { date: 'Jan 2026', title: 'Data Engineer Intern, CertifyOS', detail: 'Pipelines, orchestration and LLM evals' },
  { date: 'May 2026', title: 'Graduated', detail: 'BE Computer Engineering · CGPA\u00a09.11\u00a0/\u00a010' },
  { date: 'Jul 2026', title: 'Associate Data Engineer, CertifyOS', current: true },
];

const stats: { value: ReactNode; label: string; note?: string }[] = [
  { value: <CountUp to={9.11} decimals={2} duration={1.6} />, label: 'CGPA', note: 'out of 10' },
  { value: <CountUp to={1000} suffix="+" duration={1.6} />, label: 'LeetCode problems solved' },
  { value: <CountUp to={1868} duration={1.6} />, label: 'LeetCode rating' },
  { value: <CountUp to={3} duration={1} />, label: 'Open-source programs', note: 'SSoC · GSSoC · Hacktoberfest' },
];

interface Interest {
  title: string;
  idea: string;
  evidence: string;
  links: { label: string; href: string }[];
  tools: string[];
  wide?: boolean;
}

const interests: Interest[] = [
  {
    title: 'Data Engineering',
    idea: 'Turning raw data into datasets people can trust.',
    evidence: 'Airflow and dbt pipelines on Google Cloud at CertifyOS, with LLM-assisted data validation.',
    links: [{ label: 'Experience', href: '#experience' }],
    tools: ['Python', 'SQL', 'GCP', 'Airflow'],
    wide: true,
  },
  {
    title: 'AI & Machine Learning',
    idea: 'Models aimed at a specific, real problem.',
    evidence:
      'A skin-condition classifier with 95.6% accuracy across six conditions; GRPO + LoRA fine-tuning and Gemini-powered natural-language-to-SQL at Iotiot.in.',
    links: [
      { label: 'Projects', href: '#projects' },
      { label: 'Experience', href: '#experience' },
    ],
    tools: ['Python', 'TensorFlow'],
    wide: true,
  },
  {
    title: 'Backend Development',
    idea: 'Automation that does the repetitive work.',
    evidence: 'A wedding-planning backend: Python bots, WhatsApp messaging via Twilio and Selenium vendor scraping.',
    links: [{ label: 'Projects', href: '#projects' }],
    tools: ['FastAPI', 'MongoDB', 'Docker'],
  },
  {
    title: 'Full-Stack Development',
    idea: 'Taking an idea from database to interface.',
    evidence: 'Streamlit apps for both featured projects, and this portfolio, built with React and TypeScript.',
    links: [{ label: 'Projects', href: '#projects' }],
    tools: ['React', 'JavaScript'],
  },
  {
    title: 'Problem Solving',
    idea: 'Where my fundamentals come from.',
    evidence:
      '1000+ problems and a 1868 rating, top 3% in LeetCode Weekly Contest 455, and top 50 in the MotoGP Kaggle datathon.',
    links: [{ label: 'Achievements', href: '#achievements' }],
    tools: ['C++'],
  },
];

const glass =
  'rounded-3xl border border-zinc-200/80 bg-gradient-to-b from-white/80 to-white/40 backdrop-blur-xl dark:border-zinc-800/80 dark:from-zinc-900/70 dark:to-zinc-900/30';

const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* A + B: story and journey */}
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading
              index="01"
              eyebrow="About"
              title="I build software that learns from data — and the pipelines that keep that data honest."
            />

            <Reveal className="max-w-prose space-y-6 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              <p>
                I'm Tanishq — a Computer Engineering graduate from PICT, and an{' '}
                <Em>Associate Data Engineer at CertifyOS</Em>, where I build and maintain <Em>data pipelines</Em> with
                Apache Airflow, dbt, Python and SQL on Google Cloud, and use LLMs to validate the data they produce.
              </p>
              <p>
                My work so far has moved across the stack. I've trained a{' '}
                <Em>skin-condition classifier that reaches 95.6% accuracy</Em> across six conditions, built a{' '}
                <Em>brand knowledge graph in Neo4j</Em> with Gemini turning plain-English questions into SQL, and
                fine-tuned a small reasoning model with GRPO and LoRA. On the backend side, I built a wedding-planning
                automation system that handles guest messaging over WhatsApp and ranks vendors it scrapes with Selenium.
              </p>
              <p>
                I treat engineering problems the way I treat a hard LeetCode problem: understand the constraints, get a
                simple version working, test the edge cases, then optimise. I'd rather learn a tool by building something
                real with it than by reading about it.
              </p>
              <p className="text-zinc-800 dark:text-zinc-200">
                I want to become the kind of engineer who can take a system from raw data to a{' '}
                <Em>reliable, intelligent product</Em> — one that scales, and that people actually use.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={0.08} className="lg:sticky lg:top-24">
              <div className={cn(glass, 'p-6 sm:p-8')}>
                <h3 className="mb-6 font-mono text-xs uppercase tracking-[0.2em] text-accent">Journey</h3>
                <MilestoneTimeline items={journey} />
                <div className="mt-8 border-t border-zinc-200 pt-5 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
                  <p className="font-medium text-zinc-900 dark:text-white">BE in Computer Engineering</p>
                  <p>Pune Institute of Computer Technology</p>
                  <p>Savitribai Phule Pune University</p>
                  <p className="mt-2">
                    Nov 2022 – May 2026 <span aria-hidden="true" className="mx-1.5">·</span> CGPA{' '}
                    <span className="font-semibold text-accent">9.11</span>
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Pune, India
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* C: stats band */}
        <Reveal className="mt-16 md:mt-20">
          <dl className={cn(glass, 'grid grid-cols-2 overflow-hidden lg:grid-cols-4')}>
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                className={cn(
                  'flex flex-col gap-1 p-5 sm:p-7',
                  'border-zinc-200 dark:border-zinc-800',
                  i % 2 === 1 && 'border-l',
                  i >= 2 && 'border-t lg:border-t-0',
                  i === 2 && 'lg:border-l'
                )}
              >
                <dt className="text-sm text-zinc-600 dark:text-zinc-400">
                  {stat.label}
                  {stat.note && <span className="mt-0.5 block text-xs text-zinc-500">{stat.note}</span>}
                </dt>
                <dd className="order-first font-display text-4xl font-bold tabular-nums text-zinc-900 dark:text-white sm:text-5xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {/* D: engineering interests */}
        <div className="mt-16 md:mt-20">
          <Reveal>
            <h3 className="mb-8 text-2xl font-bold text-zinc-900 dark:text-white">What I like building</h3>
          </Reveal>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            {interests.map((interest, i) => (
              <Reveal
                key={interest.title}
                delay={(i % 3) * 0.06}
                className={cn(
                  'h-full',
                  interest.wide ? 'lg:col-span-3' : 'lg:col-span-2',
                  i === interests.length - 1 && 'md:col-span-2 lg:col-span-2'
                )}
              >
                <Card className="flex h-full flex-col p-6">
                  <p className="font-mono text-xs text-zinc-500 dark:text-zinc-500">0{i + 1}</p>
                  <h4 className="mt-2 text-xl font-bold text-zinc-900 dark:text-white">{interest.title}</h4>
                  <p className="mt-1 text-zinc-800 dark:text-zinc-200">{interest.idea}</p>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{interest.evidence}</p>

                  <div className="mt-auto space-y-4 pt-5">
                    {interest.tools.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {interest.tools.map((tool) => (
                        <Tag key={tool} className="px-2.5 py-0.5 text-xs">
                          {tool}
                        </Tag>
                      ))}
                    </div>
                    )}
                    <div className="flex gap-4">
                      {interest.links.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          className="inline-flex items-center gap-0.5 text-sm font-medium text-accent hover:underline"
                        >
                          {link.label}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
