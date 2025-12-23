import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, X, Sparkles } from 'lucide-react';
import Logo from '../components/logo';
import { useAuth } from '../context/AuthContext';
import CreditsDisplay from './CreditsDisplay';
import PurchaseCreditsModal from './PurchaseCreditsModal';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const tools = [
    { id: 'ppt-generator', name: 'PPT Generator' },
    { id: 'quiz-generator', name: 'Quiz Creator' },
    { id: 'auto-grading', name: 'Auto Grading' },
    { id: 'plagiarism-detection', name: 'Plagiarism Detection' },
    { id: 'teacher-validation', name: 'Teacher Validation' }
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleToolsDropdown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setToolsOpen(!toolsOpen);
  };

  useEffect(() => {
    const closeDropdown = () => setToolsOpen(false);
    if (toolsOpen) {
      document.addEventListener('click', closeDropdown);
    }
    return () => document.removeEventListener('click', closeDropdown);
  }, [toolsOpen]);

  return (
    <motion.nav 
      className={`fixed w-full z-50 transition-all duration-500 ${
        isScrolled 
          ? 'bg-white/95 backdrop-blur-lg shadow-lg border-b border-gray-100 py-2' 
          : 'bg-transparent py-4'
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="container mx-auto px-4 flex justify-between items-center">
        {/* Enhanced Brand Section */}
        <Link to="/" className="flex items-center space-x-3 group">
          <motion.div
            className="relative"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Logo className="h-10 w-auto transition-transform duration-300" dark={isScrolled} />
            <motion.div
              className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full opacity-0 group-hover:opacity-20 blur-md"
              whileHover={{ scale: 1.2 }}
              transition={{ duration: 0.3 }}
            />
          </motion.div>
          <div className="flex items-center space-x-1">
            <Sparkles size={12} className="text-yellow-500" />
            <span className="text-xs text-gray-500 font-medium">AI-Powered</span>
          </div>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-8">
          <NavLink href="/#hero" text="Home" isScrolled={isScrolled} />
          <NavLink href="/#about" text="About" isScrolled={isScrolled} />
          
          {/* Enhanced Tools Dropdown */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <motion.button
              className={`flex items-center px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                isScrolled 
                  ? 'text-gray-700 hover:text-indigo-600 hover:bg-indigo-50' 
                  : 'text-gray-700 hover:text-indigo-600 hover:bg-white/20'
              }`}
              onClick={toggleToolsDropdown}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>AI Tools</span>
              <motion.div
                animate={{ rotate: toolsOpen ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                <ChevronDown size={16} className="ml-1" />
              </motion.div>
            </motion.button>
            
            <AnimatePresence>
              {toolsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="absolute right-0 mt-2 w-72 rounded-2xl bg-white/95 backdrop-blur-lg shadow-xl border border-gray-100 overflow-hidden z-50"
                >
                  <div className="p-2">
                    {tools.map((tool, index) => (
                      <motion.div
                        key={tool.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <button
                          onClick={() => {
                            setToolsOpen(false);
                            if (isAuthenticated) {
                              navigate(`/tool/${tool.id}`);
                            } else {
                              navigate('/auth', { state: { returnTo: `/tool/${tool.id}` } });
                            }
                          }}
                          className="w-full text-left block px-4 py-3 text-sm font-medium text-gray-700 hover:text-cyan-600 hover:bg-gradient-to-r hover:from-cyan-50 hover:to-teal-50 rounded-xl transition-all duration-300 group"
                        >
                          <div className="flex items-center">
                            <div className="w-2 h-2 rounded-full bg-gradient-to-r from-cyan-500 to-teal-500 mr-3 opacity-60 group-hover:opacity-100 transition-opacity" />
                            {tool.name}
                          </div>
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <NavLink href="/#faq" text="FAQ" isScrolled={isScrolled} />
          <NavLink href="/#contact" text="Contact" isScrolled={isScrolled} />
          
          {/* Auth Buttons */}
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <CreditsDisplay onClick={() => setShowPurchaseModal(true)} />
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to="/dashboard"
                  className="relative px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 via-teal-600 to-blue-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
                >
                  <span className="relative z-10">Dashboard</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-700 via-teal-700 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </Link>
              </motion.div>
              <button
                onClick={() => {
                  logout();
                  navigate('/auth');
                }}
                className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Logout
              </button>
            </div>
          ) : (
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/auth"
                className="relative px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 via-teal-600 to-blue-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
              >
                <span className="relative z-10">Login / Signup</span>
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-700 via-teal-700 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Link>
            </motion.div>
          )}
        </div>

        {/* Enhanced Mobile Menu Button */}
        <motion.div 
          className="md:hidden"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`p-2 rounded-xl transition-all duration-300 ${
              isScrolled 
                ? 'text-gray-700 hover:text-indigo-600 hover:bg-indigo-50' 
                : 'text-gray-700 hover:text-indigo-600 hover:bg-white/20'
            }`}
          >
            <motion.div
              animate={{ rotate: isOpen ? 90 : 0 }}
              transition={{ duration: 0.3 }}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </motion.div>
          </button>
        </motion.div>
      </div>

      {/* Enhanced Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="md:hidden bg-white/95 backdrop-blur-lg border-t border-gray-100"
          >
            <div className="container mx-auto px-4 py-6 space-y-4">
              <MobileNavLink href="/#hero" text="Home" onClick={() => setIsOpen(false)} />
              <MobileNavLink href="/#about" text="About" onClick={() => setIsOpen(false)} />
              
              {/* Mobile Tools Section */}
              <div className="py-2">
                <div className="font-semibold text-gray-900 mb-3 flex items-center">
                  <div className="w-2 h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 mr-2" />
                  AI Tools
                </div>
                <div className="pl-4 space-y-2">
                  {tools.map((tool, index) => (
                    <motion.div
                      key={tool.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <button
                        onClick={() => {
                          setIsOpen(false);
                          if (isAuthenticated) {
                            navigate(`/tool/${tool.id}`);
                          } else {
                            navigate('/auth', { state: { returnTo: `/tool/${tool.id}` } });
                          }
                        }}
                        className="w-full text-left block py-2 text-gray-700 hover:text-indigo-600 font-medium transition-colors duration-300"
                      >
                        {tool.name}
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>
              
              <MobileNavLink href="/#faq" text="FAQ" onClick={() => setIsOpen(false)} />
              <MobileNavLink href="/#contact" text="Contact" onClick={() => setIsOpen(false)} />
              
              {isAuthenticated ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Link 
                    to="/dashboard"
                    className="block w-full px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-600 via-teal-600 to-blue-600 text-white font-semibold text-center shadow-lg transition-all duration-300 hover:shadow-xl"
                    onClick={() => setIsOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={() => { logout(); navigate('/auth'); setIsOpen(false); }}
                    className="mt-3 block w-full px-6 py-3 rounded-xl border border-gray-300 text-gray-700 text-center hover:bg-gray-50"
                  >
                    Logout
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Link 
                    to="/auth"
                    className="block w-full px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-600 via-teal-600 to-blue-600 text-white font-semibold text-center shadow-lg transition-all duration-300 hover:shadow-xl"
                    onClick={() => setIsOpen(false)}
                  >
                    Login / Signup
                  </Link>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Purchase Credits Modal */}
      <PurchaseCreditsModal 
        isOpen={showPurchaseModal} 
        onClose={() => setShowPurchaseModal(false)} 
      />
    </motion.nav>
  );
};

const NavLink: React.FC<{ href: string; text: string; isScrolled: boolean }> = ({ href, text, isScrolled }) => (
  <motion.a
    href={href}
    className={`px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
      isScrolled 
        ? 'text-gray-700 hover:text-indigo-600 hover:bg-indigo-50' 
        : 'text-gray-700 hover:text-indigo-600 hover:bg-white/20'
    }`}
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
  >
    {text}
  </motion.a>
);

const MobileNavLink: React.FC<{ href: string; text: string; onClick?: () => void }> = ({ href, text, onClick }) => (
  <motion.a
    href={href}
    className="block py-3 text-gray-700 hover:text-indigo-600 font-medium transition-colors duration-300"
    onClick={onClick}
    whileHover={{ x: 5 }}
    transition={{ type: "spring", stiffness: 300 }}
  >
    {text}
  </motion.a>
);

export default Navbar;
