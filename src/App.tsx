import { Suspense, lazy } from 'react';
import { MotionConfig, useReducedMotion } from 'motion/react';
import { useMediaQuery } from './hooks/useMediaQuery';
import { ThemeProvider } from './context/ThemeContext';
import Navigation from './components/Navigation';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import ExperienceSection from './components/ExperienceSection';
import ProjectsSection from './components/ProjectsSection';
import TechStackSection from './components/TechStackSection';
import AchievementsSection from './components/AchievementsSection';
import ContactSection from './components/ContactSection';


// Heavy WebGL effect: load separately, and only where it makes sense (mouse/trackpad, motion allowed).
const SplashCursor = lazy(() => import('./components/SplashCursor'));

function App() {
  const reduceMotion = useReducedMotion();
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');

  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
      {finePointer && !reduceMotion && (
        <Suspense fallback={null}>
          <SplashCursor />
        </Suspense>
      )}
      <div className="min-h-screen bg-white dark:bg-zinc-950 transition-colors duration-300">
        <Navigation />
        
        <main className="relative z-10">
          <HeroSection />
          <AboutSection />
          <ExperienceSection />
          <ProjectsSection />
          <TechStackSection />
          <AchievementsSection />
          <ContactSection />
        </main>
        
        {/* Footer */}
        <footer className="relative z-10 border-t border-zinc-200 dark:border-zinc-800 py-8">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                © {new Date().getFullYear()} Tanishq Shinde. Crafted with passion and precision.
              </p>
            </div>
          </div>
        </footer>
      </div>
      </MotionConfig>
    </ThemeProvider>
  );
}

export default App;