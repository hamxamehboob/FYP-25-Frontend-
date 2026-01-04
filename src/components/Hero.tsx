import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Play,
  Sparkles,
  Users,
  Award,
  TrendingUp,
  X,
} from "lucide-react";
import demoVideo from "../demo-video/demo_video.mkv";

const Hero: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const generateGradientBlobs = () => {
      const container = containerRef.current;
      if (!container) return;

      const existingBlobs = container.querySelectorAll(".blob");
      existingBlobs.forEach((blob) => blob.remove());

      for (let i = 0; i < 6; i++) {
        const blob = document.createElement("div");
        blob.classList.add(
          "blob",
          "absolute",
          "rounded-full",
          "opacity-20",
          "filter",
          "blur-3xl",
          "animate-pulse"
        );

        blob.style.width = `${Math.random() * 40 + 30}vw`;
        blob.style.height = blob.style.width;
        blob.style.left = `${Math.random() * 100}%`;
        blob.style.top = `${Math.random() * 100}%`;
        blob.style.transform = `translate(-50%, -50%)`;
        blob.style.animationDelay = `${Math.random() * 3}s`;

        const colors = [
          "bg-teal-400",
          "bg-cyan-400",
          "bg-blue-400",
          "bg-emerald-400",
          "bg-sky-400",
          "bg-blue-500",
        ];
        blob.classList.add(colors[Math.floor(Math.random() * colors.length)]);

        container.appendChild(blob);
      }
    };

    generateGradientBlobs();
    window.addEventListener("resize", generateGradientBlobs);
    return () => window.removeEventListener("resize", generateGradientBlobs);
  }, []);

  const stats = [
    { icon: Users, value: "10,000+", label: "Active Teachers" },
    { icon: Award, value: "50,000+", label: "Presentations Created" },
    { icon: TrendingUp, value: "85%", label: "Time Saved" },
  ];

  return (
    <section
      id="hero"
      className="relative min-h-screen pt-16 overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50"
      ref={containerRef}
    >
      {/* Enhanced Background Pattern */}
      <div className="absolute inset-0 opacity-30">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, rgba(99, 102, 241, 0.1) 0%, transparent 50%),
                           radial-gradient(circle at 75% 75%, rgba(168, 85, 247, 0.1) 0%, transparent 50%)`,
          }}
        />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
          {/* Enhanced Left Content */}
          <motion.div
            className="lg:w-1/2 text-center lg:text-left"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-teal-100 to-cyan-100 border border-teal-200 mb-6"
            >
              <Sparkles size={16} className="text-teal-600 mr-2" />
              <span className="text-sm font-medium text-teal-800">
                AI-Powered Education Platform
              </span>
            </motion.div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              <span className="block mb-2 text-slate-800">Teach Smarter,</span>
              <span className="bg-gradient-to-r from-teal-600 via-blue-500 to-cyan-600 bg-clip-text text-transparent">
                Not Harder
              </span>
            </h1>

            <motion.p
              className="text-lg sm:text-xl text-slate-600 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              Transform your educational workflow with Smart-Teach-AI, the
              comprehensive platform designed to automate routine tasks and
              enhance your teaching capabilities with cutting-edge AI
              technology.
            </motion.p>

            {/* Enhanced CTA Buttons */}
            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Link
                to="/dashboard"
                className="group relative px-8 py-4 rounded-full bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-semibold hover:from-cyan-700 hover:to-teal-700 transform hover:translate-y-[-2px] transition-all duration-300 shadow-lg hover:shadow-xl overflow-hidden"
              >
                <span className="relative z-10 flex items-center justify-center">
                  Get Started Free
                  <ArrowRight
                    size={18}
                    className="ml-2 group-hover:translate-x-1 transition-transform"
                  />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-teal-600 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Link>

              <button 
                onClick={() => setShowVideo(true)}
                className="group px-8 py-4 rounded-full border-2 border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 hover:border-slate-400 flex items-center justify-center transform hover:translate-y-[-2px] transition-all duration-300 bg-white/80 backdrop-blur-sm"
              >
                <Play
                  size={18}
                  className="mr-2 group-hover:scale-110 transition-transform"
                />
                Watch Demo
              </button>
            </motion.div>

            {/* Enhanced Stats */}
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  className="text-center lg:text-left group"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="flex items-center justify-center lg:justify-start mb-2">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-cyan-100 to-teal-100 group-hover:from-cyan-200 group-hover:to-teal-200 transition-colors">
                      <stat.icon size={20} className="text-cyan-600" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-slate-800 mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-slate-600">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Enhanced Right Animation */}
          <motion.div
            className="lg:w-1/2 flex justify-center lg:justify-end"
            initial={{ opacity: 0, scale: 0.8, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <div className="relative w-full max-w-lg">
              {/* Enhanced Main Circle */}
              <div className="relative">
                <motion.div
                  className="w-80 h-80 sm:w-96 sm:h-96 lg:w-[28rem] lg:h-[28rem] rounded-full bg-gradient-to-br from-cyan-500 via-teal-500 to-blue-500 mx-auto flex items-center justify-center relative shadow-2xl"
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 50,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  <div className="w-72 h-72 sm:w-80 sm:h-80 lg:w-96 lg:h-96 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center shadow-inner">
                    <div className="text-center p-6">
                      <motion.div
                        animate={{ rotateY: 360 }}
                        transition={{
                          duration: 20,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                        className="w-24 h-24 lg:w-32 lg:h-32 mx-auto mb-6"
                      >
                        <svg
                          viewBox="0 0 100 100"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-full h-full"
                        >
                          <circle
                            cx="50"
                            cy="50"
                            r="45"
                            stroke="url(#paint0_linear)"
                            strokeWidth="3"
                            strokeDasharray="10 5"
                          />
                          <rect
                            x="35"
                            y="30"
                            width="30"
                            height="40"
                            rx="4"
                            fill="url(#paint1_linear)"
                          />
                          <rect
                            x="25"
                            y="40"
                            width="50"
                            height="20"
                            rx="3"
                            fill="url(#paint2_linear)"
                            opacity="0.8"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r="8"
                            fill="url(#paint3_linear)"
                          />
                          <defs>
                            <linearGradient
                              id="paint0_linear"
                              x1="5"
                              y1="5"
                              x2="95"
                              y2="95"
                              gradientUnits="userSpaceOnUse"
                            >
                              <stop stopColor="#6366F1" />
                              <stop offset="0.5" stopColor="#A855F7" />
                              <stop offset="1" stopColor="#EC4899" />
                            </linearGradient>
                            <linearGradient
                              id="paint1_linear"
                              x1="35"
                              y1="30"
                              x2="65"
                              y2="70"
                              gradientUnits="userSpaceOnUse"
                            >
                              <stop stopColor="#6366F1" />
                              <stop offset="1" stopColor="#A855F7" />
                            </linearGradient>
                            <linearGradient
                              id="paint2_linear"
                              x1="25"
                              y1="40"
                              x2="75"
                              y2="60"
                              gradientUnits="userSpaceOnUse"
                            >
                              <stop stopColor="#EC4899" />
                              <stop offset="1" stopColor="#A855F7" />
                            </linearGradient>
                            <linearGradient
                              id="paint3_linear"
                              x1="42"
                              y1="42"
                              x2="58"
                              y2="58"
                              gradientUnits="userSpaceOnUse"
                            >
                              <stop stopColor="#FBBF24" />
                              <stop offset="1" stopColor="#F59E0B" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </motion.div>
                      <h2 className="text-2xl lg:text-3xl font-bold text-slate-800 mb-2">
                        Smart-Teach-AI
                      </h2>
                      <p className="text-slate-600 text-sm lg:text-base">
                        Intelligent Teaching Assistant
                      </p>
                      <div className="flex justify-center space-x-2 mt-4">
                        {[...Array(5)].map((_, i) => (
                          <motion.div
                            key={i}
                            className="w-2 h-2 rounded-full bg-gradient-to-r from-cyan-400 to-teal-400"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              delay: i * 0.2,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Enhanced Floating Elements */}
              <motion.div
                className="absolute -top-4 -right-4 w-16 h-16 lg:w-20 lg:h-20 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 shadow-xl flex items-center justify-center"
                animate={{
                  y: [0, -20, 0],
                  rotate: [0, 15, 0],
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
              >
                <Sparkles size={24} className="text-white" />
              </motion.div>

              <motion.div
                className="absolute -bottom-6 -left-6 w-20 h-20 lg:w-24 lg:h-24 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 shadow-xl flex items-center justify-center"
                animate={{
                  y: [0, 25, 0],
                  x: [0, 15, 0],
                  scale: [1, 1.15, 1],
                }}
                transition={{
                  duration: 7,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
              >
                <Award size={28} className="text-white" />
              </motion.div>

              <motion.div
                className="absolute top-1/2 -left-8 w-14 h-14 lg:w-16 lg:h-16 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-xl flex items-center justify-center"
                animate={{
                  x: [0, -25, 0],
                  rotate: [0, -20, 0],
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
              >
                <TrendingUp size={20} className="text-white" />
              </motion.div>

              {/* Additional floating particles */}
              <motion.div
                className="absolute top-1/4 right-1/4 w-3 h-3 rounded-full bg-teal-400"
                animate={{
                  y: [0, -30, 0],
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  delay: 1,
                }}
              />

              <motion.div
                className="absolute bottom-1/4 right-1/3 w-2 h-2 rounded-full bg-cyan-400"
                animate={{
                  x: [0, 20, 0],
                  opacity: [0.3, 0.8, 0.3],
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  delay: 2,
                }}
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Enhanced Wave Divider */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-[0]">
        <svg
          data-name="Layer 1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="w-full h-[80px] lg:h-[120px]"
        >
          <defs>
            <linearGradient id="waveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.9)" />
              <stop offset="50%" stopColor="rgba(255,255,255,1)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.9)" />
            </linearGradient>
          </defs>
          <path
            d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z"
            opacity=".25"
            fill="url(#waveGradient)"
          />
          <path
            d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z"
            opacity=".5"
            fill="url(#waveGradient)"
          />
          <path
            d="M0,0V5.63C149.93,59,314.09,71.32,475.83,42.57c43-7.64,84.23-20.12,127.61-26.46,59-8.63,112.48,12.24,165.56,35.4C827.93,77.22,886,95.24,951.2,90c86.53-7,172.46-45.71,248.8-84.81V0Z"
            fill="white"
          />
        </svg>
      </div>
      {/* Video Modal */}
      <AnimatePresence>
        {showVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm"
            onClick={() => setShowVideo(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-5xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowVideo(false)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
              >
                <X size={24} />
              </button>
              <video
                src={demoVideo}
                className="w-full h-full"
                controls
                autoPlay
              >
                Your browser does not support the video tag.
              </video>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Hero;
