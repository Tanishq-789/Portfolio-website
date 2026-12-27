import React from 'react';
import { ExternalLink, Github, Code2, Bot, Sparkles } from 'lucide-react';
import Card from './ui/Card';
import Reveal from './ui/Reveal';
import SectionHeading from './ui/SectionHeading';
import TechLogoRow from './ui/TechLogoRow';

const palette = {
  emerald: {
    spotlight: '#10b981',
    icon: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    dot: 'bg-emerald-500',
  },
  purple: {
    spotlight: '#a855f7',
    icon: 'bg-purple-500/10 text-purple-700 dark:text-purple-400',
    dot: 'bg-purple-500',
  },
};

const projects = [
  {
    id: 1,
    name: 'Wedding Planner AI Backend System',
    description:
      'A comprehensive AI-powered system that automates wedding planning workflows with intelligent coordination and communication management.',
    highlights: [
      'Automated 5+ wedding workflows—guest invites, vendor discovery, travel coordination—reducing manual effort by 85% using modular Python bots.',
      'Handled 100+ guest communications via WhatsApp (Twilio API) and emails with real-time tracking and smart follow-ups.',
      'Scraped and ranked 20+ venues, 15+ photographers, and 30+ train options using Selenium; generated budget-optimized JSON outputs.',
    ],
    technologies: ['Python', 'MongoDB', 'Streamlit', 'Twilio API', 'Email Automation', 'JSON', 'Pandas'],
    icon: Bot,
    color: palette.emerald,
    link: 'https://github.com/Tanishq-789/Event-planning-Automation',
  },
  {
    id: 2,
    name: 'Personalized Skincare Recommendation System',
    description:
      'Deep learning-powered recommendation system using advanced computer vision to analyze skin conditions and provide personalized care suggestions.',
    highlights: [
      'Developed a DL-powered recommendation system using ResNet-50 with 95.60% accuracy across 6 skin conditions.',
      'Analyzed 2,394+ images to build a high-quality dataset ensuring reliable predictions.',
    ],
    technologies: ['Pandas', 'NumPy', 'matplotlib', 'torchvision', 'TensorFlow', 'Streamlit'],
    icon: Sparkles,
    color: palette.purple,
    link: 'https://github.com/Tanishq-789/Skin-condition-analyzer',
  },
];

const ProjectsSection: React.FC = () => {
  return (
    <section id="projects" className="py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="03"
          eyebrow="Projects"
          title="Featured Projects"
          description="Innovative solutions built with cutting-edge technologies, showcasing expertise in AI, automation, and full-stack development"
        />

        <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
          {projects.map((project, index) => (
            <Reveal key={project.id} delay={index * 0.08} className="h-full">
              <Card spotlightColor={project.color.spotlight} className="flex h-full flex-col">
                <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${project.color.icon}`}>
                  <project.icon className="h-6 w-6" aria-hidden="true" />
                </div>

                <h3 className="mb-2 text-2xl font-bold text-zinc-900 dark:text-white">{project.name}</h3>
                <p className="mb-6 leading-relaxed text-zinc-600 dark:text-zinc-400">{project.description}</p>

                <h4 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-white">Key Achievements</h4>
                <ul className="mb-6 space-y-3">
                  {project.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-3">
                      <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${project.color.dot}`} aria-hidden="true" />
                      <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{highlight}</p>
                    </li>
                  ))}
                </ul>

                <TechLogoRow heading="Technologies Used" names={project.technologies} className="mb-8" />

                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex w-fit items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2 font-semibold text-zinc-800 transition hover:-translate-y-0.5 hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-100"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  View Details
                  <span className="sr-only">for {project.name} on GitHub</span>
                </a>
              </Card>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-16 text-center">
          <a
            href="https://github.com/Tanishq-789"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full bg-accent px-8 py-4 font-semibold text-accent-fg shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <Github className="h-5 w-5" aria-hidden="true" />
            View All Projects on GitHub
            <ExternalLink className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </Reveal>
      </div>
    </section>
  );
};

export default ProjectsSection;
