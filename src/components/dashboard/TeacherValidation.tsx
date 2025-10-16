import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, FileText, Upload, BarChart2, Award, CheckCircle, Book, XCircle, AlertCircle, Sparkles, Zap, Star, Target } from 'lucide-react';

const TeacherValidation: React.FC = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setProgress(0);
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsAnalyzing(false);
          setIsComplete(true);
          return 100;
        }
        return prev + 5;
      });
    }, 200);
  };

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50">
      {/* Floating Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-purple-200 to-pink-200 rounded-full blur-3xl opacity-30"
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
          className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-rose-200 to-pink-200 rounded-full blur-3xl opacity-30"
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

      <motion.div 
        className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden border border-white/20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Enhanced Header */}
        <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 p-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10" />
          <div className="relative z-10 flex items-center">
            <motion.div
              className="bg-white/20 backdrop-blur-sm rounded-2xl p-3 mr-4"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <ShieldCheck size={32} className="text-white" />
            </motion.div>
            <div>
              <div className="flex items-center mb-2">
                <Sparkles size={16} className="mr-2" />
                <span className="text-sm font-semibold uppercase tracking-wider opacity-90">AI-Powered Validation</span>
              </div>
              <h1 className="text-3xl font-bold">Teacher Validation System</h1>
              <p className="text-white/90 mt-1">Comprehensive content validation and quality assurance</p>
            </div>
          </div>
        </div>

        {/* Enhanced Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50/50">
          <TabButton 
            isActive={activeTab === 'upload'} 
            icon={Upload} 
            label="Upload Materials" 
            onClick={() => setActiveTab('upload')}
            gradient="from-purple-500 to-pink-500"
          />
          <TabButton 
            isActive={activeTab === 'analyze'} 
            icon={ShieldCheck} 
            label="Validate Content" 
            onClick={() => setActiveTab('analyze')}
            gradient="from-pink-500 to-rose-500"
          />
          <TabButton 
            isActive={activeTab === 'results'} 
            icon={Award} 
            label="Validation Results" 
            onClick={() => setActiveTab('results')}
            gradient="from-rose-500 to-red-500"
          />
        </div>
        
        {/* Content */}
        <div className="p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'upload' && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center mb-6">
                  <Zap size={20} className="text-purple-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    Upload Teaching Materials
                  </h3>
                </div>
                <p className="text-gray-600 mb-8 text-lg">
                  Upload your teaching materials, lesson plans, or curriculum documents for AI-powered validation and improvement suggestions.
                </p>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Material Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-2">Title/Subject</label>
                      <input 
                        type="text" 
                        className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                        placeholder="e.g., Introduction to Physics"
                      />
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-2">Grade Level</label>
                      <select className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300">
                        <option>Elementary School (K-5)</option>
                        <option>Middle School (6-8)</option>
                        <option>High School (9-12)</option>
                        <option>College/University</option>
                      </select>
                    </motion.div>
                  </div>
                </div>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Material Type</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { icon: Book, label: 'Lesson Plan', active: true },
                      { icon: FileText, label: 'Curriculum', active: false },
                      { icon: BarChart2, label: 'Assessment', active: false },
                      { icon: CheckCircle, label: 'Activity', active: false }
                    ].map((type, index) => (
                      <motion.button
                        key={index}
                        className={`p-4 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center ${
                          type.active 
                            ? 'border-purple-300 bg-gradient-to-br from-purple-50 to-pink-50 text-purple-700' 
                            : 'border-gray-300 hover:border-purple-300 hover:bg-gradient-to-br hover:from-purple-50 hover:to-pink-50 hover:text-purple-700'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <type.icon size={28} className="mb-2" />
                        <span className="font-medium">{type.label}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>
                
                <motion.div 
                  className="border-3 border-dashed border-purple-300 rounded-2xl p-12 text-center bg-gradient-to-br from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 transition-all duration-300"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Upload size={48} className="mx-auto text-purple-500 mb-4" />
                  </motion.div>
                                   <p className="text-gray-700 mb-4 text-lg font-medium">
                    Drag and drop your teaching materials, or click to browse
                  </p>
                  <p className="text-gray-500 text-sm mb-6">
                    Supported formats: .pdf, .doc, .docx, .ppt, .pptx, .txt (max 20MB)
                  </p>
                  <motion.button 
                    className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:from-purple-600 hover:to-pink-600 font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Browse Files
                  </motion.button>
                </motion.div>
                
                <motion.div 
                  className="mt-8 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="flex items-start">
                    <ShieldCheck size={24} className="text-purple-600 mr-4 flex-shrink-0 mt-1" />
                    <div>
                      <h5 className="font-semibold text-purple-800 mb-2">Advanced Validation Features</h5>
                      <ul className="text-purple-700 space-y-2">
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-purple-500 rounded-full mr-3" />
                          Analyze alignment with educational standards
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-pink-500 rounded-full mr-3" />
                          Check for pedagogical best practices
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-rose-500 rounded-full mr-3" />
                          Assess inclusivity and diversity considerations
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-red-500 rounded-full mr-3" />
                          Evaluate clarity and age-appropriateness
                        </li>
                      </ul>
                    </div>
                  </div>
                </motion.div>
                
                <div className="mt-8 flex justify-end">
                  <motion.button 
                    className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 font-semibold shadow-lg flex items-center"
                    onClick={() => setActiveTab('analyze')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Next: Validate Content
                    <ShieldCheck size={16} className="ml-2" />
                  </motion.button>
                </div>
              </motion.div>
            )}
            
            {activeTab === 'analyze' && (
              <motion.div
                key="analyze"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center mb-6">
                  <ShieldCheck size={20} className="text-pink-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                    Validate Teaching Materials
                  </h3>
                </div>
                
                {!isAnalyzing && !isComplete ? (
                  <>
                    <p className="text-gray-600 mb-8 text-lg">
                      Configure validation settings and begin analyzing your teaching materials.
                    </p>
                    
                    <div className="mb-8">
                      <h4 className="font-semibold mb-4 text-gray-800">Validation Settings</h4>
                      <motion.div 
                        className="bg-gradient-to-r from-gray-50 to-pink-50 p-6 rounded-2xl border border-gray-200"
                        whileHover={{ scale: 1.01 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Educational Standards</label>
                            <select className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300">
                              <option>Common Core State Standards</option>
                              <option>Next Generation Science Standards</option>
                              <option>International Baccalaureate Standards</option>
                              <option>State-Specific Standards</option>
                              <option>No Specific Standards</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Feedback Detail Level</label>
                            <select className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300">
                              <option>Basic - Key points only</option>
                              <option selected>Standard - Balanced feedback</option>
                              <option>Comprehensive - Detailed analysis</option>
                            </select>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                    
                    <div className="mb-8">
                      <h4 className="font-semibold mb-4 text-gray-800">Validation Focus Areas</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          { id: 'content-accuracy', label: 'Content accuracy and factual correctness', icon: Target },
                          { id: 'pedagogy', label: 'Pedagogical approach and effectiveness', icon: Star },
                          { id: 'inclusivity', label: 'Inclusivity and cultural sensitivity', icon: CheckCircle },
                          { id: 'engagement', label: 'Student engagement and interactivity', icon: Zap },
                          { id: 'assessment', label: 'Assessment and learning outcomes', icon: BarChart2 }
                        ].map((area, index) => (
                          <motion.div
                            key={area.id}
                            className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-pink-300 transition-all duration-300"
                            whileHover={{ scale: 1.02 }}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <input type="checkbox" id={area.id} checked className="mr-3 w-5 h-5 text-pink-500" />
                            <area.icon size={16} className="text-pink-500 mr-2" />
                            <label htmlFor={area.id} className="font-medium text-gray-700">{area.label}</label>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="mb-8">
                      <h4 className="font-semibold mb-4 text-gray-800">Materials to Validate</h4>
                      <motion.div 
                        className="border-2 border-gray-200 rounded-2xl overflow-hidden bg-white"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                        <div className="bg-gradient-to-r from-gray-50 to-pink-50 p-4 border-b border-gray-200">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <Book size={20} className="text-purple-600 mr-3" />
                              <div>
                                <h5 className="font-semibold">Introduction to Physics - Lesson Plan</h5>
                                <p className="text-sm text-gray-500">Uploaded just now - 2.3MB</p>
                              </div>
                            </div>
                            <motion.button 
                              className="text-gray-400 hover:text-gray-600"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <XCircle size={18} />
                            </motion.button>
                          </div>
                        </div>
                        <div className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <Book size={20} className="text-purple-600 mr-3" />
                              <div>
                                <h5 className="font-semibold">Physics Lab Activities</h5>
                                <p className="text-sm text-gray-500">Uploaded just now - 1.8MB</p>
                              </div>
                            </div>
                            <motion.button 
                              className="text-gray-400 hover:text-gray-600"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <XCircle size={18} />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                    
                    <div className="flex justify-between">
                      <motion.button 
                        className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-all duration-300"
                        onClick={() => setActiveTab('upload')}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Back
                      </motion.button>
                      <motion.button 
                        className="px-8 py-3 bg-gradient-to-r from-pink-600 to-rose-600 text-white rounded-xl hover:from-pink-700 hover:to-rose-700 font-semibold shadow-lg flex items-center"
                        onClick={handleAnalyze}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Start Validation
                        <ShieldCheck size={16} className="ml-2" />
                      </motion.button>
                    </div>
                  </>
                ) : isAnalyzing ? (
                  <motion.div 
                    className="text-center py-16"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <motion.div 
                      className="mx-auto w-24 h-24 rounded-full border-4 border-purple-100 border-t-purple-600 mb-8"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <h4 className="text-2xl font-bold text-gray-900 mb-4">Validating Materials</h4>
                    <p className="text-gray-600 mb-8 text-lg">Analyzing your teaching materials against best practices...</p>
                    
                    <div className="max-w-md mx-auto">
                      <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                      <div className="flex justify-between mt-3 text-sm text-gray-500">
                        <span>{progress < 30 ? 'Checking content accuracy' : 
                              progress < 60 ? 'Analyzing pedagogical approach' :
                              'Evaluating alignment with standards'}</span>
                        <span className="font-semibold">{progress}%</span>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    className="text-center py-16"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <motion.div 
                      className="w-24 h-24 rounded-full bg-gradient-to-r from-green-100 to-emerald-100 flex items-center justify-center mx-auto mb-8"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                    >
                      <CheckCircle size={48} className="text-green-600" />
                    </motion.div>
                    <h4 className="text-2xl font-bold text-gray-900 mb-4">Validation Complete!</h4>
                    <p className="text-gray-600 mb-8 text-lg">Your teaching materials have been analyzed successfully.</p>
                    
                    <motion.button 
                      className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 font-semibold shadow-lg flex items-center mx-auto"
                      onClick={() => setActiveTab('results')}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      View Results
                      <Award size={16} className="ml-2" />
                    </motion.button>
                  </motion.div>
                )}
              </motion.div>
            )}
            
            {activeTab === 'results' && (
              <motion.div
                key="results"
                                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center mb-6">
                  <Award size={20} className="text-rose-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-rose-600 to-red-600 bg-clip-text text-transparent">
                    Validation Results
                  </h3>
                </div>
                <p className="text-gray-600 mb-8 text-lg">
                  Review detailed analysis and recommendations for your teaching materials.
                </p>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Overall Assessment</h4>
                  <motion.div 
                    className="bg-gradient-to-r from-gray-50 to-rose-50 p-6 rounded-2xl border border-gray-200"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="flex items-center mb-6">
                      <motion.div 
                        className="w-20 h-20 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 flex items-center justify-center mr-6"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 200, delay: 0.3 }}
                      >
                        <span className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">87%</span>
                      </motion.div>
                      <div>
                        <h5 className="text-2xl font-bold text-gray-900 mb-2">Excellent</h5>
                        <p className="text-gray-600 text-lg">Your materials demonstrate strong pedagogical practices</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {[
                        { label: 'Content Quality', score: 92, color: 'green', gradient: 'from-green-500 to-emerald-500' },
                        { label: 'Standards Alignment', score: 85, color: 'blue', gradient: 'from-blue-500 to-cyan-500' },
                        { label: 'Inclusivity', score: 78, color: 'amber', gradient: 'from-amber-500 to-orange-500' }
                      ].map((metric, index) => (
                        <motion.div
                          key={index}
                          className="p-4 bg-white rounded-xl shadow-sm border border-gray-100"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.4 + (index * 0.1) }}
                          whileHover={{ scale: 1.05 }}
                        >
                          <h6 className="text-sm font-semibold text-gray-700 mb-3">{metric.label}</h6>
                          <div className="flex items-center">
                            <div className="w-full bg-gray-200 rounded-full h-3 mr-3">
                              <motion.div 
                                className={`h-3 rounded-full bg-gradient-to-r ${metric.gradient}`}
                                initial={{ width: 0 }}
                                animate={{ width: `${metric.score}%` }}
                                transition={{ duration: 1, delay: 0.5 + (index * 0.1) }}
                              />
                            </div>
                            <span className={`font-bold text-lg bg-gradient-to-r ${metric.gradient} bg-clip-text text-transparent`}>
                              {metric.score}%
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </div>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Key Strengths</h4>
                  <div className="space-y-4">
                    {[
                      'Clear learning objectives aligned with standards',
                      'Effective use of multiple teaching strategies',
                      'Strong progression of concepts from simple to complex',
                      'Good integration of real-world examples'
                    ].map((strength, index) => (
                      <motion.div
                        key={index}
                        className="flex items-start p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + (index * 0.1) }}
                        whileHover={{ scale: 1.02 }}
                      >
                        <CheckCircle size={20} className="text-green-600 mr-3 flex-shrink-0 mt-0.5" />
                        <p className="text-green-800 font-medium">{strength}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Improvement Opportunities</h4>
                  <div className="space-y-4">
                    {[
                      {
                        issue: 'Consider adding more diverse cultural perspectives',
                        suggestion: 'Include examples from different cultural contexts that relate to the physics concepts.'
                      },
                      {
                        issue: 'Provide additional scaffolding for different learning levels',
                        suggestion: 'Add tiered activity options for different ability levels.'
                      },
                      {
                        issue: 'Incorporate more interactive assessment methods',
                        suggestion: 'Add self-assessment components and peer review opportunities.'
                      }
                    ].map((opportunity, index) => (
                      <motion.div
                        key={index}
                        className="flex items-start p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-100"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.8 + (index * 0.1) }}
                        whileHover={{ scale: 1.02 }}
                      >
                        <AlertCircle size={20} className="text-amber-600 mr-3 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-amber-800 font-medium">{opportunity.issue}</p>
                          <p className="text-amber-600 text-sm mt-1">
                            <span className="font-medium">Suggestion:</span> {opportunity.suggestion}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">AI-Enhanced Resources</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      {
                        title: 'Enhanced Lesson Plan',
                        description: "We've enhanced your lesson plan with additional examples and differentiation strategies.",
                        icon: FileText
                      },
                      {
                        title: 'Supplementary Activities',
                        description: 'Additional activities to reinforce concepts for different learning styles.',
                        icon: Book
                      }
                    ].map((resource, index) => (
                      <motion.div
                        key={index}
                        className="p-6 bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.0 + (index * 0.1) }}
                        whileHover={{ scale: 1.02 }}
                      >
                        <div className="flex items-center mb-4">
                          <div className="p-2 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg mr-3">
                            <resource.icon size={20} className="text-purple-600" />
                          </div>
                          <h5 className="font-semibold text-gray-900">{resource.title}</h5>
                        </div>
                        <p className="text-sm text-gray-600 mb-4">{resource.description}</p>
                        <motion.button 
                          className="text-sm font-medium bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent hover:from-purple-800 hover:to-pink-800"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          Download Enhanced Version
                        </motion.button>
                      </motion.div>
                    ))}
                  </div>
                </div>
                
                <div className="flex justify-between">
                  <motion.button 
                    className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-all duration-300"
                    onClick={() => setActiveTab('analyze')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Back
                  </motion.button>
                  <div className="flex space-x-4">
                    <motion.button 
                      className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium flex items-center transition-all duration-300"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <FileText size={16} className="mr-2" />
                      Export Report
                    </motion.button>
                    <motion.button 
                      className="px-6 py-3 bg-gradient-to-r from-rose-600 to-red-600 text-white rounded-xl hover:from-rose-700 hover:to-red-700 font-semibold shadow-lg flex items-center"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <CheckCircle size={16} className="mr-2" />
                      Finalize & Save
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

const TabButton: React.FC<{ 
  isActive: boolean; 
  icon: React.ElementType; 
  label: string; 
  onClick: () => void;
  gradient: string;
}> = ({ isActive, icon: Icon, label, onClick, gradient }) => {
  return (
    <motion.button
      className={`flex items-center px-8 py-4 flex-1 text-sm font-semibold transition-all duration-300 ${
        isActive 
          ? `bg-white text-transparent bg-clip-text bg-gradient-to-r ${gradient} border-b-3 border-gradient-to-r ${gradient}` 
          : 'bg-gray-50/50 text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Icon size={18} className="mr-3" />
      {label}
    </motion.button>
  );
};

export default TeacherValidation;


