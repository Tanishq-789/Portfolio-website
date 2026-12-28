import { useReducedMotion } from "motion/react";
import { Download, ArrowDown, Github } from "lucide-react";
import DotGrid from "@/components/ui/DotGrid";
import BlurText from "@/components/ui/BlurText";
import TextType from "@/components/ui/TextType";
import { BackgroundGradient } from "@/components/ui/background-gradient";
import { useTheme } from "@/context/ThemeContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import HeroCharacter from "@/components/character/HeroCharacter";

const ROLES = ["AI Enthusiast", "Data Engineering", "Machine Learning", "Full-Stack Development"];

const HeroSection = () => {
  const { theme } = useTheme();
  const reduceMotion = useReducedMotion();
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const dark = theme === "dark";

  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden pt-16"
    >
      {/* Background: React Bits DotGrid, faded toward the edges */}
      <div
        aria-hidden="true"
        className="absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]"
      >
        <DotGrid
          dotSize={3}
          gap={26}
          baseColor={dark ? "#27272a" : "#d4d4d8"}
          activeColor={dark ? "#22d3ee" : "#0e7490"}
          proximity={120}
          glow={0.3}
          shockStrength={2}
          clickShock={false}
          mouseInteraction={finePointer}
        />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-4 px-4 sm:px-6 lg:grid-cols-2 lg:gap-10">
        {/* 3D character: above the text on mobile, right column on desktop. The profile photo
            (with the Aceternity BackgroundGradient ring) shows while it loads and if WebGL is unavailable. */}
        <HeroCharacter
          className="lg:order-last"
          dark={dark}
          reduceMotion={!!reduceMotion}
          coarsePointer={!finePointer}
          poster={
            <BackgroundGradient containerClassName="mx-auto w-fit rounded-full" className="rounded-full">
              <img
                src="/profile.jpeg"
                alt="Tanishq Shinde"
                width={144}
                height={144}
                className="h-32 w-32 rounded-full object-cover md:h-36 md:w-36"
              />
            </BackgroundGradient>
          }
        />

        <div className="text-center lg:text-left">
          <BlurText
            as="h1"
            text="Tanishq Shinde"
            trigger="load"
            delay={80}
            stepDuration={0.35}
            blur={8}
            distance={16}
            className="justify-center font-display text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-7xl lg:justify-start lg:text-6xl xl:text-7xl"
          />

          <p className="mt-4 text-lg text-zinc-700 dark:text-zinc-300 md:text-2xl">
            <span className="sr-only">Computer Engineer &amp; {ROLES.join(", ")}</span>
            <span aria-hidden="true">
              Computer Engineer &amp;{" "}
              {reduceMotion ? (
                <span className="text-accent">{ROLES[0]}</span>
              ) : (
                <TextType
                  as="span"
                  text={ROLES}
                  typingSpeed={60}
                  deletingSpeed={35}
                  pauseDuration={2200}
                  className="text-accent"
                  cursorClassName="text-accent"
                />
              )}
            </span>
          </p>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 md:text-lg lg:mx-0">
            Passionate about building intelligent systems and automating complex workflows. A Computer
            Engineering graduate and Associate Data Engineer at CertifyOS, working across data engineering,
            machine learning and full-stack development.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <a
              href="/C2K221310_TanishqShinde_Resume.pdf"
              download
              className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-fg shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Resume
            </a>
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-6 py-3 font-semibold text-zinc-800 transition hover:-translate-y-0.5 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
            >
              View Projects
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="https://github.com/Tanishq-789"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full px-4 py-3 font-semibold text-zinc-700 transition hover:text-accent dark:text-zinc-300"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              GitHub
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
