import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Heart, Sparkles, Zap, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from '../components/logo';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showSupport, setShowSupport] = useState(false);

  const quickLinks = [
    { href: '/', label: 'Home' },
    { href: '#about', label: 'About' },
    { href: '#contact', label: 'Contact' },
    { href: '/dashboard', label: 'Dashboard' }
  ];

  const tools = [
    { href: '/tool/ppt-generator', label: 'PPT Generator' },
    { href: '/tool/quiz-generator', label: 'Quiz Creator' },
    { href: '/tool/assignment-generator', label: 'Assignment Generator' },
    { href: '/tool/auto-grading', label: 'Auto Grading' },
    { href: '/tool/plagiarism-detection', label: 'Plagiarism Detection' }
  ];

  const handleToolClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    if (isAuthenticated) {
      navigate(href);
    } else {
      navigate('/auth', { state: { returnTo: href } });
    }
  };

  return (
    <footer className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div 
          className="absolute -top-40 -left-40 w-80 h-80 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl"
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360]
          }}
          transition={{ 
            duration: 20, 
            repeat: Infinity, 
            ease: "linear" 
          }}
        />
        <motion.div 
          className="absolute -bottom-40 -right-40 w-80 h-80 bg-gradient-to-r from-pink-500/20 to-rose-500/20 rounded-full blur-3xl"
          animate={{ 
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0]
          }}
          transition={{ 
            duration: 25, 
            repeat: Infinity, 
            ease: "linear" 
          }}
        />
        
        {/* Floating Particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.3, 1, 0.3],
              scale: [1, 1.5, 1]
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        
        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16">
          
          {/* Brand Section - Enhanced */}
          <motion.div 
            className="lg:col-span-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Link to="/" className="inline-block mb-8 group">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Logo className="h-14 w-auto group-hover:scale-110 transition-transform duration-300" dark />
                  <motion.div
                    className="absolute -inset-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full opacity-0 group-hover:opacity-20 blur-lg"
                    whileHover={{ scale: 1.2 }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            </Link>
            
            <p className="text-xl text-slate-300 mb-8 leading-relaxed max-w-md">
              Revolutionizing education with intelligent AI tools that empower teachers worldwide.
            </p>

            {/* Enhanced Stats */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              <motion.div 
                className="text-center p-4 rounded-2xl bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20"
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-2xl font-bold text-white mb-1">10K+</div>
                <div className="text-sm text-slate-400">Teachers</div>
              </motion.div>
              <motion.div 
                className="text-center p-4 rounded-2xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20"
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-2xl font-bold text-white mb-1">85%</div>
                <div className="text-sm text-slate-400">Time Saved</div>
              </motion.div>
            </div>
          </motion.div>
          
          {/* Navigation Links */}
          <motion.div 
            className="lg:col-span-3"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <h3 className="text-xl font-bold mb-6 text-white relative">
              Quick Links
              <motion.div 
                className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                initial={{ width: 0 }}
                whileInView={{ width: "3rem" }}
                transition={{ duration: 0.8, delay: 0.4 }}
                viewport={{ once: true }}
              />
            </h3>
            <ul className="space-y-4">
              {quickLinks.map((link, index) => (
                <motion.li 
                  key={index}
                  whileHover={{ x: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <a
                    href={link.href}
                    className="group flex items-center text-slate-300 hover:text-white transition-all duration-300"
                  >
                    <span className="relative">
                      {link.label}
                      <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-indigo-400 to-purple-400 group-hover:w-full transition-all duration-300" />
                    </span>
                    <ArrowRight size={14} className="ml-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <motion.div 
            className="lg:col-span-3"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <h3 className="text-xl font-bold mb-6 text-white relative">
              AI Tools
              <motion.div 
                className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                initial={{ width: 0 }}
                whileInView={{ width: "3rem" }}
                transition={{ duration: 0.8, delay: 0.6 }}
                viewport={{ once: true }}
              />
            </h3>
            <ul className="space-y-4">
              {tools.map((tool, index) => (
                <motion.li 
                  key={index}
                  whileHover={{ x: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <a
                    href={tool.href}
                    onClick={(e) => handleToolClick(e, tool.href)}
                    className="group flex items-center text-slate-300 hover:text-white transition-all duration-300 cursor-pointer"
                  >
                    <Zap size={14} className="mr-2 text-yellow-400 opacity-60 group-hover:opacity-100 transition-opacity" />
                    <span className="relative">
                      {tool.label}
                      <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-full transition-all duration-300" />
                    </span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>
        
        {/* Newsletter Section - Compact & Attractive */}
        <motion.div 
          className="relative mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          viewport={{ once: true }}
        >
          <div className="bg-gradient-to-r from-indigo-600/20 via-purple-600/20 to-pink-600/20 rounded-3xl p-8 border border-indigo-500/30 backdrop-blur-sm">
            <div className="max-w-2xl mx-auto text-center">
              <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Stay in the Loop
              </h3>
              <p className="text-slate-300 mb-6">
                Get updates on new AI tools and educational insights.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 backdrop-blur-sm"
                />
                <motion.button 
                  className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold rounded-xl transition-all duration-300 flex items-center justify-center shadow-lg"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Subscribe
                  <ArrowRight size={16} className="ml-2" />
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
        
        {/* Bottom Section - Minimalist */}
        <motion.div 
          className="border-t border-slate-700/50 pt-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center text-slate-400">
              <p className="text-sm">
                &copy; {currentYear} Smart-Teach-AI. Made with{' '}
                <Heart size={14} className="inline mx-1 text-red-400" />
                for educators.
              </p>
            </div>
            
            <div className="flex space-x-6">
              <motion.button
                onClick={() => setShowPrivacy(true)}
                className="text-slate-400 hover:text-white text-sm transition-colors duration-300 relative group"
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                Privacy
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-indigo-400 to-purple-400 group-hover:w-full transition-all duration-300" />
              </motion.button>
              <motion.button
                onClick={() => setShowTerms(true)}
                className="text-slate-400 hover:text-white text-sm transition-colors duration-300 relative group"
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                Terms
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-indigo-400 to-purple-400 group-hover:w-full transition-all duration-300" />
              </motion.button>
              <motion.button
                onClick={() => setShowSupport(true)}
                className="text-slate-400 hover:text-white text-sm transition-colors duration-300 relative group"
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                Support
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-indigo-400 to-purple-400 group-hover:w-full transition-all duration-300" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
      
      {/* Animated Bottom Border */}
      <motion.div 
        className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        transition={{ duration: 1.5, delay: 1 }}
        viewport={{ once: true }}
        style={{ transformOrigin: "left" }}
      />

      {/* Privacy Policy Modal */}
      <AnimatePresence>
        {showPrivacy && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPrivacy(false)}
          >
            <motion.div
              className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white sticky top-0 z-10">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold">Privacy Policy</h3>
                  <button
                    onClick={() => setShowPrivacy(false)}
                    className="bg-white/20 hover:bg-white/30 rounded-full p-2 transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>
              <div className="p-8 space-y-6">
                <div>
                  <p className="text-gray-600 mb-4">Last updated: December 5, 2025</p>
                  <p className="text-gray-700 leading-relaxed">
                    At Smart-Teach-AI, we are committed to protecting your privacy and ensuring the security of your personal information. 
                    This Privacy Policy explains how we collect, use, and safeguard your data.
                  </p>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Information We Collect</h4>
                  <ul className="list-disc list-inside space-y-2 text-gray-700">
                    <li>Personal information (name, email, phone number) provided during registration</li>
                    <li>Usage data and analytics to improve our services</li>
                    <li>Educational content and files you upload to our platform</li>
                    <li>Technical information such as IP address and device details</li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">How We Use Your Information</h4>
                  <ul className="list-disc list-inside space-y-2 text-gray-700">
                    <li>To provide and improve our AI-powered educational tools</li>
                    <li>To personalize your experience and content recommendations</li>
                    <li>To communicate important updates and support information</li>
                    <li>To ensure platform security and prevent fraudulent activities</li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Data Security</h4>
                  <p className="text-gray-700 leading-relaxed">
                    We implement industry-standard security measures including encryption, secure servers, and regular security audits 
                    to protect your data. All sensitive information is encrypted both in transit and at rest.
                  </p>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Your Rights</h4>
                  <p className="text-gray-700 leading-relaxed mb-2">You have the right to:</p>
                  <ul className="list-disc list-inside space-y-2 text-gray-700">
                    <li>Access, update, or delete your personal information</li>
                    <li>Opt-out of marketing communications at any time</li>
                    <li>Request a copy of your data in a portable format</li>
                    <li>Withdraw consent for data processing</li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Contact Us</h4>
                  <p className="text-gray-700 leading-relaxed">
                    For any privacy-related questions or concerns, please contact us at{' '}
                    <a href="mailto:privacy@smart-teach-ai.com" className="text-indigo-600 hover:text-indigo-800 font-medium">
                      privacy@smart-teach-ai.com
                    </a>
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Terms of Service Modal */}
      <AnimatePresence>
        {showTerms && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowTerms(false)}
          >
            <motion.div
              className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white sticky top-0 z-10">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold">Terms of Service</h3>
                  <button
                    onClick={() => setShowTerms(false)}
                    className="bg-white/20 hover:bg-white/30 rounded-full p-2 transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>
              <div className="p-8 space-y-6">
                <div>
                  <p className="text-gray-600 mb-4">Last updated: December 5, 2025</p>
                  <p className="text-gray-700 leading-relaxed">
                    Welcome to Smart-Teach-AI. By accessing and using our platform, you agree to be bound by these Terms of Service. 
                    Please read them carefully.
                  </p>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Acceptance of Terms</h4>
                  <p className="text-gray-700 leading-relaxed">
                    By creating an account or using our services, you acknowledge that you have read, understood, and agree to be bound 
                    by these Terms of Service and our Privacy Policy.
                  </p>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Use of Services</h4>
                  <ul className="list-disc list-inside space-y-2 text-gray-700">
                    <li>You must be at least 18 years old or have parental consent to use our services</li>
                    <li>You are responsible for maintaining the confidentiality of your account credentials</li>
                    <li>You agree to use our platform only for lawful educational purposes</li>
                    <li>You will not upload malicious content or attempt to compromise our systems</li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Intellectual Property</h4>
                  <p className="text-gray-700 leading-relaxed">
                    All content, features, and functionality on Smart-Teach-AI are owned by us and protected by international copyright, 
                    trademark, and other intellectual property laws. Content generated using our AI tools belongs to you, but you grant 
                    us a license to use it for service improvement.
                  </p>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Limitation of Liability</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Smart-Teach-AI is provided "as is" without warranties of any kind. We are not liable for any indirect, incidental, 
                    or consequential damages arising from your use of our services. Our AI-generated content should be reviewed and 
                    verified before use in educational settings.
                  </p>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Termination</h4>
                  <p className="text-gray-700 leading-relaxed">
                    We reserve the right to suspend or terminate your account if you violate these terms or engage in activities that 
                    may harm our platform or other users. You may also terminate your account at any time by contacting us.
                  </p>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Changes to Terms</h4>
                  <p className="text-gray-700 leading-relaxed">
                    We may update these Terms of Service from time to time. Continued use of our services after changes are posted 
                    constitutes acceptance of the modified terms.
                  </p>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Contact Information</h4>
                  <p className="text-gray-700 leading-relaxed">
                    For questions about these Terms, please contact us at{' '}
                    <a href="mailto:legal@smart-teach-ai.com" className="text-purple-600 hover:text-purple-800 font-medium">
                      legal@smart-teach-ai.com
                    </a>
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Support Modal */}
      <AnimatePresence>
        {showSupport && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSupport(false)}
          >
            <motion.div
              className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-6 text-white sticky top-0 z-10">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold">Support & Help Center</h3>
                  <button
                    onClick={() => setShowSupport(false)}
                    className="bg-white/20 hover:bg-white/30 rounded-full p-2 transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>
              <div className="p-8 space-y-6">
                <div>
                  <p className="text-gray-700 leading-relaxed mb-6">
                    Need help? We're here to support you! Find answers to common questions or reach out to our team.
                  </p>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Contact Support</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                      <h5 className="font-semibold text-blue-900 mb-2">Email Support</h5>
                      <a href="mailto:support@smart-teach-ai.com" className="text-blue-600 hover:text-blue-800">
                        support@smart-teach-ai.com
                      </a>
                      <p className="text-sm text-gray-600 mt-1">Response within 24 hours</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
                      <h5 className="font-semibold text-purple-900 mb-2">Phone Support</h5>
                      <a href="tel:+923152105167" className="text-purple-600 hover:text-purple-800">
                        +92-315-2105167
                      </a>
                      <p className="text-sm text-gray-600 mt-1">Mon-Fri, 9AM-6PM EST</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Frequently Asked Questions</h4>
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <h5 className="font-semibold text-gray-800 mb-2">How do I get started with Smart-Teach-AI?</h5>
                      <p className="text-gray-600">
                        Simply sign up for an account, choose the AI tool you want to use, and follow the intuitive interface. 
                        Each tool includes helpful guides and examples.
                      </p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <h5 className="font-semibold text-gray-800 mb-2">Is my data secure?</h5>
                      <p className="text-gray-600">
                        Yes! We use industry-standard encryption and security measures to protect your data. Read our Privacy Policy 
                        for detailed information.
                      </p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <h5 className="font-semibold text-gray-800 mb-2">Can I use Smart-Teach-AI for commercial purposes?</h5>
                      <p className="text-gray-600">
                        Yes, our platform is designed for educators and educational institutions. Contact us for enterprise solutions 
                        and volume licensing.
                      </p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <h5 className="font-semibold text-gray-800 mb-2">What file formats are supported?</h5>
                      <p className="text-gray-600">
                        We support PDF, DOCX, TXT, and PPTX files. Maximum file size is 50MB per upload. Contact support if you need 
                        assistance with other formats.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-3">Quick Links</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => { setShowSupport(false); navigate('/dashboard'); }}
                      className="p-3 bg-indigo-50 hover:bg-indigo-100 rounded-xl text-indigo-700 font-medium transition-colors"
                    >
                      Go to Dashboard
                    </button>
                    <button 
                      onClick={() => { setShowSupport(false); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }); }}
                      className="p-3 bg-purple-50 hover:bg-purple-100 rounded-xl text-purple-700 font-medium transition-colors"
                    >
                      Contact Us
                    </button>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-200">
                  <h5 className="font-bold text-green-900 mb-2">Still need help?</h5>
                  <p className="text-gray-700 mb-4">
                    Our support team is ready to assist you with any questions or technical issues. Don't hesitate to reach out!
                  </p>
                  <a 
                    href="mailto:support@smart-teach-ai.com"
                    className="inline-block px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors"
                  >
                    Email Support Team
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
};

export default Footer;
