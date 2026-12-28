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
import ChatWidget from './components/chatbot/ChatWidget';


// Heavy WebGL effect: load separately, skip it when the user prefers reduced motion.
const SplashCursor = lazy(() => import('./components/SplashCursor'));

function App() {
  const reduceMotion = useReducedMotion();
  // Touch devices get the effect too, with a lighter simulation to spare mobile GPUs.
  const coarsePointer = useMediaQuery('(pointer: coarse)');

  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
      {!reduceMotion && (
        <Suspense fallback={null}>
          <SplashCursor
            {...(coarsePointer && { DYE_RESOLUTION: 512, PRESSURE_ITERATIONS: 10 })}
          />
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
      <ChatWidget />
      </MotionConfig>
    </ThemeProvider>
  );
}

export default App;