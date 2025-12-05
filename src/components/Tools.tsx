import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Presentation, FileQuestion, ScrollText, Search, ShieldCheck, Sparkles, Zap, ArrowRight, ClipboardList } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface Tool {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  gradient: string;
  features: string[];
}

const ToolsSection: React.FC = () => {
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const tools: Tool[] = [
    {
      id: 'ppt-generator',
      title: 'PPT Generator',
      description: 'Create stunning presentations with AI assistance in minutes',
      icon: <Presentation size={32} className="text-white" />,
      color: 'from-indigo-500 to-purple-600',
      gradient: 'from-indigo-500/10 to-purple-500/10',
      features: ['Auto Layout', 'Smart Content', 'Custom Themes']
    },
    {
      id: 'quiz-generator',
      title: 'Quiz Creator',
      description: 'Generate customized quizzes and assessments automatically',
      icon: <FileQuestion size={32} className="text-white" />,
      color: 'from-blue-500 to-cyan-600',
      gradient: 'from-blue-500/10 to-cyan-500/10',
      features: ['Multiple Choice', 'Auto Grading', 'Analytics']
    },
    {
      id: 'assignment-generator',
      title: 'Assignment Generator',
      description: 'Create comprehensive assignments and homework with AI',
      icon: <ClipboardList size={32} className="text-white" />,
      color: 'from-emerald-500 to-teal-600',
      gradient: 'from-emerald-500/10 to-teal-500/10',
      features: ['Custom Topics', 'Multiple Formats', 'Difficulty Levels']
    },
    {
      id: 'auto-grading',
      title: 'Auto Grading',
      description: 'Grade assignments and provide instant feedback',
      icon: <ScrollText size={32} className="text-white" />,
      color: 'from-green-500 to-emerald-600',
      gradient: 'from-green-500/10 to-emerald-500/10',
      features: ['Instant Results', 'Detailed Feedback', 'Progress Tracking']
    },
    {
      id: 'plagiarism-detection',
      title: 'Plagiarism Detection',
      description: 'Detect plagiarism and AI-generated content accurately',
      icon: <Search size={32} className="text-white" />,
      color: 'from-amber-500 to-orange-600',
      gradient: 'from-amber-500/10 to-orange-500/10',
      features: ['AI Detection', 'Source Matching', 'Similarity Reports']
    },
    {
      id: 'teacher-validation',
      title: 'Teacher Validation',
      description: 'Verify and validate teaching methodologies and content',
          icon: <ShieldCheck size={32} className="text-white" />,
      color: 'from-rose-500 to-pink-600',
      gradient: 'from-rose-500/10 to-pink-500/10',
      features: ['Content Validation', 'Quality Assurance', 'Best Practices']
    }
  ];

  return (
    <section id="tools" className="py-20 relative overflow-hidden">
      {/* Enhanced Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-indigo-50/30" />
      
      {/* Floating Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div 
          className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-indigo-200 to-purple-200 rounded-full blur-3xl opacity-40"
          animate={{ 
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, -30, 0]
          }}
          transition={{ 
            duration: 15, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        />
        <motion.div 
          className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-pink-200 to-rose-200 rounded-full blur-3xl opacity-40"
          animate={{ 
            scale: [1.2, 1, 1.2],
            x: [0, -40, 0],
            y: [0, 20, 0]
          }}
          transition={{ 
            duration: 18, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Enhanced Header */}
        <motion.div
          className="text-center max-w-4xl mx-auto mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="flex items-center justify-center mb-4">
            <Sparkles size={24} className="text-yellow-500 mr-2" />
            <span className="text-sm font-semibold text-indigo-600 uppercase tracking-wider">AI-Powered Tools</span>
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-slate-800">
            Transform Your{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Teaching Experience
            </span>
          </h2>
          
          <div className="h-1 w-24 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 mx-auto mb-6 rounded-full" />
          
          <p className="text-xl text-slate-600 leading-relaxed">
            Discover our suite of intelligent tools designed to automate routine tasks, 
            enhance productivity, and elevate your educational impact.
          </p>
        </motion.div>

        {/* Enhanced Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {tools.map((tool, index) => (
            <motion.div
              key={tool.id}
              className="group relative"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              onMouseEnter={() => setHoveredTool(tool.id)}
              onMouseLeave={() => setHoveredTool(null)}
            >
              <motion.div
                className={`relative bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-500 ${
                  hoveredTool === tool.id ? 'shadow-2xl scale-105' : 'hover:shadow-xl'
                }`}
                whileHover={{ y: -8 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                {/* Gradient Header */}
                <div className={`h-2 bg-gradient-to-r ${tool.color}`} />
                
                {/* Card Content */}
                <div className="p-8">
                  {/* Icon Section */}
                  <motion.div
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${tool.color} flex items-center justify-center mb-6 shadow-lg`}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 400 }}
                  >
                    {tool.icon}
                  </motion.div>

                  {/* Content */}
                  <h3 className="text-2xl font-bold text-slate-800 mb-3 group-hover:text-indigo-600 transition-colors duration-300">
                    {tool.title}
                  </h3>
                  
                  <p className="text-slate-600 mb-6 leading-relaxed">
                    {tool.description}
                  </p>

                  {/* Features */}
                  <div className="space-y-2 mb-6">
                    {tool.features.map((feature, featureIndex) => (
                      <motion.div
                        key={featureIndex}
                        className="flex items-center text-sm text-slate-500"
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: (index * 0.1) + (featureIndex * 0.05) }}
                        viewport={{ once: true }}
                      >
                        <Zap size={12} className="text-yellow-500 mr-2" />
                        {feature}
                      </motion.div>
                    ))}
                  </div>

                  {/* Action Button */}
                  <motion.button
                    className={`w-full py-3 px-6 rounded-xl bg-gradient-to-r ${tool.gradient} border border-gray-200 text-slate-700 font-semibold transition-all duration-300 group-hover:border-transparent group-hover:text-white group-hover:shadow-lg flex items-center justify-center`}
                    whileHover={{ 
                      backgroundImage: `linear-gradient(to right, ${tool.color.split(' ')[1]}, ${tool.color.split(' ')[3]})` 
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      if (isAuthenticated) {
                        navigate(`/tool/${tool.id}`);
                      } else {
                        navigate('/auth', { state: { returnTo: `/tool/${tool.id}` } });
                      }
                    }}
                  >
                    <span>Explore Tool</span>
                    <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                  </motion.button>
                </div>

                {/* Hover Effect Overlay */}
                <motion.div
                  className={`absolute inset-0 bg-gradient-to-r ${tool.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500 pointer-events-none`}
                />
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Enhanced CTA Section */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          viewport={{ once: true }}
        >
          <div className="bg-gradient-to-r from-indigo-600/10 via-purple-600/10 to-pink-600/10 rounded-3xl p-8 border border-indigo-200/50 backdrop-blur-sm">
            <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Ready to Get Started?
            </h3>
            <p className="text-slate-600 mb-6 max-w-2xl mx-auto">
              Join thousands of educators who are already transforming their teaching experience with Smart-Teach-AI.
            </p>
            <motion.button
              className="px-8 py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center mx-auto"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (isAuthenticated) {
                  navigate('/dashboard');
                } else {
                  navigate('/auth');
                }
              }}
            >
              <span>Start Your Journey</span>
              <ArrowRight size={20} className="ml-2" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ToolsSection;

