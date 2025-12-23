import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Presentation, FileQuestion, ScrollText, Search, ShieldCheck,
  Menu, X, ChevronRight, User, History as HistoryIcon
} from 'lucide-react';
import { Link } from 'react-router-dom';
import PPTGenerator from '../components/dashboard/PPTGenerator';
import QuizGenerator from '../components/dashboard/QuizGenerator';
import AssignmentGenerator from '../components/dashboard/AssignmentGenerator';
import AutoGrading from '../components/dashboard/AutoGrading';
import PlagiarismDetection from '../components/dashboard/PlagiarismDetection';
import TeacherValidation from '../components/dashboard/TeacherValidation';
import History from '../components/dashboard/History';
import { useAuth } from '../context/AuthContext';
import { useCredits } from '../context/CreditContext';
import { Coins } from 'lucide-react';
import PurchaseCreditsModal from '../components/PurchaseCreditsModal';

const Dashboard: React.FC = () => {
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const { user } = useAuth();
  const { credits } = useCredits();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Scroll to top when component mounts or switching between tools
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [activeToolId]);

  // Scroll to top when component mounts
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  const tools = [
    {
      id: 'ppt-generator',
      name: 'AI-Powered PPT Generator',
      description: 'Create engaging presentations with AI assistance',
      icon: Presentation,
      color: 'from-teal-500 to-cyan-600'
    },
    {
      id: 'quiz-generator',
      name: 'Quiz Generator',
      description: 'Generate customized quizzes with AI',
      icon: FileQuestion,
      color: 'from-blue-500 to-cyan-600'
    },
    {
      id: 'assignment-generator',
      name: 'Assignment Generator',
      description: 'Create comprehensive assignments and homework',
      icon: ScrollText,
      color: 'from-emerald-500 to-teal-600'
    },
    {
      id: 'auto-grading',
      name: 'Automated Grading',
      description: 'Grade assignments and provide feedback automatically',
      icon: ScrollText,
      color: 'from-green-500 to-emerald-600'
    },
    {
      id: 'plagiarism-detection',
      name: 'Plagiarism & AI Content Detection',
      description: 'Detect plagiarism and AI-generated content',
      icon: Search,
      color: 'from-amber-500 to-orange-600'
    },
    {
      id: 'teacher-validation',
      name: 'Teacher Validation System',
      description: 'Verify and validate teaching methodologies',
      icon: ShieldCheck,
      color: 'from-rose-500 to-pink-600'
    },
    {
      id: 'history',
      name: 'Activity History',
      description: 'View your past activities and generated content',
      icon: HistoryIcon,
      color: 'from-cyan-500 to-teal-600'
    }
/*    {
  id: 'auth',
  name: 'Login / Signup',
  description: 'Access your account or register as a new user',
  icon: User,
  color: 'from-emerald-500 to-teal-600'
},*/

  ];

  const renderActiveTool = () => {
    switch (activeToolId) {
      case 'ppt-generator':
        return <PPTGenerator />;
      case 'quiz-generator':
        return <QuizGenerator />;
      case 'assignment-generator':
        return <AssignmentGenerator />;
      case 'auto-grading':
        return <AutoGrading />;
      case 'plagiarism-detection':
        return <PlagiarismDetection />;
      case 'teacher-validation':
        return <TeacherValidation />;
      case 'history':
        return <History />;
    /*    case 'auth':
        return <Auth />;*/
      default:
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 p-6">
            {tools.map((tool) => (
              <div
                key={tool.id}
                className="rounded-xl shadow-md bg-white border hover:shadow-xl transition duration-300"
              >
                <div className={`rounded-t-xl h-2 bg-gradient-to-r ${tool.color}`} />
                <div className="p-5">
                  <div className="flex items-center mb-4">
                    <div className="p-3 rounded-full bg-gray-100">
                      <tool.icon size={36} className="text-gray-700" />
                    </div>
                    <div className="ml-4">
                      <h2 className="text-lg font-semibold text-gray-800">
                        {tool.name}
                      </h2>
                      <p className="text-sm text-gray-500">
                        {tool.description}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveToolId(tool.id)}
                    className="text-sm font-medium text-violet-600 hover:underline"
                  >
                    Open Tool
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-slate-50">
      <div className="lg:hidden fixed top-4 left-4 z-30">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-full bg-white shadow-md text-gray-700"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <motion.div
        className={`fixed lg:static w-64 h-full bg-white shadow-lg z-20 ${sidebarOpen ? 'left-0' : '-left-64'}`}
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="p-6">
          <Link to="/">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">
              Smart-Teach-AI
            </h1>
          </Link>
          <div className="mt-2 text-sm text-gray-500">Dashboard</div>
        </div>

        <div className="px-3">
          <div className="flex items-center p-3 mb-6 bg-gradient-to-r from-emerald-100 to-cyan-100 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 flex items-center justify-center text-white">
              <User size={16} />
            </div>
            <div className="ml-3">
              <div className="text-sm font-medium">{user?.name || 'Guest User'}</div>
              <div className="text-xs text-gray-500">{user?.email || ''}</div>
            </div>
          </div>
        </div>

        {/* Credits Display */}
        <div className="px-3 mb-4">
          <button
            onClick={() => setShowPurchaseModal(true)}
            className="w-full p-3 bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-300 rounded-lg hover:from-amber-100 hover:to-yellow-100 transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Coins size={20} className="text-amber-600 mr-2" />
                <span className="text-sm font-semibold text-amber-700">Credits</span>
              </div>
              <span className="text-lg font-bold text-amber-700">{credits}</span>
            </div>
            <div className="mt-1 text-xs text-amber-600 text-left">
              Click to purchase more
            </div>
          </button>
        </div>

        <nav className="px-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">Tools</h3>
          <ul>
            {tools.map((tool) => (
              <li key={tool.id} className="mb-1">
                <button
                  onClick={() => setActiveToolId(tool.id)}
                  className={`w-full flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeToolId === tool.id
                      ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <tool.icon size={18} className="mr-2 flex-shrink-0" />
                  <span className="truncate">{tool.name}</span>
                  <ChevronRight size={16} className="ml-auto flex-shrink-0" />
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </motion.div>

      <motion.div
        ref={scrollContainerRef}
        className="flex-1 overflow-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="py-6 px-8 border-b bg-white">
          <h1 className="text-2xl font-bold text-gray-800">
            {activeToolId ? tools.find(t => t.id === activeToolId)?.name : 'Dashboard'}
          </h1>
          <p className="text-sm text-gray-500">
            {activeToolId
              ? tools.find(t => t.id === activeToolId)?.description
              : 'Welcome to your Smart-Teach-AI dashboard'}
          </p>
        </div>

        <div className="container mx-auto">
          {renderActiveTool()}
        </div>
      </motion.div>
      
      {/* Purchase Credits Modal */}
      <PurchaseCreditsModal 
        isOpen={showPurchaseModal} 
        onClose={() => setShowPurchaseModal(false)} 
      />
    </div>
  );
};

export default Dashboard;
