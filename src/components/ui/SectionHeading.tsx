import BlurText from './BlurText';

interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
}

const SectionHeading = ({ index, eyebrow, title, description }: SectionHeadingProps) => (
  <div className="mb-12 md:mb-16 max-w-3xl">
    <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent">
      {index} · {eyebrow}
    </p>
    <BlurText
      as="h2"
      text={title}
      delay={80}
      stepDuration={0.3}
      blur={8}
      distance={16}
      className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
    />
    {description && (
      <p className="mt-4 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">{description}</p>
    )}
  </div>
);

export default SectionHeading;
