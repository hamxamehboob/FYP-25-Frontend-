import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Upload, AlertTriangle, BarChart2, FileText, CheckCircle, AlertCircle, Sparkles, Zap, Shield, Eye } from 'lucide-react';

const PlagiarismDetection: React.FC = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleScan = () => {
    setIsScanning(true);
    setProgress(0);
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          setScanComplete(true);
          return 100;
        }
        return prev + 5;
      });
    }, 200);
  };

  const mockResults = [
    {
      title: 'Essay on Climate Change',
      student: 'Michael Brown',
      plagiarismScore: 12,
      aiScore: 65,
      status: 'High AI Content',
      submittedAt: '2023-05-10'
    },
    {
      title: 'Analysis of Hamlet',
      student: 'Emma Johnson',
      plagiarismScore: 34,
      aiScore: 28,
      status: 'Potential Plagiarism',
      submittedAt: '2023-05-11'
    },
    {
      title: 'The French Revolution',
      student: 'James Wilson',
      plagiarismScore: 5,
      aiScore: 18,
      status: 'Original Content',
      submittedAt: '2023-05-12'
    },
    {
      title: 'Economics Research Paper',
      student: 'Sarah Davis',
      plagiarismScore: 2,
      aiScore: 8,
      status: 'Original Content',
      submittedAt: '2023-05-13'
    },
    {
      title: 'Technology Impact Study',
      student: 'David Wilson',
      plagiarismScore: 22,
      aiScore: 45,
      status: 'Mixed Content',
      submittedAt: '2023-05-14'
    }
  ];

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      {/* Floating Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-amber-200 to-orange-200 rounded-full blur-3xl opacity-30"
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
          className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-red-200 to-pink-200 rounded-full blur-3xl opacity-30"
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
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 p-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10" />
          <div className="relative z-10 flex items-center">
            <motion.div
              className="bg-white/20 backdrop-blur-sm rounded-2xl p-3 mr-4"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <Shield size={32} className="text-white" />
            </motion.div>
            <div>
              <div className="flex items-center mb-2">
                <Sparkles size={16} className="mr-2" />
                <span className="text-sm font-semibold uppercase tracking-wider opacity-90">AI-Powered Detection</span>
              </div>
              <h1 className="text-3xl font-bold">Plagiarism & AI Content Detection</h1>
              <p className="text-white/90 mt-1">Advanced content analysis and integrity verification</p>
            </div>
          </div>
        </div>

        {/* Enhanced Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50/50">
          <TabButton 
            isActive={activeTab === 'upload'} 
            icon={Upload} 
            label="Upload Documents" 
            onClick={() => setActiveTab('upload')}
            gradient="from-amber-500 to-orange-500"
          />
          <TabButton 
            isActive={activeTab === 'scan'} 
            icon={Search} 
            label="Scan Content" 
            onClick={() => setActiveTab('scan')}
            gradient="from-orange-500 to-red-500"
          />
          <TabButton 
            isActive={activeTab === 'results'} 
            icon={AlertTriangle} 
            label="Detection Results" 
            onClick={() => setActiveTab('results')}
            gradient="from-red-500 to-pink-500"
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
                  <Zap size={20} className="text-amber-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                    Upload Documents for Analysis
                  </h3>
                </div>
                <p className="text-gray-600 mb-8 text-lg">
                  Upload student assignments to detect plagiarism and AI-generated content with advanced algorithms.
                </p>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Assignment Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-2">Assignment Title</label>
                      <input 
                        type="text" 
                        className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-300"
                        placeholder="e.g., Research Paper"
                      />
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-2">Course/Class</label>
                      <input 
                        type="text" 
                        className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-300"
                        placeholder="e.g., English 101"
                      />
                    </motion.div>
                  </div>
                </div>
                
                <motion.div 
                  className="border-3 border-dashed border-amber-300 rounded-2xl p-12 text-center bg-gradient-to-br from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 transition-all duration-300"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Upload size={48} className="mx-auto text-amber-500 mb-4" />
                  </motion.div>
                  <p className="text-gray-700 mb-4 text-lg font-medium">
                    Drag and drop files here, or click to browse
                  </p>
                  <p className="text-gray-500 text-sm mb-6">
                    Supported formats: .pdf, .doc, .docx, .txt (max 20MB per file)
                  </p>
                  <motion.button 
                    className="px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-600 hover:to-orange-600 font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Browse Files
                  </motion.button>
                </motion.div>
                
                <motion.div 
                  className="mt-8 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-200"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="flex items-start">
                    <AlertCircle size={24} className="text-amber-600 mr-4 flex-shrink-0 mt-1" />
                    <div>
                      <h5 className="font-semibold text-amber-800 mb-2">Advanced Detection Capabilities</h5>
                      <ul className="text-amber-700 space-y-2">
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-amber-500 rounded-full mr-3" />
                          Plagiarism from online sources, journals, and books
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-orange-500 rounded-full mr-3" />
                          Content generated by AI tools (ChatGPT, Bard, etc.)
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-red-500 rounded-full mr-3" />
                          Paraphrased content without proper attribution
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-pink-500 rounded-full mr-3" />
                          Cross-checking against other student submissions
                        </li>
                      </ul>
                    </div>
                  </div>
                </motion.div>
                
                <div className="mt-8 flex justify-end">
                  <motion.button 
                    className="px-8 py-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl hover:from-amber-700 hover:to-orange-700 font-semibold shadow-lg flex items-center"
                    onClick={() => setActiveTab('scan')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Next: Scan Content
                    <Search size={16} className="ml-2" />
                  </motion.button>
                </div>
              </motion.div>
            )}
            
            {activeTab === 'scan' && (
              <motion.div
                key="scan"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center mb-6">
                  <Search size={20} className="text-orange-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                    Scan for Plagiarism & AI Content
                  </h3>
                </div>
                
                {!isScanning && !scanComplete ? (
                  <>
                    <p className="text-gray-600 mb-8 text-lg">
                      Configure scan settings and begin the advanced detection process.
                    </p>
                    
                    <div className="mb-8">
                      <h4 className="font-semibold mb-4 text-gray-800">Detection Settings</h4>
                      <motion.div 
                        className="bg-gradient-to-r from-gray-50 to-orange-50 p-6 rounded-2xl border border-gray-200"
                        whileHover={{ scale: 1.01 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Detection Sensitivity</label>
                            <select className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300">
                              <option>High - Catch all potential issues</option>
                              <option selected>Standard - Balanced approach</option>
                              <option>Low - Only flag obvious cases</option>
                            </select>
                          </div>
                          <div>
                                                       <label className="block text-sm font-medium text-gray-700 mb-2">Similarity Threshold (%)</label>
                            <input 
                              type="number" 
                              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300"
                              defaultValue="20"
                            />
                          </div>
                        </div>
                      </motion.div>
                    </div>
                    
                    <div className="mb-8">
                      <h4 className="font-semibold mb-4 text-gray-800">Detection Options</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          { id: 'plagiarism', label: 'Check for plagiarism from online sources', icon: Search },
                          { id: 'ai-content', label: 'Detect AI-generated content', icon: Zap },
                          { id: 'cross-check', label: 'Cross-check against other submissions', icon: Eye },
                          { id: 'paraphrase', label: 'Identify paraphrased content', icon: AlertCircle }
                        ].map((option, index) => (
                          <motion.div
                            key={option.id}
                            className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-orange-300 transition-all duration-300"
                            whileHover={{ scale: 1.02 }}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <input type="checkbox" id={option.id} checked className="mr-3 w-5 h-5 text-orange-500" />
                            <option.icon size={16} className="text-orange-500 mr-2" />
                            <label htmlFor={option.id} className="font-medium text-gray-700">{option.label}</label>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="mb-8">
                      <h4 className="font-semibold mb-4 text-gray-800">Documents Ready for Scanning (5)</h4>
                      <motion.div 
                        className="border-2 border-gray-200 rounded-2xl overflow-hidden bg-white"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                        <div className="bg-gradient-to-r from-gray-50 to-orange-50 px-6 py-4 border-b border-gray-200">
                          <div className="grid grid-cols-4 gap-4 font-semibold text-gray-700 text-sm">
                            <div>Document Title</div>
                            <div>Student</div>
                            <div>Size</div>
                            <div>Status</div>
                          </div>
                        </div>
                        <div className="divide-y divide-gray-100">
                          {mockResults.map((result, index) => (
                            <motion.div
                              key={index}
                              className="px-6 py-4 hover:bg-orange-50 transition-colors duration-200"
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.4 + (index * 0.1) }}
                            >
                              <div className="grid grid-cols-4 gap-4 items-center">
                                <div className="font-medium text-gray-900">{result.title}</div>
                                <div className="text-gray-600">{result.student}</div>
                                <div className="text-gray-600">{Math.floor(Math.random() * 5) + 1} MB</div>
                                <div>
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    Ready
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          ))}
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
                        className="px-8 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl hover:from-orange-700 hover:to-red-700 font-semibold shadow-lg flex items-center"
                        onClick={handleScan}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Start Scanning
                        <Search size={16} className="ml-2" />
                      </motion.button>
                    </div>
                  </>
                ) : isScanning ? (
                  <motion.div 
                    className="text-center py-16"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <motion.div 
                      className="mx-auto w-24 h-24 rounded-full border-4 border-orange-100 border-t-orange-600 mb-8"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <h4 className="text-2xl font-bold text-gray-900 mb-4">Scanning in Progress</h4>
                    <p className="text-gray-600 mb-8 text-lg">Analyzing documents for plagiarism and AI content...</p>
                    
                    <div className="max-w-md mx-auto">
                      <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                      <div className="flex justify-between mt-3 text-sm text-gray-500">
                        <span>{progress < 30 ? 'Checking online sources' : 
                              progress < 60 ? 'Analyzing AI patterns' :
                              'Cross-comparing documents'}</span>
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
                    <h4 className="text-2xl font-bold text-gray-900 mb-4">Scan Complete!</h4>
                    <p className="text-gray-600 mb-8 text-lg">All 5 documents have been analyzed for plagiarism and AI content.</p>
                    
                    <motion.button 
                      className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 font-semibold shadow-lg flex items-center mx-auto"
                      onClick={() => setActiveTab('results')}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      View Results
                      <AlertTriangle size={16} className="ml-2" />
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
                  <AlertTriangle size={20} className="text-red-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
                    Detection Results
                  </h3>
                </div>
                <p className="text-gray-600 mb-8 text-lg">
                  Review detailed analysis results for plagiarism and AI-generated content detection.
                </p>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Summary of Results</h4>
                  <motion.div 
                    className="bg-gradient-to-r from-gray-50 to-red-50 p-6 rounded-2xl border border-gray-200"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      {[
                        { count: 2, label: 'Original Content', color: 'green', gradient: 'from-green-500 to-emerald-500' },
                        { count: 1, label: 'Mixed Content', color: 'amber', gradient: 'from-amber-500 to-orange-500' },
                        { count: 1, label: 'Potential Plagiarism', color: 'red', gradient: 'from-red-500 to-rose-500' },
                        { count: 1, label: 'High AI Content', color: 'purple', gradient: 'from-purple-500 to-pink-500' }
                      ].map((stat, index) => (
                        <motion.div
                          key={index}
                          className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-100"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.3 + (index * 0.1) }}
                          whileHover={{ scale: 1.05 }}
                        >
                          <div className={`text-4xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent mb-2`}>
                            {stat.count}
                          </div>
                          <div className="text-sm text-gray-600 font-medium">{stat.label}</div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </div>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Detailed Results</h4>
                  <motion.div 
                    className="border-2 border-gray-200 rounded-2xl overflow-hidden bg-white"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <div className="bg-gradient-to-r from-gray-50 to-red-50 px-6 py-4 border-b border-gray-200">
                      <div className="grid grid-cols-6 gap-4 font-semibold text-gray-700 text-sm">
                        <div>Document</div>
                        <div>Student</div>
                        <div>Plagiarism Score</div>
                        <div>AI Score</div>
                        <div>Status</div>
                        <div>Actions</div>
                      </div>
                    </div>
                    <div className="divide-y divide-gray-100">
                      {mockResults.map((result, index) => (
                        <motion.div
                          key={index}
                          className="px-6 py-4 hover:bg-red-50 transition-colors duration-200"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.5 + (index * 0.1) }}
                        >
                          <div className="grid grid-cols-6 gap-4 items-center">
                            <div className="font-medium text-gray-900">{result.title}</div>
                            <div className="text-gray-600">{result.student}</div>
                            <div className="flex items-center">
                              <span className={`font-semibold ${
                                result.plagiarismScore < 10 ? 'text-green-600' :
                                result.plagiarismScore < 20 ? 'text-amber-600' :
                                'text-red-600'
                              }`}>
                                {result.plagiarismScore}%
                              </span>
                              <div className="ml-2 w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full ${
                                    result.plagiarismScore < 10 ? 'bg-green-500' :
                                    result.plagiarismScore < 20 ? 'bg-amber-500' :
                                    'bg-red-500'
                                  }`} 
                                  style={{ width: `${result.plagiarismScore}%` }}
                                />
                              </div>
                            </div>
                            <div className="flex items-center">
                                                            <span className={`font-semibold ${
                                result.aiScore < 20 ? 'text-green-600' :
                                result.aiScore < 40 ? 'text-amber-600' :
                                'text-purple-600'
                              }`}>
                                {result.aiScore}%
                              </span>
                              <div className="ml-2 w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full ${
                                    result.aiScore < 20 ? 'bg-green-500' :
                                    result.aiScore < 40 ? 'bg-amber-500' :
                                    'bg-purple-500'
                                  }`} 
                                  style={{ width: `${result.aiScore}%` }}
                                />
                              </div>
                            </div>
                            <div>
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                result.status === 'Original Content' 
                                  ? 'bg-green-100 text-green-800' :
                                result.status === 'Mixed Content'
                                  ? 'bg-amber-100 text-amber-800' :
                                result.status === 'Potential Plagiarism'
                                  ? 'bg-red-100 text-red-800' :
                                'bg-purple-100 text-purple-800'
                              }`}>
                                {result.status}
                              </span>
                            </div>
                            <div>
                              <motion.button 
                                className="text-blue-600 hover:text-blue-800 font-medium"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                View Report
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </div>
                
                <div className="flex justify-between">
                  <motion.button 
                    className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-all duration-300"
                    onClick={() => setActiveTab('scan')}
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
                      Export Reports
                    </motion.button>
                    <motion.button 
                      className="px-6 py-3 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-xl hover:from-red-700 hover:to-pink-700 font-semibold shadow-lg flex items-center"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <BarChart2 size={16} className="mr-2" />
                      Detailed Analytics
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

export default PlagiarismDetection;

