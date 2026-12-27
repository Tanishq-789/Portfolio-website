import { Suspense, lazy } from 'react';
import SectionHeading from './ui/SectionHeading';

// The globe, icons and data load as a separate chunk; the section shell (anchor + heading) renders immediately
// so navigation and scroll offsets are correct before it arrives.
const TechStackExplorer = lazy(() => import('./TechStackExplorer'));

const TechStackSection = () => (
  <section id="tech-stack" className="relative overflow-hidden py-24 md:py-32">
    <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <SectionHeading
        index="04"
        eyebrow="Tech Stack"
        title="My Tech Universe"
        description="The languages, frameworks, data tools and platforms I use to build things — from data pipelines and ML models to web apps."
      />
      <Suspense fallback={<div className="min-h-[560px]" aria-hidden="true" />}>
        <TechStackExplorer />
      </Suspense>
    </div>
  </section>
);

export default TechStackSection;
