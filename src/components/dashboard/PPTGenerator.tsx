import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Layers, Monitor, FileText, Download, Eye, Sparkles, Zap, Presentation, Palette, Settings, CheckCircle2, RefreshCw, Info, AlertCircle } from 'lucide-react';

import { useCredits } from '../../context/CreditContext';

const PPTGenerator: React.FC = () => {
   const { refreshCredits } = useCredits();
   const [activeTab, setActiveTab] = useState('upload');
   const [isGenerating, setIsGenerating] = useState(false);
   const [isComplete, setIsComplete] = useState(false);
   const [progress, setProgress] = useState(0);
   const [uploadedFile, setUploadedFile] = useState<File | null>(null);
   const [textContent, setTextContent] = useState('');
   const [presentationTitle, setPresentationTitle] = useState('');
   const [targetAudience, setTargetAudience] = useState('High School (9-12)');
  const [selectedTemplate, setSelectedTemplate] = useState('Modern Academic');
  const [error, setError] = useState<string | null>(null);
  const [generatedPresentation, setGeneratedPresentation] = useState<any>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Scroll to error when it appears
  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [error]);

  // Customization options
  const [slideCount, setSlideCount] = useState(10);
  const [contentDepth, setContentDepth] = useState('standard');
  
  // Advanced features
  const [includeAnimations, setIncludeAnimations] = useState(true);
  const [includeCharts, setIncludeCharts] = useState(false);
  const [includeImages, setIncludeImages] = useState(true);
  const [includeInteractive, setIncludeInteractive] = useState(false);  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check for .doc files (not supported)
      if (file.name.toLowerCase().endsWith('.doc') && !file.name.toLowerCase().endsWith('.docx')) {
        setError('Old .doc files are not supported. Please save your file as .docx (Word 2007 or later) and try again.');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }

      const allowedTypes = [
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain'
      ];

      if (!allowedTypes.includes(file.type)) {
        setError('Invalid file type. Please upload TXT or DOCX files only.');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }

      if (file.size > 50 * 1024 * 1024) { // 50MB
        setError('File size too large. Maximum size is 50MB.');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }

      setUploadedFile(file);
      setError(null);
      
      // Extract text from file
      try {
        const extractedText = await extractTextFromFile(file);
        setTextContent(extractedText);
      } catch (err) {
        console.error('Text extraction error:', err);
        setError(err instanceof Error ? err.message : 'Failed to extract text from file');
      }
    }
  };

  const extractTextFromFile = async (file: File): Promise<string> => {
    if (file.type === 'text/plain') {
      // Handle .txt files in browser
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target?.result as string;
          resolve(text);
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsText(file);
      });
    } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      // Handle .docx files via backend
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/files/extract-text`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to extract text from document');
      }
      
      const data = await response.json();
      return data.text;
    } else {
      throw new Error('Unsupported file type');
    }
  };

  const handleGenerate = async () => {
    if (!textContent.trim()) {
      setError('Please upload a file or enter text content.');
      return;
    }

    if (textContent.trim().length < 50) {
      setError('Content too short. Please provide at least 50 characters for presentation generation.');
      return;
    }

    setIsGenerating(true);
    setProgress(0);
    setError(null);

    try {
      // Map template name to backend ID
      const templateMap: { [key: string]: string } = {
        'Modern Academic': 'modern_academic',
        'Creative Colorful': 'creative_colorful',
        'Professional Clean': 'professional_clean',
        'Science & Tech': 'science_&_tech',
        'Minimalist': 'minimalist',
        'Educational Fun': 'educational_fun'
      };
      
      const templateId = templateMap[selectedTemplate] || 'modern_academic';

      const requestBody = JSON.stringify({
        content: textContent,
        title: presentationTitle || 'Generated Presentation',
        audience: targetAudience,
        template: templateId,
        slideCount: slideCount,
        contentDepth: contentDepth,
        includeImages: includeImages,
        includeCharts: includeCharts,
        includeInteractive: includeInteractive
      });
      
      const token = localStorage.getItem('auth:token');
      const headers: HeadersInit = { 
        'Content-Type': 'application/json'
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const endpoint = '/api/ppt/generate-from-text';

      // Simulate progress while API call is in progress
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 5, 90));
      }, 500);

      const response = await fetch(`${import.meta.env.VITE_API_URL}${endpoint}`, {
        method: 'POST',
        headers: headers,
        body: requestBody
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errorData = await response.json();
        
        if (errorData.insufficientCredits) {
          setError('Insufficient credits. Please recharge your account to continue using this tool.');
          setIsGenerating(false);
          setProgress(0);
          return;
        }

        let errorMessage = errorData.error || 'Failed to generate presentation';
        if (errorData.details) errorMessage += `: ${errorData.details}`;
        if (errorData.suggestion) errorMessage += `\n\nSuggestion: ${errorData.suggestion}`;
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      setGeneratedPresentation(data.presentation);
      setProgress(100);
      setIsGenerating(false);
      setIsComplete(true);
      
      // Refresh credits to reflect deduction
      refreshCredits();

    } catch (err) {
      console.error('Generation error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while generating the presentation');
      setIsGenerating(false);
      setProgress(0);
    }
  };

  const resetGenerator = () => {
    setIsComplete(false);
    setProgress(0);
    setUploadedFile(null);
    setTextContent('');
    setPresentationTitle('');
    setTargetAudience('High School (9-12)');
    setSelectedTemplate('Modern Academic');
    setSlideCount(10);
    setContentDepth('standard');
    setIncludeAnimations(true);
    setIncludeCharts(false);
    setIncludeImages(true);
    setIncludeInteractive(false);
    setError(null);
    setGeneratedPresentation(null);
    setActiveTab('upload'); // Reset to first tab
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    
    // Scroll to top of the page
    scrollToTop();
  };

  const scrollToTop = () => {
    // Scroll window to top
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    // Scroll main container to top if it exists
    const mainContainer = document.querySelector('.p-6.min-h-screen');
    if (mainContainer) {
      mainContainer.scrollTop = 0;
    }
    
    // Scroll any scrollable parent containers
    const scrollableContainers = document.querySelectorAll('[style*="overflow"]');
    scrollableContainers.forEach(container => {
      if (container instanceof HTMLElement) {
        container.scrollTop = 0;
      }
    });
    
    // Use requestAnimationFrame to ensure scroll happens after render
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });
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
            ? `bg-white text-teal-600 border-b-4 border-teal-500` 
            : 'bg-gray-50 bg-opacity-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900'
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

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50">
      {/* Floating Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-teal-200 to-cyan-200 rounded-full blur-3xl opacity-30"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 30, 0],
            y: [0, -20, 0]
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-cyan-200 to-blue-200 rounded-full blur-3xl opacity-30"
          animate={{
            scale: [1.2, 1, 1.2],
            x: [0, -25, 0],
            y: [0, 15, 0]
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      <motion.div 
        className="bg-white bg-opacity-80 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden border border-white border-opacity-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Enhanced Header */}
        <div className="bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 p-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black bg-opacity-10" />
          <div className="relative z-10 flex items-center">
            <motion.div
              className="bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl p-3 mr-4"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <Presentation size={32} className="text-white" />
            </motion.div>
            <div>
              <div className="flex items-center mb-2">
                <Sparkles size={16} className="mr-2" />
                <span className="text-sm font-semibold uppercase tracking-wider opacity-90">AI-Powered Creation</span>
              </div>
              <h1 className="text-3xl font-bold">PPT Generator</h1>
              <p className="text-white text-opacity-90 mt-1">Create stunning presentations with AI assistance</p>
            </div>
          </div>
        </div>

        {/* Enhanced Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50 bg-opacity-50">
          <TabButton 
            isActive={activeTab === 'upload'} 
            icon={Upload} 
            label="Upload Content" 
            onClick={() => { scrollToTop(); setActiveTab('upload'); }}
            gradient="from-teal-500 to-cyan-500"
          />
          <TabButton 
            isActive={activeTab === 'templates'} 
            icon={Layers} 
            label="Choose Template" 
            onClick={() => { scrollToTop(); setActiveTab('templates'); }}
            gradient="from-cyan-500 to-blue-500"
          />
          <TabButton 
            isActive={activeTab === 'preview'} 
            icon={Monitor} 
            label="Preview & Generate" 
            onClick={() => { scrollToTop(); setActiveTab('preview'); }}
            gradient="from-blue-500 to-indigo-500"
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
                  <Zap size={20} className="text-teal-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                    Upload Your Content
                  </h3>
                </div>
                <p className="text-gray-600 mb-8 text-lg">
                  Upload your lesson content as a document, or paste text directly to create your presentation.
                </p>

                {error && (
                  <motion.div
                    ref={errorRef}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center"
                  >
                    <AlertCircle size={20} className="text-red-500 mr-3" />
                    <span className="text-red-700 font-medium">{error}</span>
                  </motion.div>
                )}
                
                <motion.div
                  className="border-4 border-dashed border-teal-300 rounded-2xl p-12 text-center bg-gradient-to-br from-teal-50 to-cyan-50 hover:from-teal-100 hover:to-cyan-100 transition-all duration-300 cursor-pointer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileUpload}
                    accept=".txt,.docx"
                    className="hidden"
                  />
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Upload size={48} className="mx-auto text-teal-500 mb-4" />
                  </motion.div>
                  <p className="text-gray-700 mb-4 text-lg font-medium">
                    {uploadedFile ? `Selected: ${uploadedFile.name}` : 'Drag and drop your files here, or click to browse'}
                  </p>
                  <p className="text-gray-500 text-sm mb-6">
                    Supported formats: .txt, .docx (max 50MB)
                  </p>
                  <motion.button
                    type="button"
                    className="px-8 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl hover:from-teal-600 hover:to-cyan-600 font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                  >
                    Browse Files
                  </motion.button>
                </motion.div>
                
                <div className="mt-8">
                  <h4 className="font-semibold mb-4 text-gray-800">
                    {uploadedFile ? 'Extracted Content (editable)' : 'Or paste your content directly'}
                  </h4>
                  <div className="relative">
                    <motion.textarea
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-300 h-32"
                      placeholder="Paste your lesson content, notes, or outline here..."
                      value={textContent}
                      onChange={(e) => setTextContent(e.target.value)}
                      whileFocus={{ scale: 1.02 }}
                    />
                    <div className="absolute bottom-2 right-3 text-xs text-gray-500 bg-white px-2 py-1 rounded">
                      {textContent.length} characters {textContent.length < 50 && textContent.length > 0 && (
                        <span className="text-orange-500">(min. 50)</span>
                      )}
                    </div>
                  </div>
                  {uploadedFile && textContent && (
                    <p className="text-sm text-green-600 mt-2 flex items-center">
                      <CheckCircle2 size={16} className="mr-1" />
                      Text extracted from {uploadedFile.name} - You can edit it before generating
                    </p>
                  )}
                </div>
                
                <div className="mt-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Presentation Settings</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-2">Presentation Title</label>
                      <input
                        type="text"
                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-300"
                        placeholder="e.g., Introduction to Photosynthesis"
                        value={presentationTitle}
                        onChange={(e) => setPresentationTitle(e.target.value)}
                      />
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-2">Target Audience</label>
                      <select
                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-300"
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                      >
                        <option>Elementary School (K-5)</option>
                        <option>Middle School (6-8)</option>
                        <option>High School (9-12)</option>
                        <option>College/University</option>
                        <option>Professional/Corporate</option>
                      </select>
                    </motion.div>
                  </div>
                </div>
                
                <motion.div 
                  className="mt-8 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-2xl p-6 border border-teal-200"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="flex items-start">
                    <Sparkles size={24} className="text-teal-600 mr-4 flex-shrink-0 mt-1" />
                    <div>
                      <h5 className="font-semibold text-teal-800 mb-2">AI Enhancement Features</h5>
                      <ul className="text-teal-700 space-y-2">
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-teal-500 rounded-full mr-3" />
                          Automatic slide structure and layout optimization
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-cyan-500 rounded-full mr-3" />
                          Smart content summarization and key point extraction
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mr-3" />
                          Visual element suggestions and image recommendations
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-sky-500 rounded-full mr-3" />
                          Interactive elements and engagement features
                        </li>
                      </ul>
                    </div>
                  </div>
                </motion.div>
                

                <div className="mt-8 flex justify-end">
                  <motion.button
                    className="px-8 py-3 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-xl hover:from-teal-700 hover:to-cyan-700 font-semibold shadow-lg flex items-center"
                    onClick={() => {
                      if (!textContent.trim()) {
                        setError('Please upload a file or enter text content before proceeding.');
                        return;
                      }
                      if (textContent.trim().length < 50) {
                        setError('Content too short. Please provide at least 50 characters for presentation generation.');
                        return;
                      }
                      setError(null);
                      scrollToTop();
                      setActiveTab('templates');
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Next: Choose Template
                    <Layers size={16} className="ml-2" />
                  </motion.button>
                </div>
              </motion.div>
            )}
            
            {activeTab === 'templates' && (
              <motion.div
                key="templates"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center mb-6">
                  <Palette size={20} className="text-cyan-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                    Choose Your Template
                  </h3>
                </div>
                <p className="text-gray-600 mb-8 text-lg">
                  Select a professional template that matches your presentation style and audience.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {[
                    { name: 'Modern Academic', color: 'from-blue-500 to-cyan-500', selected: true },
                    { name: 'Creative Colorful', color: 'from-teal-500 to-emerald-500', selected: false },
                    { name: 'Professional Clean', color: 'from-gray-600 to-gray-800', selected: false },
                    { name: 'Science & Tech', color: 'from-green-500 to-teal-500', selected: false },
                                        { name: 'Minimalist', color: 'from-cyan-500 to-blue-500', selected: false },
                    { name: 'Educational Fun', color: 'from-orange-500 to-red-500', selected: false }
                  ].map((template, index) => (
                    <motion.div
                      key={index}
                      className={`relative rounded-2xl overflow-hidden cursor-pointer border-4 transition-all duration-300 ${
                        selectedTemplate === template.name ? 'border-teal-500 shadow-lg' : 'border-gray-200 hover:border-teal-300'
                      }`}
                      whileHover={{ scale: 1.05, y: -5 }}
                      whileTap={{ scale: 0.95 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => setSelectedTemplate(template.name)}
                    >
                      <div className={`h-32 bg-gradient-to-r ${template.color} relative`}>
                        <div className="absolute inset-0 bg-black bg-opacity-10" />
                        <div className="absolute top-2 right-2">
                          {selectedTemplate === template.name && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="bg-white rounded-full p-1"
                            >
                              <CheckCircle2 size={16} className="text-teal-500" />
                            </motion.div>
                          )}
                        </div>
                        <div className="absolute bottom-2 left-2 text-white">
                          <div className="w-8 h-1 bg-white bg-opacity-60 rounded mb-1" />
                          <div className="w-12 h-1 bg-white bg-opacity-40 rounded mb-1" />
                          <div className="w-6 h-1 bg-white bg-opacity-30 rounded" />
                        </div>
                      </div>
                      <div className="p-4 bg-white">
                        <h4 className="font-semibold text-gray-800">{template.name}</h4>
                        <p className="text-sm text-gray-500 mt-1">Perfect for educational content</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Customization Options</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <motion.div
                      className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <h5 className="font-medium mb-4 flex items-center">
                        <Layers size={16} className="mr-2 text-teal-500" />
                        Number of Slides
                      </h5>
                      <select 
                        value={slideCount}
                        onChange={(e) => setSlideCount(Number(e.target.value))}
                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-300"
                      >
                        <option value={5}>5 slides</option>
                        <option value={10}>10 slides</option>
                        <option value={15}>15 slides</option>
                        <option value={20}>20 slides</option>
                      </select>
                    </motion.div>
                    
                    <motion.div
                      className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <h5 className="font-medium mb-4 flex items-center">
                        <Settings size={16} className="mr-2 text-teal-500" />
                        Content Depth
                      </h5>
                      <select 
                        value={contentDepth}
                        onChange={(e) => setContentDepth(e.target.value)}
                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-300"
                      >
                        <option value="overview">Overview - Key points only</option>
                        <option value="standard">Standard - Balanced detail</option>
                        <option value="detailed">Detailed - Comprehensive coverage</option>
                      </select>
                    </motion.div>
                  </div>
                </div>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Advanced Features</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <motion.div
                      className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-teal-300 transition-all duration-300"
                      whileHover={{ scale: 1.02 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <input 
                        type="checkbox" 
                        id="animations" 
                        checked={includeAnimations}
                        onChange={(e) => setIncludeAnimations(e.target.checked)}
                        className="mr-3 w-5 h-5 text-teal-500" 
                      />
                      <Zap size={16} className="text-teal-500 mr-2" />
                      <label htmlFor="animations" className="font-medium text-gray-700 cursor-pointer">Add slide animations and transitions</label>
                    </motion.div>
                    
                    <motion.div
                      className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-teal-300 transition-all duration-300"
                      whileHover={{ scale: 1.02 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      <input 
                        type="checkbox" 
                        id="charts" 
                        checked={includeCharts}
                        onChange={(e) => setIncludeCharts(e.target.checked)}
                        className="mr-3 w-5 h-5 text-teal-500" 
                      />
                      <FileText size={16} className="text-teal-500 mr-2" />
                      <label htmlFor="charts" className="font-medium text-gray-700 cursor-pointer">Auto-generate charts from data</label>
                    </motion.div>
                    
                    <motion.div
                      className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-teal-300 transition-all duration-300"
                      whileHover={{ scale: 1.02 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <input 
                        type="checkbox" 
                        id="images" 
                        checked={includeImages}
                        onChange={(e) => setIncludeImages(e.target.checked)}
                        className="mr-3 w-5 h-5 text-teal-500" 
                      />
                      <Eye size={16} className="text-teal-500 mr-2" />
                      <label htmlFor="images" className="font-medium text-gray-700 cursor-pointer">AI-suggested relevant images</label>
                    </motion.div>
                    
                    <motion.div
                      className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-teal-300 transition-all duration-300"
                      whileHover={{ scale: 1.02 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <input 
                        type="checkbox" 
                        id="interactive" 
                        checked={includeInteractive}
                        onChange={(e) => setIncludeInteractive(e.target.checked)}
                        className="mr-3 w-5 h-5 text-teal-500" 
                      />
                      <Sparkles size={16} className="text-teal-500 mr-2" />
                      <label htmlFor="interactive" className="font-medium text-gray-700 cursor-pointer">Interactive elements and quizzes</label>
                    </motion.div>
                  </div>
                </div>
                
                <div className="flex justify-between">
                  <motion.button 
                    className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-all duration-300"
                    onClick={() => { scrollToTop(); setActiveTab('upload'); }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Back
                  </motion.button>
                  <motion.button 
                    className="px-8 py-3 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-xl hover:from-teal-700 hover:to-cyan-700 font-semibold shadow-lg flex items-center"
                    onClick={() => { scrollToTop(); setActiveTab('preview'); }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Next: Preview & Generate
                    <Monitor size={16} className="ml-2" />
                  </motion.button>
                </div>
              </motion.div>
            )}
            
            {activeTab === 'preview' && (
              <motion.div
                key="preview"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center mb-6">
                  <Monitor size={20} className="text-blue-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Preview & Generate
                  </h3>
                </div>
                
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start"
                  >
                    <AlertCircle size={20} className="text-red-500 mr-3 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <span className="text-red-700 font-medium block">{error}</span>
                      <button
                        onClick={() => setError(null)}
                        className="text-red-600 text-sm underline mt-2 hover:text-red-800"
                      >
                        Dismiss
                      </button>
                    </div>
                  </motion.div>
                )}
                
                {!isGenerating && !isComplete ? (
                  <>
                    <p className="text-gray-600 mb-8 text-lg">
                      Review your presentation settings and generate your AI-powered slides.
                    </p>
                    
                    <div className="mb-8">
                      <h4 className="font-semibold mb-4 text-gray-800">Presentation Summary</h4>
                      <motion.div
                        className="bg-gradient-to-r from-gray-50 to-pink-50 p-6 rounded-2xl border border-gray-200"
                        whileHover={{ scale: 1.01 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h5 className="font-medium text-gray-700 mb-2">Content Source</h5>
                            <p className="text-gray-600">
                              {uploadedFile ? `Uploaded: ${uploadedFile.name}` : textContent ? 'Text content provided' : 'No content selected'}
                            </p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-700 mb-2">Template</h5>
                            <p className="text-gray-600">{selectedTemplate}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-700 mb-2">Target Audience</h5>
                            <p className="text-gray-600">{targetAudience}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-700 mb-2">Title</h5>
                            <p className="text-gray-600">{presentationTitle || 'Generated Presentation'}</p>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                    

                    
                    <div className="mb-8">
                      <h4 className="font-semibold mb-4 text-gray-800">Preview Structure</h4>
                      <div className="space-y-3">
                        <motion.div
                          className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-pink-300 transition-all duration-300"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white flex items-center justify-center text-sm font-bold mr-4">
                            1
                          </div>
                          <div className="flex-1">
                            <h5 className="font-medium text-gray-900">Title Slide</h5>
                            <p className="text-sm text-gray-600">{presentationTitle || 'Presentation Title'}</p>
                          </div>
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            title
                          </span>
                        </motion.div>
                        
                        <motion.div
                          className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-pink-300 transition-all duration-300"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 }}
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white flex items-center justify-center text-sm font-bold mr-4">
                            2-{slideCount - 1}
                          </div>
                          <div className="flex-1">
                            <h5 className="font-medium text-gray-900">Content Slides</h5>
                            <p className="text-sm text-gray-600">AI-generated based on your {uploadedFile ? 'uploaded file' : 'content'}</p>
                          </div>
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            content
                          </span>
                        </motion.div>
                        
                        <motion.div
                          className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-pink-300 transition-all duration-300"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.2 }}
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white flex items-center justify-center text-sm font-bold mr-4">
                            {slideCount}
                          </div>
                          <div className="flex-1">
                            <h5 className="font-medium text-gray-900">Summary & Conclusion</h5>
                            <p className="text-sm text-gray-600">Key takeaways and review</p>
                          </div>
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            summary
                          </span>
                        </motion.div>
                      </div>
                    </div>
                                        {!textContent && (
                      <motion.div
                        className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-center"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <AlertCircle size={20} className="text-orange-500 mr-3" />
                        <span className="text-orange-700">Please go back and upload a file or enter content before generating.</span>
                      </motion.div>
                    )}
                    
                    <div className="flex justify-between">
                      <motion.button 
                        className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-all duration-300"
                        onClick={() => { scrollToTop(); setActiveTab('templates'); }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Back
                      </motion.button>
                      <motion.button 
                        className={`px-8 py-3 rounded-xl font-semibold shadow-lg flex items-center ${
                          textContent 
                            ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white hover:from-pink-700 hover:to-rose-700' 
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                        onClick={handleGenerate}
                        disabled={!textContent}
                        whileHover={textContent ? { scale: 1.05 } : {}}
                        whileTap={textContent ? { scale: 0.95 } : {}}
                      >
                        Generate Presentation
                        <Sparkles size={16} className="ml-2" />
                      </motion.button>
                    </div>
                  </>
                ) : isGenerating ? (
                  <motion.div 
                    className="text-center py-16"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <motion.div 
                      className="mx-auto w-24 h-24 rounded-full border-4 border-pink-100 border-t-pink-600 mb-8"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <h4 className="text-2xl font-bold text-gray-900 mb-4">Creating Your Presentation</h4>
                    <p className="text-gray-600 mb-8 text-lg">AI is crafting beautiful slides from your content...</p>
                    
                    <div className="max-w-md mx-auto">
                      <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-gradient-to-r from-pink-500 to-rose-500 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                      <div className="flex justify-between mt-3 text-sm text-gray-500">
                        <span>{progress < 30 ? 'Analyzing content structure' : 
                              progress < 60 ? 'Designing slide layouts' :
                              progress < 90 ? 'Adding visual elements' :
                              'Finalizing presentation'}</span>
                        <span className="font-semibold">{progress}%</span>
                      </div>
                    </div>
                    
                    <div className="mt-8 grid grid-cols-3 gap-4 max-w-md mx-auto">
                      {[1, 2, 3].map((i) => (
                        <motion.div
                          key={i}
                          className="bg-gray-100 rounded-lg h-16 flex items-center justify-center"
                          animate={{ 
                            scale: [1, 1.1, 1],
                            opacity: [0.5, 1, 0.5]
                          }}
                          transition={{ 
                            duration: 1.5, 
                            repeat: Infinity, 
                            delay: i * 0.2 
                          }}
                        >
                          <Presentation size={20} className="text-gray-400" />
                        </motion.div>
                      ))}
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
                      <CheckCircle2 size={48} className="text-green-600" />
                    </motion.div>
                    <h4 className="text-2xl font-bold text-gray-900 mb-4">Presentation Ready!</h4>
                    <p className="text-gray-600 mb-8 text-lg">Your AI-generated presentation has been created successfully.</p>
                    
                    <div className="mb-8">
                      <h5 className="font-semibold mb-4 text-gray-800">Generated Presentation Details</h5>
                      <motion.div
                        className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-200 max-w-4xl mx-auto"
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                          <div className="text-center">
                            <div className="text-3xl font-bold text-green-600 mb-2">
                              {generatedPresentation?.slideCount || 10}
                            </div>
                            <div className="text-sm text-green-700 font-medium">Total Slides</div>
                          </div>
                          <div className="text-center">
                            <div className="text-xl font-bold text-emerald-600 mb-2 break-words px-2">
                              {selectedTemplate}
                            </div>
                            <div className="text-sm text-emerald-700 font-medium">Template</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-teal-600 mb-2 break-words px-2">
                              {targetAudience}
                            </div>
                            <div className="text-sm text-teal-700 font-medium">Audience</div>
                          </div>
                          <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600 mb-2">
                              ✓
                            </div>
                            <div className="text-sm text-blue-700 font-medium">Ready to Use</div>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                      <motion.button
                        className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 font-semibold shadow-lg flex items-center"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={async () => {
                          if (generatedPresentation?.id) {
                            try {
                              console.log('[PPT Download] Starting download for ID:', generatedPresentation.id);
                              const response = await fetch(`${import.meta.env.VITE_API_URL}/api/ppt/presentation/${generatedPresentation.id}/download`);
                              console.log('[PPT Download] Response status:', response.status);
                              
                              if (response.ok) {
                                const blob = await response.blob();
                                console.log('[PPT Download] Blob size:', blob.size);
                                
                                if (blob.size === 0) {
                                  throw new Error('Downloaded file is empty');
                                }
                                
                                const url = window.URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `${presentationTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'presentation'}.pptx`;
                                document.body.appendChild(a);
                                a.click();
                                
                                // Clean up
                                setTimeout(() => {
                                  window.URL.revokeObjectURL(url);
                                  document.body.removeChild(a);
                                }, 100);
                                
                                console.log('[PPT Download] Download triggered successfully');
                              } else {
                                const errorData = await response.json().catch(() => ({}));
                                console.error('[PPT Download] Download failed:', errorData);
                                setError(errorData.error || 'Failed to download presentation. Please try again.');
                              }
                            } catch (error) {
                              console.error('[PPT Download] Download error:', error);
                              setError(error instanceof Error ? error.message : 'Failed to download presentation. Please try again.');
                            }
                          } else {
                            console.error('[PPT Download] No presentation ID available');
                            setError('Presentation ID not found. Please regenerate the presentation.');
                          }
                        }}
                      >
                        <Download size={16} className="mr-2" />
                        Download PPT
                      </motion.button>
                    </div>
                    
                    <div className="mt-8">
                      <motion.button 
                        className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-all duration-300 flex items-center mx-auto"
                        onClick={resetGenerator}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <RefreshCw size={16} className="mr-2" />
                        Create Another Presentation
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default PPTGenerator;

                    
