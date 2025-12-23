"use client";
import React from "react";
import { motion } from "framer-motion";
import { LampContainer } from "@/components/ui/lamp";
import TextType from "@/components/ui/TextType";
import ElectricBorder from "@/components/ui/ElectricBorder";

const HeroSection = () => {
  const descriptiveText = [
    "Passionate about building intelligent systems and automating complex workflows.",
    "Currently pursuing BE in Computer Engineering with expertise in Machine Learning, Full-Stack Development, and AI-powered solutions."
  ];

  return (
    <section
      id="home"
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
    >
      {/* ================= LAMP BACKGROUND ================= */}
      <LampContainer className="absolute inset-0 -z-10" />

      {/* ================= GRADIENT OVERLAY (LIGHT / DARK SAFE) ================= */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20" />

      {/* ================= FLOATING SHAPES ================= */}
      <div className="absolute inset-0">
        <motion.div
          animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-10 w-20 h-20 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl backdrop-blur-sm"
        />
        <motion.div
          animate={{ y: [0, 20, 0], rotate: [0, -5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute top-40 right-20 w-16 h-16 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl backdrop-blur-sm"
        />
        <motion.div
          animate={{ y: [0, -15, 0], rotate: [0, 3, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-40 left-20 w-12 h-12 bg-gradient-to-br from-indigo-500/20 to-blue-500/20 rounded-lg backdrop-blur-sm"
        />
      </div>

      {/* ================= FOREGROUND CONTENT ================= */}
      <div className="relative z-10 text-center px-4 sm:px-8">

        {/* ===== PROFILE IMAGE (ABOVE LAMP CONTENT) ===== */}
        <div className="flex justify-center mb-6">
          <ElectricBorder
            color="#7df9ff"
            speed={0.6}
            chaos={0.35}
            thickness={70}
            style={{ borderRadius: "9999px" }}
          >
            <div className="w-32 h-32 md:w-36 m-2 md:h-36 rounded-full overflow-hidden">
              <img
                src="/profile.jpeg"
                alt="Tanishq Shinde"
                className="w-full h-full object-cover"
              />
            </div>
          </ElectricBorder>
        </div>

        {/* ===== NAME ===== */}
        <motion.h1
          initial={{ opacity: 0.5, y: 100 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8, ease: "easeInOut" }}
          className="
            font-Playfair
            bg-gradient-to-br
            from-blue-400
            to-pink-500
            py-4
            bg-clip-text
            text-4xl
            font-extrabold
            tracking-tight
            text-transparent
            md:text-7xl
          "
        >
          Tanishq Shinde
        </motion.h1>

        {/* ===== DESIGNATION ===== */}
        <h2 className="text-xl md:text-2xl text-gray-700 dark:text-slate-300 mt-2">
          Computer Engineer & AI Enthusiast
        </h2>

        {/* ===== DESCRIPTION ===== */}
        <TextType
          text={descriptiveText}
          className="mt-4 max-w-xl mx-auto text-gray-600 dark:text-slate-400 text-md md:text-lg leading-relaxed"
          typingSpeed={40}
          pauseDuration={3000}
        />

        {/* ===== CTA BUTTONS ===== */}
        <div className="mt-6 flex justify-center gap-4 flex-wrap">
          <a
            href="/C2K221310_TanishqShinde_Resume.pdf"
            download
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-3 text-white font-semibold shadow-md hover:scale-105 transition-transform"
          >
            Download Resume ⬇
          </a>

          <a
            href="https://github.com/Tanishq-789"
            className="rounded-full border border-gray-300 dark:border-white/20 px-6 py-3 text-gray-800 dark:text-white font-semibold shadow-md hover:bg-gray-100 dark:hover:bg-white/10 hover:scale-105 transition-transform"
          >
            View Projects ↗
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
