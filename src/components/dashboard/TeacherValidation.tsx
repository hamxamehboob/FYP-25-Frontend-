import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, FileText, Upload, BarChart2, Award, CheckCircle, Book, XCircle, AlertCircle, Sparkles, Zap, Star, Target, X } from 'lucide-react';

const TeacherValidation: React.FC = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState(0);
  
  // Form fields
  const [title, setTitle] = useState('');
  const [gradeLevel, setGradeLevel] = useState('High School (9-12)');
  const [materialType, setMaterialType] = useState('Lesson Plan');
  const [educationalStandard, setEducationalStandard] = useState('Common Core State Standards');
  const [feedbackLevel, setFeedbackLevel] = useState('Standard - Balanced feedback');
  const [focusAreas, setFocusAreas] = useState<string[]>([
    'Content accuracy',
    'Pedagogy',
    'Inclusivity',
    'Engagement',
    'Assessment'
  ]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [error, setError] = useState<string>('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [error]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain'
    ];
    const maxSize = 20 * 1024 * 1024; // 20MB

    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Only PDF, DOC, DOCX, PPT, PPTX, and TXT files are allowed.');
      scrollToTop();
      return;
    }

    if (file.size > maxSize) {
      setError('File size exceeds 20MB limit. Please upload a smaller file.');
      scrollToTop();
      return;
    }

    if (file.size < 100) {
      setError('File appears to be empty. Please upload a file with content.');
      scrollToTop();
      return;
    }

    setUploadedFile(file);
    setError('');
  };

  const removeFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateAndProceed = () => {
    setError('');

    if (!uploadedFile) {
      setError('Please upload a teaching material file before proceeding.');
      scrollToTop();
      return;
    }

    if (!title.trim()) {
      setError('Please enter a title/subject for your teaching material.');
      scrollToTop();
      return;
    }

    setActiveTab('analyze');
    scrollToTop();
  };

  const toggleFocusArea = (area: string) => {
    if (focusAreas.includes(area)) {
      setFocusAreas(focusAreas.filter(a => a !== area));
    } else {
      setFocusAreas([...focusAreas, area]);
    }
  };

  const handleAnalyze = async () => {
    if (!uploadedFile) {
      setError('No file uploaded');
      scrollToTop();
      return;
    }

    if (focusAreas.length === 0) {
      setError('Please select at least one validation focus area.');
      scrollToTop();
      return;
    }

    setIsAnalyzing(true);
    setProgress(0);
    setError('');
    scrollToTop();

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 500);

      const formData = new FormData();
      formData.append('file', uploadedFile);
      formData.append('title', title);
      formData.append('gradeLevel', gradeLevel);
      formData.append('materialType', materialType);
      formData.append('educationalStandard', educationalStandard);
      formData.append('feedbackLevel', feedbackLevel);
      formData.append('focusAreas', JSON.stringify(focusAreas));

      const token = localStorage.getItem('auth:token');
      const headers: HeadersInit = {};
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch('http://localhost:5000/api/validation/validate', {
        method: 'POST',
        headers: headers,
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Validation failed');
      }

      const result = await response.json();
      setValidationResult(result);
      setProgress(100);
      setIsAnalyzing(false);
      setIsComplete(true);
      setActiveTab('results');
      scrollToTop();

    } catch (error) {
      console.error('Validation error:', error);
      setError(error instanceof Error ? error.message : 'An error occurred during validation');
      setIsAnalyzing(false);
      setProgress(0);
      scrollToTop();
    }
  };

  const resetValidation = () => {
    setUploadedFile(null);
    setValidationResult(null);
    setIsComplete(false);
    setIsAnalyzing(false);
    setProgress(0);
    setError('');
    setTitle('');
    setGradeLevel('High School (9-12)');
    setMaterialType('Lesson Plan');
    setEducationalStandard('Common Core State Standards');
    setFeedbackLevel('Standard - Balanced feedback');
    setFocusAreas(['Content accuracy', 'Pedagogy', 'Inclusivity', 'Engagement', 'Assessment']);
    setActiveTab('upload');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    scrollToTop();
  };

  const exportReport = () => {
    if (!validationResult) return;

    const { validation, fileName } = validationResult;
    
    const reportContent = `
TEACHER VALIDATION SYSTEM - COMPREHENSIVE REPORT
================================================

Material Details:
- Title: ${title}
- File Name: ${fileName}
- Grade Level: ${gradeLevel}
- Material Type: ${materialType}
- Educational Standard: ${educationalStandard}
- Analysis Date: ${new Date().toLocaleString()}

OVERALL ASSESSMENT
==================
Overall Score: ${validation.overallScore}/100
Quality Rating: ${validation.qualityRating}

DETAILED SCORES
===============
Content Accuracy: ${validation.scores.contentAccuracy}/100
Pedagogical Approach: ${validation.scores.pedagogy}/100
Inclusivity & Diversity: ${validation.scores.inclusivity}/100
Student Engagement: ${validation.scores.engagement}/100
Assessment Quality: ${validation.scores.assessment}/100

STANDARDS ALIGNMENT
===================
Aligned with Standards: ${validation.standardsAlignment.aligned ? 'YES' : 'NO'}
Alignment Score: ${validation.standardsAlignment.alignmentScore}/100
Aligned Standards:
${validation.standardsAlignment.alignedStandards.map((s: string) => `- ${s}`).join('\n')}
${validation.standardsAlignment.missingStandards.length > 0 ? `\nMissing Standards:\n${validation.standardsAlignment.missingStandards.map((s: string) => `- ${s}`).join('\n')}` : ''}

KEY STRENGTHS
=============
${validation.strengths.map((s: string, i: number) => `${i + 1}. ${s}`).join('\n')}

IMPROVEMENT OPPORTUNITIES
=========================
${validation.improvementOpportunities.map((opp: any, i: number) => `
${i + 1}. Issue: ${opp.issue}
   Suggestion: ${opp.suggestion}`).join('\n')}

RECOMMENDATIONS
===============
${validation.recommendations.map((r: string, i: number) => `${i + 1}. ${r}`).join('\n')}

ENHANCED CONTENT SUGGESTIONS
============================
${validation.enhancedContent}

SUPPLEMENTARY ACTIVITIES
========================
${validation.supplementaryActivities.map((a: string, i: number) => `${i + 1}. ${a}`).join('\n')}

================================================
Report generated by Smart Teach AI
${new Date().toLocaleString()}
    `.trim();

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `validation_report_${title.replace(/\s+/g, '_')}_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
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
          {/* Error Display */}
          {error && (
            <motion.div
              ref={errorRef}
              className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl flex items-center"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <XCircle size={24} className="text-red-500 mr-3 flex-shrink-0" />
              <p className="text-red-700 font-medium">{error}</p>
            </motion.div>
          )}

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
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                        placeholder="e.g., Introduction to Physics"
                      />
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-2">Grade Level</label>
                      <select 
                        value={gradeLevel}
                        onChange={(e) => setGradeLevel(e.target.value)}
                        className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                      >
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
                      { icon: Book, label: 'Lesson Plan' },
                      { icon: FileText, label: 'Curriculum' },
                      { icon: BarChart2, label: 'Assessment' },
                      { icon: CheckCircle, label: 'Activity' }
                    ].map((type, index) => (
                      <motion.button
                        key={index}
                        onClick={() => setMaterialType(type.label)}
                        className={`p-4 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center ${
                          materialType === type.label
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
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <motion.button 
                    onClick={() => fileInputRef.current?.click()}
                    className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:from-purple-600 hover:to-pink-600 font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Browse Files
                  </motion.button>
                </motion.div>

                {uploadedFile && (
                  <motion.div
                    className="mt-8 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <h5 className="font-semibold text-purple-800 mb-4">Uploaded File</h5>
                    <motion.div
                      className="flex items-center justify-between bg-white p-4 rounded-xl border border-purple-200"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      <div className="flex items-center">
                        <FileText size={20} className="text-purple-500 mr-3" />
                        <div>
                          <p className="font-medium text-gray-900">{uploadedFile.name}</p>
                          <p className="text-sm text-gray-500">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                      <motion.button
                        onClick={removeFile}
                        className="text-red-500 hover:text-red-700 p-2"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <X size={20} />
                      </motion.button>
                    </motion.div>
                  </motion.div>
                )}
                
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
                    onClick={validateAndProceed}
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
                            <select 
                              value={educationalStandard}
                              onChange={(e) => setEducationalStandard(e.target.value)}
                              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                            >
                              <option>Common Core State Standards</option>
                              <option>Next Generation Science Standards</option>
                              <option>International Baccalaureate Standards</option>
                              <option>State-Specific Standards</option>
                              <option>No Specific Standards</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Feedback Detail Level</label>
                            <select 
                              value={feedbackLevel}
                              onChange={(e) => setFeedbackLevel(e.target.value)}
                              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                            >
                              <option>Basic - Key points only</option>
                              <option>Standard - Balanced feedback</option>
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
                          { id: 'Content accuracy', label: 'Content accuracy and factual correctness', icon: Target },
                          { id: 'Pedagogy', label: 'Pedagogical approach and effectiveness', icon: Star },
                          { id: 'Inclusivity', label: 'Inclusivity and cultural sensitivity', icon: CheckCircle },
                          { id: 'Engagement', label: 'Student engagement and interactivity', icon: Zap },
                          { id: 'Assessment', label: 'Assessment and learning outcomes', icon: BarChart2 }
                        ].map((area, index) => (
                          <motion.div
                            key={area.id}
                            className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-pink-300 transition-all duration-300 cursor-pointer"
                            onClick={() => toggleFocusArea(area.id)}
                            whileHover={{ scale: 1.02 }}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <input 
                              type="checkbox" 
                              id={area.id} 
                              checked={focusAreas.includes(area.id)} 
                              onChange={() => {}}
                              className="mr-3 w-5 h-5 text-pink-500" 
                            />
                            <area.icon size={16} className="text-pink-500 mr-2" />
                            <label htmlFor={area.id} className="font-medium text-gray-700 cursor-pointer">{area.label}</label>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                    
                    {uploadedFile && (
                      <div className="mb-8">
                        <h4 className="font-semibold mb-4 text-gray-800">Material to Validate</h4>
                        <motion.div 
                          className="border-2 border-gray-200 rounded-2xl overflow-hidden bg-white"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 }}
                        >
                          <div className="bg-gradient-to-r from-gray-50 to-pink-50 p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <Book size={20} className="text-purple-600 mr-3" />
                                <div>
                                  <h5 className="font-semibold">{title} - {materialType}</h5>
                                  <p className="text-sm text-gray-500">{uploadedFile.name} - {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                  <p className="text-sm text-gray-500">Grade Level: {gradeLevel}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    )}
                    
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
            
            {activeTab === 'results' && validationResult && (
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
                        <span className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                          {validationResult.validation.overallScore}%
                        </span>
                      </motion.div>
                      <div>
                        <h5 className="text-2xl font-bold text-gray-900 mb-2">{validationResult.validation.qualityRating}</h5>
                        <p className="text-gray-600 text-lg">Your materials demonstrate {validationResult.validation.qualityRating.toLowerCase()} pedagogical practices</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      {[
                        { label: 'Content Accuracy', score: validationResult.validation.scores.contentAccuracy, gradient: 'from-green-500 to-emerald-500' },
                        { label: 'Pedagogy', score: validationResult.validation.scores.pedagogy, gradient: 'from-blue-500 to-cyan-500' },
                        { label: 'Inclusivity', score: validationResult.validation.scores.inclusivity, gradient: 'from-purple-500 to-pink-500' },
                        { label: 'Engagement', score: validationResult.validation.scores.engagement, gradient: 'from-amber-500 to-orange-500' },
                        { label: 'Assessment', score: validationResult.validation.scores.assessment, gradient: 'from-rose-500 to-red-500' }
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
                          <div className="flex flex-col items-center">
                            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                              <motion.div 
                                className={`h-2 rounded-full bg-gradient-to-r ${metric.gradient}`}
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

                    {validationResult.validation.standardsAlignment && (
                      <div className="mt-6 p-4 bg-white rounded-xl border border-gray-200">
                        <div className="flex items-center justify-between mb-3">
                          <h6 className="font-semibold text-gray-800">Standards Alignment</h6>
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            validationResult.validation.standardsAlignment.aligned 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {validationResult.validation.standardsAlignment.alignmentScore}% Aligned
                          </span>
                        </div>
                        {validationResult.validation.standardsAlignment.alignedStandards.length > 0 && (
                          <div className="text-sm text-gray-600">
                            <span className="font-medium">Aligned Standards:</span> {validationResult.validation.standardsAlignment.alignedStandards.join(', ')}
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                </div>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Key Strengths</h4>
                  <div className="space-y-4">
                    {validationResult.validation.strengths.map((strength: string, index: number) => (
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
                    {validationResult.validation.improvementOpportunities.map((opportunity: any, index: number) => (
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
                
                {validationResult.validation.recommendations && validationResult.validation.recommendations.length > 0 && (
                  <div className="mb-8">
                    <h4 className="font-semibold mb-4 text-gray-800">Recommendations</h4>
                    <div className="space-y-3">
                      {validationResult.validation.recommendations.map((recommendation: string, index: number) => (
                        <motion.div
                          key={index}
                          className="flex items-start p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 1.0 + (index * 0.1) }}
                        >
                          <Sparkles size={18} className="text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
                          <p className="text-blue-800">{recommendation}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {validationResult.validation.supplementaryActivities && validationResult.validation.supplementaryActivities.length > 0 && (
                  <div className="mb-8">
                    <h4 className="font-semibold mb-4 text-gray-800">Supplementary Activities</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {validationResult.validation.supplementaryActivities.map((activity: string, index: number) => (
                        <motion.div
                          key={index}
                          className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 1.2 + (index * 0.1) }}
                        >
                          <div className="flex items-start">
                            <div className="p-2 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg mr-3">
                              <Book size={18} className="text-purple-600" />
                            </div>
                            <p className="text-sm text-gray-700">{activity}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <motion.button 
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 font-semibold shadow-lg flex items-center"
                    onClick={resetValidation}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Upload size={16} className="mr-2" />
                    New Validation
                  </motion.button>
                  <div className="flex space-x-4">
                    <motion.button 
                      className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium flex items-center transition-all duration-300"
                      onClick={exportReport}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <FileText size={16} className="mr-2" />
                      Export Report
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


