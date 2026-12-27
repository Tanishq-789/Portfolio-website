import React from 'react';
import { Briefcase, Calendar, MapPin, CheckCircle } from 'lucide-react';
import Card from './ui/Card';
import Reveal from './ui/Reveal';
import SectionHeading from './ui/SectionHeading';
import TechLogoRow from './ui/TechLogoRow';
import { cn } from '@/lib/utils';

interface Role {
  title: string;
  duration: string;
  current?: boolean;
  highlights: string[];
}

interface Company {
  company: string;
  location?: string;
  roles: Role[]; // newest first
  technologies: string[];
}

const experience: Company[] = [
  {
    company: 'CertifyOS',
    roles: [
      {
        title: 'Associate Data Engineer',
        duration: 'Jul 2026 - Present',
        current: true,
        highlights: [
          'Owned data pipelines end to end on GCP — from ingestion and modeling through orchestration, testing, deployment, and production monitoring.',
          'Design and maintain Apache Airflow DAGs in Python and SQL, turning raw source data into reliable, automated processing of downstream consumer friendly datasets.',
          'Build LLM-assisted validation and evaluation workflows that catch data-quality issues before they reach downstream consumers.',
          'Take pipelines from requirements to production, and keep them observable, documented, and easy for the team to extend.',
        ],
      },
      {
        title: 'Data Engineer Intern',
        duration: 'Jan 2026 - Jun 2026',
        highlights: [
          'Built and maintained data pipelines in Python and SQL, orchestrated with Apache Airflow on GCP.',
          'Developed dbt models and data tests to keep transformations versioned, tested, and reproducible.',
          'Prototyped LLM-assisted validation and evals to check pipeline outputs for accuracy and consistency.',
        ],
      },
    ],
    technologies: ['Python', 'SQL', 'Apache Airflow', 'dbt', 'GCP', 'LLM Evals'],
  },
  {
    company: 'Iotiot.in',
    location: 'Remote',
    roles: [
      {
        title: 'Intern',
        duration: '23rd Dec 2024 - 31st Mar 2025',
        highlights: [
          'Developed a multi-phase Brand Knowledge Graph System using JSON, SQLite, Neo4j, and D3.js; achieved 85% accuracy via Cypher.',
          'Integrated Gemini API for natural language to SQL conversion and structured result export.',
          'Built an LLM-based Reasoning Model using GRPO with LoRA adapters on unsloth/tinyllama-bnb-4bit; fine-tuned on Colab (T4 GPU, 4-bit quant).',
          'Employed HuggingFace, Unsloth, and RL to implement a GRPOTrainer pipeline for reward-based response generation.',
        ],
      },
    ],
    technologies: ['Python', 'Neo4j', 'SQLite', 'D3.js', 'Gemini API', 'HuggingFace', 'TensorFlow', 'LoRA', 'Unsloth', 'Google Colab'],
  },
];

const RoleBlock = ({ role, showTimeline, isLast }: { role: Role; showTimeline: boolean; isLast: boolean }) => (
  <li className={cn('relative', showTimeline && 'pl-7', !isLast && 'pb-8')}>
    {showTimeline && (
      <>
        {/* Timeline rail + node */}
        {!isLast && (
          <span className="absolute left-[5px] top-3 bottom-0 w-px bg-zinc-200 dark:bg-zinc-800" aria-hidden="true" />
        )}
        <span
          className={cn(
            'absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full border-2',
            role.current
              ? 'border-accent bg-accent'
              : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-950'
          )}
          aria-hidden="true"
        />
      </>
    )}

    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <h4 className="text-xl font-bold text-zinc-900 dark:text-white">{role.title}</h4>
      {role.current && (
        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
          Current
        </span>
      )}
    </div>
    <p className="mt-1 mb-4 flex items-center text-sm text-zinc-600 dark:text-zinc-400">
      <Calendar className="mr-2 h-4 w-4" aria-hidden="true" />
      {role.duration}
    </p>

    <ul className="space-y-3">
      {role.highlights.map((highlight) => (
        <li key={highlight} className="flex items-start gap-3">
          <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
          <p className="leading-relaxed text-zinc-700 dark:text-zinc-300">{highlight}</p>
        </li>
      ))}
    </ul>
  </li>
);

const ExperienceSection: React.FC = () => {
  return (
    <section id="experience" className="py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="02"
          eyebrow="Experience"
          title="Work Experience"
          description="Professional journey and key contributions across data engineering, AI, and machine learning"
        />

        <div className="max-w-4xl space-y-6 lg:space-y-8">
          {experience.map((job, index) => (
            <Reveal key={job.company} delay={index * 0.08}>
              <Card>
                {/* Company header */}
                <div className="mb-6 flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    <Briefcase className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-accent">{job.company}</h3>
                    {job.location && (
                      <p className="mt-1 flex items-center text-zinc-600 dark:text-zinc-400">
                        <MapPin className="mr-2 h-4 w-4" aria-hidden="true" />
                        {job.location}
                      </p>
                    )}
                  </div>
                </div>

                {/* Roles, newest first; a timeline appears when there's more than one */}
                <ol>
                  {job.roles.map((role, i) => (
                    <RoleBlock
                      key={role.title}
                      role={role}
                      showTimeline={job.roles.length > 1}
                      isLast={i === job.roles.length - 1}
                    />
                  ))}
                </ol>

                {/* Technologies */}
                <TechLogoRow
                  heading="Technologies & Tools"
                  names={job.technologies}
                  className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-800"
                />
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;
