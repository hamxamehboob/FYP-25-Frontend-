import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Upload, AlertTriangle, BarChart2, FileText, CheckCircle, AlertCircle, Sparkles, Zap, Shield, Eye, X, XCircle } from 'lucide-react';

const PlagiarismDetection: React.FC = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [scanResults, setScanResults] = useState<any[]>([]);
  const [error, setError] = useState<string>('');
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [courseName, setCourseName] = useState('');
  const [selectedResult, setSelectedResult] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Scroll to error when it appears
  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [error]);

  // Scroll to top when switching tabs
  useEffect(() => {
    // Try to scroll the container first, then fallback to window
    if (containerRef.current) {
      const scrollableParent = containerRef.current.closest('.overflow-auto, .overflow-y-auto, [style*="overflow"]');
      if (scrollableParent) {
        scrollableParent.scrollTo({ top: 0, behavior: 'instant' });
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [activeTab]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const validFiles = files.filter(file => {
      const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
      const maxSize = 50 * 1024 * 1024; // 50MB
      return validTypes.includes(file.type) && file.size <= maxSize;
    });

    if (validFiles.length !== files.length) {
      setError('Some files were rejected. Only PDF, DOC, DOCX, and TXT files under 50MB are allowed.');
    }

    setUploadedFiles(prev => [...prev, ...validFiles]);
    setError('');
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleScan = async () => {
    if (uploadedFiles.length === 0) {
      setError('Please upload at least one file to scan.');
      scrollToTop();
      return;
    }

    setIsScanning(true);
    setProgress(0);
    setError('');
    setScanResults([]);
    setScanComplete(false);
    scrollToTop();

    try {
      const results = [];
      const totalFiles = uploadedFiles.length;

      for (let i = 0; i < totalFiles; i++) {
        const file = uploadedFiles[i];
        
        // Update progress at the start of processing each file
        const startProgress = Math.round((i / totalFiles) * 100);
        setProgress(startProgress);
        
        // Small delay to ensure UI updates
        await new Promise(resolve => setTimeout(resolve, 100));

        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', assignmentTitle || file.name);
        formData.append('language', 'auto');
        formData.append('country', 'us');

        const token = localStorage.getItem('auth:token');
        const headers: HeadersInit = {};
        
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/plagiarism/check`, {
          method: 'POST',
          headers: headers,
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          if (errorData.insufficientCredits) {
            setError('Insufficient credits. Please recharge your account to continue using this tool.');
            setIsScanning(false);
            setProgress(0);
            return;
          }
          throw new Error(`Failed to scan ${file.name}: ${errorData.error || response.statusText}`);
        }

        const result = await response.json();
        results.push({
          ...result,
          fileName: file.name,
          fileSize: file.size,
        });

        // Update progress after completing each file
        const endProgress = Math.round(((i + 1) / totalFiles) * 100);
        setProgress(endProgress);
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      setScanResults(results);
      setProgress(100);
      setScanComplete(true);
      setIsScanning(false);
    } catch (error) {
      console.error('Scan error:', error);
      setError(error instanceof Error ? error.message : 'An error occurred during scanning');
      setIsScanning(false);
      setActiveTab('results'); // Switch to results tab so user can see the error
      scrollToTop();
    }
  };

  const getStatusFromScore = (plagiarismScore: number, aiScore: number) => {
    if (plagiarismScore < 10 && aiScore < 20) return 'Original Content';
    if (plagiarismScore > 30 || aiScore > 60) return 'High Risk';
    if (plagiarismScore > 20 || aiScore > 40) return 'Potential Issue';
    return 'Mixed Content';
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const exportSingleReport = (result: any) => {
    const reportContent = `
PLAGIARISM & AI CONTENT DETECTION REPORT
========================================

Document: ${result.fileName}
File Size: ${(result.fileSize / 1024 / 1024).toFixed(2)} MB
Analysis Date: ${result.processedAt ? new Date(result.processedAt).toLocaleString() : new Date().toLocaleString()}
Assignment: ${assignmentTitle || 'N/A'}
Course: ${courseName || 'N/A'}

DETECTION SCORES
================
Plagiarism Score: ${result.result?.plagiarismScore || 0}%
AI Content Score: ${result.result?.aiScore || 0}%
Overall Status: ${getStatusFromScore(result.result?.plagiarismScore || 0, result.result?.aiScore || 0)}

PLAGIARISM ANALYSIS
===================
Confidence: ${result.result?.plagiarismConfidence || 0}%
Suspicious Sources Found: ${result.sources?.length || 0}
Details: ${result.result?.plagiarismDetails || 'No details available'}

AI CONTENT ANALYSIS
===================
Confidence: ${result.result?.aiConfidence || 0}%
Details: ${result.result?.aiDetails || 'No details available'}

AI INDICATORS:
${result.result?.aiIndicators ? Object.entries(result.result.aiIndicators)
  .map(([key, value]) => `- ${key.replace(/([A-Z])/g, ' $1').trim()}: ${value ? 'YES' : 'NO'}`)
  .join('\n') : 'No indicators available'}

SUSPICIOUS CONTENT SEGMENTS
============================
${result.sources && result.sources.length > 0 
  ? result.sources.map((source: any, index: number) => `
${index + 1}. ${source.url}
   Text: "${source.text?.substring(0, 200) || 'N/A'}"
   Reason: ${source.reason || 'N/A'}
`).join('\n')
  : 'No suspicious segments found'}

========================================
Report generated by Smart Teach AI
${new Date().toLocaleString()}
    `.trim();

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plagiarism_report_${result.fileName.replace(/\.[^/.]+$/, '')}_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const exportAllReports = () => {
    const reportContent = `
PLAGIARISM & AI CONTENT DETECTION - BATCH REPORT
================================================

Assignment: ${assignmentTitle || 'N/A'}
Course: ${courseName || 'N/A'}
Total Documents Analyzed: ${scanResults.length}
Analysis Date: ${new Date().toLocaleString()}

SUMMARY
=======
Original Content: ${scanResults.filter(r => getStatusFromScore(r.result?.plagiarismScore || 0, r.result?.aiScore || 0) === 'Original Content').length}
Mixed Content: ${scanResults.filter(r => getStatusFromScore(r.result?.plagiarismScore || 0, r.result?.aiScore || 0) === 'Mixed Content').length}
Potential Issue: ${scanResults.filter(r => getStatusFromScore(r.result?.plagiarismScore || 0, r.result?.aiScore || 0) === 'Potential Issue').length}
High Risk: ${scanResults.filter(r => getStatusFromScore(r.result?.plagiarismScore || 0, r.result?.aiScore || 0) === 'High Risk').length}

DETAILED RESULTS
================

${scanResults.map((result, index) => `
Document ${index + 1}: ${result.fileName}
--------------------------------------------------
File Size: ${(result.fileSize / 1024 / 1024).toFixed(2)} MB
Plagiarism Score: ${result.result?.plagiarismScore || 0}%
AI Content Score: ${result.result?.aiScore || 0}%
Status: ${getStatusFromScore(result.result?.plagiarismScore || 0, result.result?.aiScore || 0)}
Suspicious Sources: ${result.sources?.length || 0}
Plagiarism Confidence: ${result.result?.plagiarismConfidence || 0}%
AI Confidence: ${result.result?.aiConfidence || 0}%
`).join('\n')}

================================================
Report generated by Smart Teach AI
${new Date().toLocaleString()}
    `.trim();

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plagiarism_batch_report_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const resetScan = () => {
    setUploadedFiles([]);
    setScanResults([]);
    setScanComplete(false);
    setProgress(0);
    setError('');
    setActiveTab('upload');
    setAssignmentTitle('');
    setCourseName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    scrollToTop();
  };

  const validateAndProceedToScan = () => {
    setError('');

    // Validation 1: Check if files are uploaded
    if (uploadedFiles.length === 0) {
      setError('Please upload at least one document before proceeding to scan.');
      scrollToTop();
      return;
    }

    // Validation 2: Check if assignment title is provided
    if (!assignmentTitle.trim()) {
      setError('Please enter an assignment title before proceeding.');
      scrollToTop();
      return;
    }

    // Validation 3: Check if course name is provided (optional but recommended)
    if (!courseName.trim()) {
      setError('Please enter a course name. This helps organize your results.');
      scrollToTop();
      return;
    }

    // Validation 4: Check file content is not empty (basic size check)
    const tooSmallFiles = uploadedFiles.filter(file => file.size < 100); // Less than 100 bytes
    if (tooSmallFiles.length > 0) {
      setError(`The following file(s) appear to be empty or too small: ${tooSmallFiles.map(f => f.name).join(', ')}. Please upload files with actual content.`);
      scrollToTop();
      return;
    }

    // Validation 5: Check for excessively large files
    const tooLargeFiles = uploadedFiles.filter(file => file.size > 50 * 1024 * 1024); // Over 50MB
    if (tooLargeFiles.length > 0) {
      setError(`The following file(s) exceed the 50MB limit: ${tooLargeFiles.map(f => f.name).join(', ')}. Please upload smaller files.`);
      scrollToTop();
      return;
    }

    // Validation 6: Check for duplicate filenames
    const fileNames = uploadedFiles.map(f => f.name);
    const duplicates = fileNames.filter((name, index) => fileNames.indexOf(name) !== index);
    if (duplicates.length > 0) {
      setError(`Duplicate file names detected: ${[...new Set(duplicates)].join(', ')}. Please rename or remove duplicate files.`);
      scrollToTop();
      return;
    }

    // All validations passed, proceed to scan tab
    setActiveTab('scan');
    scrollToTop();
  };

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50">
      {/* Floating Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-cyan-200 to-sky-200 rounded-full blur-3xl opacity-30"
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
          className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-blue-200 to-indigo-200 rounded-full blur-3xl opacity-30"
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
        <div className="bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-500 p-6 text-white relative overflow-hidden">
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
            gradient="from-cyan-500 to-sky-500"
          />
          <TabButton
            isActive={activeTab === 'scan'}
            icon={Search}
            label="Scan Content"
            onClick={() => setActiveTab('scan')}
            gradient="from-sky-500 to-blue-500"
          />
          <TabButton
            isActive={activeTab === 'results'}
            icon={AlertTriangle}
            label="Detection Results"
            onClick={() => setActiveTab('results')}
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
                  <Zap size={20} className="text-cyan-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-sky-600 bg-clip-text text-transparent">
                    Upload Documents for Analysis
                  </h3>
                </div>
                <p className="text-gray-600 mb-8 text-lg">
                  Upload student assignments to detect plagiarism and AI-generated content with advanced algorithms.
                </p>

                {error && (
                  <motion.div
                    ref={errorRef}
                    className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <AlertCircle size={20} className="text-red-500 mr-3" />
                    <span className="text-red-700 font-medium">{error}</span>
                  </motion.div>
                )}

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
                        value={assignmentTitle}
                        onChange={(e) => setAssignmentTitle(e.target.value)}
                        className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-300"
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
                        value={courseName}
                        onChange={(e) => setCourseName(e.target.value)}
                        className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-300"
                        placeholder="e.g., English 101"
                      />
                    </motion.div>
                  </div>
                </div>

                <motion.div
                  className="border-3 border-dashed border-cyan-300 rounded-2xl p-12 text-center bg-gradient-to-br from-cyan-50 to-sky-50 hover:from-cyan-100 hover:to-sky-100 transition-all duration-300"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Upload size={48} className="mx-auto text-cyan-500 mb-4" />
                  </motion.div>
                  <p className="text-gray-700 mb-4 text-lg font-medium">
                    Drag and drop files here, or click to browse
                  </p>
                  <p className="text-gray-500 text-sm mb-6">
                    Supported formats: .pdf, .doc, .docx, .txt (max 50MB per file)
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <motion.button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-sky-500 text-white rounded-xl hover:from-cyan-600 hover:to-sky-600 font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Browse Files
                  </motion.button>
                </motion.div>

                {uploadedFiles.length > 0 && (
                  <motion.div
                    className="mt-8 bg-gradient-to-r from-cyan-50 to-sky-50 rounded-2xl p-6 border border-cyan-200"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <h5 className="font-semibold text-cyan-800 mb-4">Uploaded Files ({uploadedFiles.length})</h5>
                    <div className="space-y-3">
                      {uploadedFiles.map((file, index) => (
                        <motion.div
                          key={index}
                          className="flex items-center justify-between bg-white p-4 rounded-xl border border-cyan-200"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <div className="flex items-center">
                            <FileText size={20} className="text-cyan-500 mr-3" />
                            <div>
                              <p className="font-medium text-gray-900">{file.name}</p>
                              <p className="text-sm text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                          </div>
                          <motion.button
                            onClick={() => removeFile(index)}
                            className="text-red-500 hover:text-red-700 p-2"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <X size={20} />
                          </motion.button>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}


                <motion.div
                  className="mt-8 bg-gradient-to-r from-cyan-50 to-sky-50 rounded-2xl p-6 border border-cyan-200"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="flex items-start">
                    <AlertCircle size={24} className="text-cyan-600 mr-4 flex-shrink-0 mt-1" />
                    <div>
                      <h5 className="font-semibold text-cyan-800 mb-2">Advanced Detection Capabilities</h5>
                      <ul className="text-cyan-700 space-y-2">
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-cyan-500 rounded-full mr-3" />
                          Plagiarism from online sources, journals, and books
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-sky-500 rounded-full mr-3" />
                          Content generated by AI tools (ChatGPT, Bard, etc.)
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mr-3" />
                          Paraphrased content without proper attribution
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-indigo-500 rounded-full mr-3" />
                          Cross-checking against other student submissions
                        </li>
                      </ul>
                    </div>
                  </div>
                </motion.div>

                <div className="mt-8 flex justify-end">
                  <motion.button
                    className="px-8 py-3 bg-gradient-to-r from-cyan-600 to-sky-600 text-white rounded-xl hover:from-cyan-700 hover:to-sky-700 font-semibold shadow-lg flex items-center"
                    onClick={validateAndProceedToScan}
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
                  <Search size={20} className="text-sky-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent">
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
                        className="bg-gradient-to-r from-gray-50 to-sky-50 p-6 rounded-2xl border border-gray-200"
                        whileHover={{ scale: 1.01 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Detection Sensitivity</label>
                            <select className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all duration-300">
                              <option>High - Catch all potential issues</option>
                              <option selected>Standard - Balanced approach</option>
                              <option>Low - Only flag obvious cases</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Similarity Threshold (%)</label>
                            <input
                              type="number"
                              min="1"
                              max="100"
                              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all duration-300"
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
                            className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-sky-300 transition-all duration-300"
                            whileHover={{ scale: 1.02 }}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <input type="checkbox" id={option.id} checked className="mr-3 w-5 h-5 text-sky-500" />
                            <option.icon size={16} className="text-sky-500 mr-2" />
                            <label htmlFor={option.id} className="font-medium text-gray-700">{option.label}</label>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    <div className="mb-8">
                      <h4 className="font-semibold mb-4 text-gray-800">Documents Ready for Scanning ({uploadedFiles.length})</h4>
                      <motion.div
                        className="border-2 border-gray-200 rounded-2xl overflow-hidden bg-white"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                        <div className="bg-gradient-to-r from-gray-50 to-sky-50 px-6 py-4 border-b border-gray-200">
                          <div className="grid grid-cols-4 gap-4 font-semibold text-gray-700 text-sm">
                            <div>Document Title</div>
                            <div>Student</div>
                            <div>Size</div>
                            <div>Status</div>
                          </div>
                        </div>
                        <div className="divide-y divide-gray-100">
                          {uploadedFiles.map((file, index) => (
                            <motion.div
                              key={index}
                              className="px-6 py-4 hover:bg-sky-50 transition-colors duration-200"
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.4 + (index * 0.1) }}
                            >
                              <div className="grid grid-cols-4 gap-4 items-center">
                                <div className="font-medium text-gray-900">{file.name}</div>
                                <div className="text-gray-600">Student {index + 1}</div>
                                <div className="text-gray-600">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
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
                        className="px-8 py-3 bg-gradient-to-r from-sky-600 to-blue-600 text-white rounded-xl hover:from-sky-700 hover:to-blue-700 font-semibold shadow-lg flex items-center"
                        onClick={handleScan}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={uploadedFiles.length === 0}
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
                      className="mx-auto w-24 h-24 rounded-full border-4 border-sky-100 border-t-sky-600 mb-8"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <h4 className="text-2xl font-bold text-gray-900 mb-4">Scanning in Progress</h4>
                    <p className="text-gray-600 mb-8 text-lg">Analyzing documents for plagiarism and AI content...</p>

                    <div className="max-w-md mx-auto">
                      <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-sky-500 to-blue-500 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                      <div className="flex justify-between mt-3 text-sm text-gray-500">
                        <span>{progress < 50 ? 'Uploading files...' : 'Analyzing content...'}</span>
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
                    <p className="text-gray-600 mb-8 text-lg">All {scanResults.length} documents have been analyzed for plagiarism and AI content.</p>

                    <div className="flex items-center justify-center space-x-4">
                      <motion.button
                        className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 font-semibold shadow-lg flex items-center"
                        onClick={() => setActiveTab('results')}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        View Results
                        <AlertTriangle size={16} className="ml-2" />
                      </motion.button>
                      <motion.button
                        className="px-8 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 font-semibold shadow-lg flex items-center"
                        onClick={resetScan}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Upload size={16} className="mr-2" />
                        New Scan
                      </motion.button>
                    </div>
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
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                      <motion.div
                        className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-100"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 }}
                        whileHover={{ scale: 1.05 }}
                      >
                        <div className="text-4xl font-bold bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent mb-2">
                          {scanResults.length}
                        </div>
                        <div className="text-sm text-gray-600 font-medium">Total Documents</div>
                      </motion.div>

                      <motion.div
                        className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-100"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.4 }}
                        whileHover={{ scale: 1.05 }}
                      >
                        <div className="text-4xl font-bold bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent mb-2">
                          {Math.round(scanResults.reduce((sum, r) => {
                            const plagiarism = r.result?.plagiarismScore || 0;
                            const ai = r.result?.aiScore || 0;
                            const original = Math.max(0, 100 - plagiarism - ai);
                            return sum + original;
                          }, 0) / scanResults.length)}%
                        </div>
                        <div className="text-sm text-gray-600 font-medium">Original Content</div>
                      </motion.div>

                      <motion.div
                        className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-100"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                        whileHover={{ scale: 1.05 }}
                      >
                        <div className="text-4xl font-bold bg-gradient-to-r from-red-500 to-rose-500 bg-clip-text text-transparent mb-2">
                          {Math.round(scanResults.reduce((sum, r) => sum + (r.result?.plagiarismScore || 0), 0) / scanResults.length)}%
                        </div>
                        <div className="text-sm text-gray-600 font-medium">Plagiarism</div>
                      </motion.div>

                      <motion.div
                        className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-100"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.6 }}
                        whileHover={{ scale: 1.05 }}
                      >
                        <div className="text-4xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent mb-2">
                          {Math.round(scanResults.reduce((sum, r) => sum + (r.result?.aiScore || 0), 0) / scanResults.length)}%
                        </div>
                        <div className="text-sm text-gray-600 font-medium">AI Content</div>
                      </motion.div>

                      <motion.div
                        className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-100"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.7 }}
                        whileHover={{ scale: 1.05 }}
                      >
                        <div className="text-4xl font-bold bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent mb-2">
                          {scanResults.reduce((sum, r) => sum + (r.sources?.length || 0), 0)}
                        </div>
                        <div className="text-sm text-gray-600 font-medium">Total Sources</div>
                      </motion.div>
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
                      <div className="grid grid-cols-12 gap-4 font-semibold text-gray-700 text-sm">
                        <div className="col-span-3">Document</div>
                        <div className="col-span-2">Plagiarism Score</div>
                        <div className="col-span-2">AI Score</div>
                        <div className="col-span-2">Sources Found</div>
                        <div className="col-span-2">Status</div>
                        <div className="col-span-1">Actions</div>
                      </div>
                    </div>
                    <div className="divide-y divide-gray-100">
                      {scanResults.map((result, index) => (
                        <motion.div
                          key={index}
                          className="px-6 py-4 hover:bg-red-50 transition-colors duration-200"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.5 + (index * 0.1) }}
                        >
                          <div className="grid grid-cols-12 gap-4 items-center">
                            <div className="col-span-3 font-medium text-gray-900 truncate" title={result.fileName}>{result.fileName}</div>
                            <div className="col-span-2 flex items-center">
                              <span className={`font-semibold ${
                                (result.result?.plagiarismScore || 0) < 10 ? 'text-green-600' :
                                (result.result?.plagiarismScore || 0) < 20 ? 'text-amber-600' :
                                'text-red-600'
                              }`}>
                                {result.result?.plagiarismScore || 0}%
                              </span>
                              <div className="ml-2 w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    (result.result?.plagiarismScore || 0) < 10 ? 'bg-green-500' :
                                    (result.result?.plagiarismScore || 0) < 20 ? 'bg-amber-500' :
                                    'bg-red-500'
                                  }`}
                                  style={{ width: `${Math.min(result.result?.plagiarismScore || 0, 100)}%` }}
                                />
                              </div>
                            </div>
                            <div className="col-span-2 flex items-center">
                              <span className={`font-semibold ${
                                (result.result?.aiScore || 0) < 20 ? 'text-green-600' :
                                (result.result?.aiScore || 0) < 60 ? 'text-amber-600' :
                                'text-purple-600'
                              }`}>
                                {result.result?.aiScore || 0}%
                              </span>
                              <div className="ml-2 w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full ${
                                    (result.result?.aiScore || 0) < 20 ? 'bg-green-500' :
                                    (result.result?.aiScore || 0) < 60 ? 'bg-amber-500' :
                                    'bg-purple-500'
                                  }`}
                                  style={{ width: `${Math.min(result.result?.aiScore || 0, 100)}%` }} 
                                />
                              </div>
                            </div>
                            <div className="col-span-2 text-gray-600">{result.sources?.length || 0} sources</div>
                            <div className="col-span-2">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                getStatusFromScore(result.result?.plagiarismScore || 0, result.result?.aiScore || 0) === 'Original Content'
                                  ? 'bg-green-100 text-green-800' :
                                getStatusFromScore(result.result?.plagiarismScore || 0, result.result?.aiScore || 0) === 'Mixed Content'
                                  ? 'bg-amber-100 text-amber-800' :
                                getStatusFromScore(result.result?.plagiarismScore || 0, result.result?.aiScore || 0) === 'Potential Issue'
                                  ? 'bg-red-100 text-red-800' :
                                'bg-purple-100 text-purple-800'
                              }`}>
                                {getStatusFromScore(result.result?.plagiarismScore || 0, result.result?.aiScore || 0)}
                              </span>
                            </div>
                            <div className="col-span-1">
                              <motion.button
                                className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                  setSelectedResult(result);
                                  setShowDetailModal(true);
                                }}
                              >
                                View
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
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 font-semibold shadow-lg flex items-center"
                    onClick={resetScan}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Upload size={16} className="mr-2" />
                    New Scan
                  </motion.button>
                  <div className="flex space-x-4">
                    <motion.button
                      className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium flex items-center transition-all duration-300"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={exportAllReports}
                    >
                      <FileText size={16} className="mr-2" />
                      Export Reports
                    </motion.button>
                    <motion.button
                      className="px-6 py-3 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-xl hover:from-red-700 hover:to-pink-700 font-semibold shadow-lg flex items-center"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowAnalyticsModal(true)}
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

      {/* Detailed Report Modal */}
      <AnimatePresence>
        {showDetailModal && selectedResult && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowDetailModal(false)}
          >
            <motion.div
              className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 p-6 text-white sticky top-0 z-10">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold mb-2">Detailed Analysis Report</h3>
                    <p className="text-white/90">{selectedResult.fileName}</p>
                  </div>
                  <motion.button
                    onClick={() => setShowDetailModal(false)}
                    className="bg-white/20 hover:bg-white/30 rounded-full p-2"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X size={24} />
                  </motion.button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                {/* Score Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <motion.div
                    className="bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl p-6 border-2 border-red-200"
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-gray-800">Plagiarism Detection</h4>
                      <AlertTriangle size={20} className="text-red-500" />
                    </div>
                    <div className="text-4xl font-bold text-red-600 mb-2">
                      {selectedResult.result?.plagiarismScore || 0}%
                    </div>
                    <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden mb-3">
                      <div
                        className="h-full bg-gradient-to-r from-red-500 to-rose-500 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(selectedResult.result?.plagiarismScore || 0, 100)}%` }}
                      />
                    </div>
                    <p className="text-sm text-gray-600">
                      {selectedResult.sources?.length || 0} matching sources found
                    </p>
                  </motion.div>

                  <motion.div
                    className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-200"
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-gray-800">AI Content Detection</h4>
                      <Zap size={20} className="text-purple-500" />
                    </div>
                    <div className="text-4xl font-bold text-purple-600 mb-2">
                      {selectedResult.result?.aiScore || 0}%
                    </div>
                    <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden mb-3">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(selectedResult.result?.aiScore || 0, 100)}%` }}
                      />
                    </div>
                    <p className="text-sm text-gray-600">
                      Confidence: {selectedResult.result?.aiConfidence || 0}%
                    </p>
                  </motion.div>
                </div>

                {/* AI Indicators */}
                {selectedResult.result?.aiIndicators && (
                  <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-6 border border-purple-200">
                    <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
                      <Eye size={18} className="mr-2 text-purple-600" />
                      AI Content Indicators
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {Object.entries(selectedResult.result.aiIndicators).map(([key, value]) => (
                        <div
                          key={key}
                          className={`flex items-center p-3 rounded-xl ${
                            value ? 'bg-purple-100 border border-purple-300' : 'bg-gray-50 border border-gray-200'
                          }`}
                        >
                          {value ? (
                            <CheckCircle size={16} className="text-purple-600 mr-2" />
                          ) : (
                            <XCircle size={16} className="text-gray-400 mr-2" />
                          )}
                          <span className={`text-sm font-medium ${value ? 'text-purple-900' : 'text-gray-600'}`}>
                            {key.replace(/([A-Z])/g, ' $1').trim().replace(/^./, str => str.toUpperCase())}
                          </span>
                        </div>
                      ))}
                    </div>
                    {selectedResult.result?.aiDetails && (
                      <div className="mt-4 p-4 bg-white rounded-xl border border-purple-200">
                        <p className="text-sm text-gray-700">
                          <strong>Analysis:</strong> {selectedResult.result.aiDetails}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Suspicious Segments */}
                {selectedResult.sources && selectedResult.sources.length > 0 && (
                  <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-2xl p-6 border border-red-200">
                    <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
                      <Search size={18} className="mr-2 text-red-600" />
                      Suspicious Content Segments
                    </h4>
                    <div className="space-y-3">
                      {selectedResult.sources.map((source: any, index: number) => (
                        <motion.div
                          key={index}
                          className="bg-white p-4 rounded-xl border border-red-200"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-gray-900">{source.url}</span>
                            <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                              Suspicious
                            </span>
                          </div>
                          {source.text && (
                            <p className="text-sm text-gray-700 bg-red-50 p-3 rounded-lg mb-2 italic">
                              "{source.text.substring(0, 150)}{source.text.length > 150 ? '...' : ''}"
                            </p>
                          )}
                          {source.reason && (
                            <p className="text-xs text-gray-600">
                              <strong>Reason:</strong> {source.reason}
                            </p>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Document Information */}
                <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-2xl p-6 border border-gray-200">
                  <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
                    <FileText size={18} className="mr-2 text-gray-600" />
                    Document Information
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">File Name</p>
                      <p className="font-medium text-gray-900">{selectedResult.fileName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">File Size</p>
                      <p className="font-medium text-gray-900">
                        {(selectedResult.fileSize / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <p className="font-medium text-gray-900">
                        {getStatusFromScore(
                          selectedResult.result?.plagiarismScore || 0,
                          selectedResult.result?.aiScore || 0
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Analysis Date</p>
                      <p className="font-medium text-gray-900">
                        {selectedResult.processedAt
                          ? new Date(selectedResult.processedAt).toLocaleDateString()
                          : new Date().toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-4 pt-4 border-t">
                  <motion.button
                    className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium"
                    onClick={() => setShowDetailModal(false)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Close
                  </motion.button>
                  <motion.button
                    className="px-6 py-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl hover:from-amber-700 hover:to-orange-700 font-semibold shadow-lg flex items-center"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => exportSingleReport(selectedResult)}
                  >
                    <FileText size={16} className="mr-2" />
                    Export Report
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Analytics Modal */}
      <AnimatePresence>
        {showAnalyticsModal && scanResults.length > 0 && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAnalyticsModal(false)}
          >
            <motion.div
              className="bg-white rounded-3xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-red-500 via-pink-500 to-purple-500 p-6 text-white sticky top-0 z-10">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold mb-2">Detailed Analytics Dashboard</h3>
                    <p className="text-white/90">Comprehensive analysis of all scanned documents</p>
                  </div>
                  <motion.button
                    onClick={() => setShowAnalyticsModal(false)}
                    className="bg-white/20 hover:bg-white/30 rounded-full p-2"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X size={24} />
                  </motion.button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-8 space-y-8">
                {/* Overall Statistics */}
                <div>
                  <h4 className="text-xl font-bold mb-4 text-gray-800">Overall Statistics</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <motion.div
                      className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-2xl border-2 border-blue-200"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-4xl font-bold text-blue-600">{scanResults.length}</div>
                        <FileText className="text-blue-400" size={32} />
                      </div>
                      <div className="text-gray-700 font-medium">Total Documents Scanned</div>
                      <div className="text-sm text-gray-600 mt-2">
                        {(scanResults.reduce((sum, r) => sum + r.fileSize, 0) / 1024 / 1024).toFixed(2)} MB total
                      </div>
                    </motion.div>

                    <motion.div
                      className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl border-2 border-green-200"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-4xl font-bold text-green-600">
                          {scanResults.filter(r => getStatusFromScore(r.result?.plagiarismScore || 0, r.result?.aiScore || 0) === 'Original Content').length}
                        </div>
                        <CheckCircle className="text-green-400" size={32} />
                      </div>
                      <div className="text-gray-700 font-medium">Original Content</div>
                      <div className="text-sm text-gray-600 mt-2">
                        {Math.round((scanResults.filter(r => getStatusFromScore(r.result?.plagiarismScore || 0, r.result?.aiScore || 0) === 'Original Content').length / scanResults.length) * 100)}% of submissions
                      </div>
                    </motion.div>

                    <motion.div
                      className="bg-gradient-to-br from-red-50 to-pink-50 p-6 rounded-2xl border-2 border-red-200"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-4xl font-bold text-red-600">
                          {scanResults.filter(r => {
                            const status = getStatusFromScore(r.result?.plagiarismScore || 0, r.result?.aiScore || 0);
                            return status === 'Potential Issue' || status === 'High Risk';
                          }).length}
                        </div>
                        <AlertTriangle className="text-red-400" size={32} />
                      </div>
                      <div className="text-gray-700 font-medium">Flagged Documents</div>
                      <div className="text-sm text-gray-600 mt-2">Require attention</div>
                    </motion.div>
                  </div>
                </div>

                {/* Score Distribution */}
                <div>
                  <h4 className="text-xl font-bold mb-4 text-gray-800">Score Distribution</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Plagiarism Score Breakdown */}
                    <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                      <h5 className="font-semibold text-gray-800 mb-4 flex items-center">
                        <Shield className="mr-2 text-red-500" size={20} />
                        Plagiarism Score Breakdown
                      </h5>
                      <div className="space-y-3">
                        {['0-10%', '10-20%', '20-50%', '50%+'].map((range, idx) => {
                          const [min, max] = range.replace('%', '').replace('+', '-100').split('-').map(Number);
                          const count = scanResults.filter(r => {
                            const score = r.result?.plagiarismScore || 0;
                            return score >= min && score < max;
                          }).length;
                          const percentage = (count / scanResults.length) * 100;
                          return (
                            <div key={range}>
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium text-gray-700">{range}</span>
                                <span className="text-sm font-bold text-gray-900">{count} docs</span>
                              </div>
                              <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                                <motion.div
                                  className={`h-full ${
                                    idx === 0 ? 'bg-green-500' :
                                    idx === 1 ? 'bg-amber-500' :
                                    idx === 2 ? 'bg-orange-500' :
                                    'bg-red-500'
                                  }`}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${percentage}%` }}
                                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* AI Content Score Breakdown */}
                    <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                      <h5 className="font-semibold text-gray-800 mb-4 flex items-center">
                        <Sparkles className="mr-2 text-purple-500" size={20} />
                        AI Content Score Breakdown
                      </h5>
                      <div className="space-y-3">
                        {['0-20%', '20-60%', '60-80%', '80%+'].map((range, idx) => {
                          const [min, max] = range.replace('%', '').replace('+', '-100').split('-').map(Number);
                          const count = scanResults.filter(r => {
                            const score = r.result?.aiScore || 0;
                            return score >= min && score < max;
                          }).length;
                          const percentage = (count / scanResults.length) * 100;
                          return (
                            <div key={range}>
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium text-gray-700">{range}</span>
                                <span className="text-sm font-bold text-gray-900">{count} docs</span>
                              </div>
                              <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                                <motion.div
                                  className={`h-full ${
                                    idx === 0 ? 'bg-green-500' :
                                    idx === 1 ? 'bg-amber-500' :
                                    idx === 2 ? 'bg-orange-500' :
                                    'bg-purple-500'
                                  }`}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${percentage}%` }}
                                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detailed Document List */}
                <div>
                  <h4 className="text-xl font-bold mb-4 text-gray-800">Document Details</h4>
                  <div className="bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Document</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Plagiarism</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">AI Content</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Sources</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Status</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {scanResults.map((result, index) => (
                            <tr key={index} className="hover:bg-white transition-colors">
                              <td className="px-4 py-3 text-sm font-medium text-gray-900">{result.fileName}</td>
                              <td className="px-4 py-3 text-center">
                                <span className={`font-bold ${
                                  (result.result?.plagiarismScore || 0) < 10 ? 'text-green-600' :
                                  (result.result?.plagiarismScore || 0) < 20 ? 'text-amber-600' :
                                  'text-red-600'
                                }`}>
                                  {result.result?.plagiarismScore || 0}%
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className={`font-bold ${
                                  (result.result?.aiScore || 0) < 20 ? 'text-green-600' :
                                  (result.result?.aiScore || 0) < 60 ? 'text-amber-600' :
                                  'text-purple-600'
                                }`}>
                                  {result.result?.aiScore || 0}%
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center text-sm text-gray-600">
                                {result.sources?.length || 0}
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                  getStatusFromScore(result.result?.plagiarismScore || 0, result.result?.aiScore || 0) === 'Original Content'
                                    ? 'bg-green-100 text-green-800' :
                                  getStatusFromScore(result.result?.plagiarismScore || 0, result.result?.aiScore || 0) === 'Mixed Content'
                                    ? 'bg-amber-100 text-amber-800' :
                                  getStatusFromScore(result.result?.plagiarismScore || 0, result.result?.aiScore || 0) === 'Potential Issue'
                                    ? 'bg-red-100 text-red-800' :
                                  'bg-purple-100 text-purple-800'
                                }`}>
                                  {getStatusFromScore(result.result?.plagiarismScore || 0, result.result?.aiScore || 0)}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <motion.button
                                  className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => {
                                    setSelectedResult(result);
                                    setShowAnalyticsModal(false);
                                    setShowDetailModal(true);
                                  }}
                                >
                                  <Eye size={16} className="inline" />
                                </motion.button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Key Insights */}
                <div>
                  <h4 className="text-xl font-bold mb-4 text-gray-800">Key Insights</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                      <div className="flex items-start">
                        <div className="bg-blue-100 rounded-full p-2 mr-3">
                          <BarChart2 className="text-blue-600" size={20} />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800 mb-1">Average Plagiarism Score</div>
                          <div className="text-2xl font-bold text-blue-600">
                            {Math.round(scanResults.reduce((sum, r) => sum + (r.result?.plagiarismScore || 0), 0) / scanResults.length)}%
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-purple-50 p-4 rounded-xl border border-purple-200">
                      <div className="flex items-start">
                        <div className="bg-purple-100 rounded-full p-2 mr-3">
                          <Sparkles className="text-purple-600" size={20} />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800 mb-1">Average AI Content Score</div>
                          <div className="text-2xl font-bold text-purple-600">
                            {Math.round(scanResults.reduce((sum, r) => sum + (r.result?.aiScore || 0), 0) / scanResults.length)}%
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
                      <div className="flex items-start">
                        <div className="bg-amber-100 rounded-full p-2 mr-3">
                          <Search className="text-amber-600" size={20} />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800 mb-1">Total Sources Found</div>
                          <div className="text-2xl font-bold text-amber-600">
                            {scanResults.reduce((sum, r) => sum + (r.sources?.length || 0), 0)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-green-50 p-4 rounded-xl border border-green-200">
                      <div className="flex items-start">
                        <div className="bg-green-100 rounded-full p-2 mr-3">
                          <CheckCircle className="text-green-600" size={20} />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800 mb-1">Clean Submissions</div>
                          <div className="text-2xl font-bold text-green-600">
                            {scanResults.filter(r => {
                              const plagiarism = r.result?.plagiarismScore || 0;
                              const ai = r.result?.aiScore || 0;
                              return plagiarism < 10 && ai < 20;
                            }).length} / {scanResults.length}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-4 pt-6 border-t">
                  <motion.button
                    className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium"
                    onClick={() => setShowAnalyticsModal(false)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Close
                  </motion.button>
                  <motion.button
                    className="px-6 py-3 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-xl hover:from-red-700 hover:to-pink-700 font-semibold shadow-lg flex items-center"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      exportAllReports();
                      setShowAnalyticsModal(false);
                    }}
                  >
                    <FileText size={16} className="mr-2" />
                    Export All Reports
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
