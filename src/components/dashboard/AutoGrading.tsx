import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Download, Sparkles, GraduationCap, CheckCircle2, RefreshCw, Info, Target, Eye, AlertCircle } from 'lucide-react';

interface GradingResults {
  overallScore: number;
  totalPoints: number;
  letterGrade: string;
  percentage: number;
  criterionScores: {
    contentAccuracy: number;
    completeness: number;
    clarity: number;
    grammar: number;
  };
  questionBreakdown: Array<{
    number: number;
    title: string;
    score: number;
    maxScore: number;
    feedback: string;
  }>;
  overallFeedback: string;
  strengths: string[];
  improvements: string[];
}

const AutoGrading: React.FC = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [isGrading, setIsGrading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<{answer: string | null, rubric: string | null}>({answer: null, rubric: null});
  
  // Form states
  const [assignmentName, setAssignmentName] = useState('');
  const [totalPoints, setTotalPoints] = useState(100);
  const [studentAnswers, setStudentAnswers] = useState('');
  const [answerKey, setAnswerKey] = useState('');
  const [criteria, setCriteria] = useState({
    contentAccuracy: 40,
    completeness: 30,
    clarity: 20,
    grammar: 10
  });
  const [options, setOptions] = useState({
    feedback: true,
    suggestions: true,
    plagiarism: false,
    scoring: true
  });
  
  // Results state
  const [gradingResults, setGradingResults] = useState<GradingResults | null>(null);
  const [exportFormats, setExportFormats] = useState({
    pdf: true,
    excel: false,
    csv: false
  });
  const resultsRef = React.useRef<HTMLDivElement>(null);
  const errorRef = React.useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingRubric, setIsDraggingRubric] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const rubricInputRef = React.useRef<HTMLInputElement>(null);

  // Scroll to error when it appears
  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [error]);

  const extractTextFromFile = async (file: File): Promise<string> => {
    // For .txt files, read directly in browser
    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target?.result as string;
          resolve(text);
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsText(file);
      });
    }
    
    // For .docx files, send to backend for extraction
    if (file.name.endsWith('.docx')) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch('http://localhost:5000/api/files/extract-text', {
          method: 'POST',
          body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
          return data.text;
        } else {
          throw new Error(data.error || 'Failed to extract text from Word document');
        }
      } catch (error) {
        throw new Error(`Error processing Word document: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
    
    throw new Error('Unsupported file type. Please use .txt, .doc, or .docx files');
  };

  const handleFileUpload = async (file: File, type: 'answer' | 'rubric') => {
    try {
      const text = await extractTextFromFile(file);
      
      if (type === 'answer') {
        setStudentAnswers(text);
        setUploadedFiles({...uploadedFiles, answer: file.name});
      } else {
        setAnswerKey(text);
        setUploadedFiles({...uploadedFiles, rubric: file.name});
      }
    } catch (err) {
      setError(`Failed to read file: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, type: 'answer' | 'rubric') => {
    e.preventDefault();
    e.stopPropagation();
    
    if (type === 'answer') {
      setIsDragging(false);
    } else {
      setIsDraggingRubric(false);
    }
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      
      // Validate file type - support .txt and .docx only
      const allowedTypes = ['text/plain', 
                           'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      const allowedExtensions = ['.txt', '.docx'];
      
      const isValidType = allowedTypes.includes(file.type) || 
                          allowedExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
      
      // Special check for .doc files with helpful message
      if (file.name.toLowerCase().endsWith('.doc')) {
        setError('Old .doc format not supported.\n\nPlease:\n1. Open in Word\n2. Save As → .docx format\n3. Upload the .docx file');
        return;
      }
      
      if (!isValidType) {
        setError('Only .txt and .docx files are supported');
        return;
      }
      
      // Validate file size (50MB max)
      if (file.size > 50 * 1024 * 1024) {
        setError('File size exceeds 50MB limit');
        return;
      }
      
      handleFileUpload(file, type);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, type: 'answer' | 'rubric') => {
    e.preventDefault();
    e.stopPropagation();
    if (type === 'answer') {
      setIsDragging(true);
    } else {
      setIsDraggingRubric(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>, type: 'answer' | 'rubric') => {
    e.preventDefault();
    e.stopPropagation();
    if (type === 'answer') {
      setIsDragging(false);
    } else {
      setIsDraggingRubric(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'answer' | 'rubric') => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0], type);
    }
  };

  const handleNextToRubric = () => {
    if (!studentAnswers.trim()) {
      setError('Please provide student answers before proceeding to set rubric');
      return;
    }

    setError(null);
    setActiveTab('rubric');
  };

  const handleGrade = async () => {
    // Validation
    if (!studentAnswers.trim()) {
      setError('Please provide student answers');
      return;
    }
    if (!answerKey.trim()) {
      setError('Please provide an answer key or rubric');
      return;
    }

    setError(null);
    setIsGrading(true);
    setProgress(0);
    setActiveTab('results');
    
    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 300);

    try {
      const response = await fetch('http://localhost:5000/api/grading/grade', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assignmentName,
          totalPoints,
          studentAnswers,
          answerKey,
          criteria,
          options
        })
      });

      // Check if response is OK
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server error:', errorText);
        throw new Error(`Server error (${response.status}): ${response.statusText}`);
      }

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Non-JSON response:', text);
        throw new Error('Server returned non-JSON response. Please check if backend is running correctly.');
      }

      const data = await response.json();
      
      clearInterval(progressInterval);
      setProgress(100);

      if (data.success) {
        setGradingResults(data.results);
        setTimeout(() => {
          setIsGrading(false);
          setIsComplete(true);
        }, 500);
      } else {
        throw new Error(data.error || 'Failed to grade assignment');
      }
    } catch (err) {
      clearInterval(progressInterval);
      setIsGrading(false);
      console.error('Grading error:', err);
      setError(err instanceof Error ? err.message : 'Failed to grade assignment');
      setActiveTab('rubric');
    }
  };

  const resetGrading = () => {
    setIsComplete(false);
    setProgress(0);
    setGradingResults(null);
    setError(null);
    setUploadedFiles({answer: null, rubric: null});
    setActiveTab('upload');
  };

  const exportResults = () => {
    if (!gradingResults) return;

    const exportData = {
      assignment: assignmentName || 'Untitled Assignment',
      date: new Date().toLocaleDateString(),
      score: gradingResults.overallScore,
      total: gradingResults.totalPoints,
      grade: gradingResults.letterGrade,
      percentage: gradingResults.percentage,
      criteria: gradingResults.criterionScores,
      questions: gradingResults.questionBreakdown,
      feedback: gradingResults.overallFeedback,
      strengths: gradingResults.strengths,
      improvements: gradingResults.improvements
    };

    // Export TXT (always)
    if (exportFormats.pdf || (!exportFormats.excel && !exportFormats.csv)) {
      const exportText = `
GRADING REPORT
==============
Assignment: ${exportData.assignment}
Date: ${exportData.date}

OVERALL RESULTS
---------------
Score: ${exportData.score}/${exportData.total}
Letter Grade: ${exportData.grade}
Percentage: ${exportData.percentage}%

CRITERION BREAKDOWN
-------------------
Content Accuracy: ${exportData.criteria.contentAccuracy}/${criteria.contentAccuracy}
Completeness: ${exportData.criteria.completeness}/${criteria.completeness}
Clarity & Structure: ${exportData.criteria.clarity}/${criteria.clarity}
Grammar & Spelling: ${exportData.criteria.grammar}/${criteria.grammar}

${exportData.questions.length > 0 ? `
QUESTION-BY-QUESTION FEEDBACK
-----------------------------
${exportData.questions.map(q => `
Question ${q.number}: ${q.title}
Score: ${q.score}/${q.maxScore}
Feedback: ${q.feedback}
`).join('\n')}
` : ''}

OVERALL FEEDBACK
----------------
${exportData.feedback}

STRENGTHS
---------
${exportData.strengths.map(s => `• ${s}`).join('\n')}

AREAS FOR IMPROVEMENT
---------------------
${exportData.improvements.map(i => `• ${i}`).join('\n')}
      `.trim();

      const blob = new Blob([exportText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `grading-report-${assignmentName.replace(/\s+/g, '-') || 'assignment'}-${Date.now()}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    // Export CSV
    if (exportFormats.csv) {
      const csvContent = [
        ['Assignment', 'Score', 'Total', 'Grade', 'Percentage', 'Content Accuracy', 'Completeness', 'Clarity', 'Grammar'],
        [exportData.assignment, exportData.score, exportData.total, exportData.grade, `${exportData.percentage}%`, 
         exportData.criteria.contentAccuracy, exportData.criteria.completeness, exportData.criteria.clarity, exportData.criteria.grammar]
      ].map(row => row.join(',')).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `grading-report-${assignmentName.replace(/\s+/g, '-') || 'assignment'}-${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    // Export Excel (simulated as TSV)
    if (exportFormats.excel) {
      const tsvContent = [
        ['Assignment', 'Score', 'Total', 'Grade', 'Percentage', 'Content Accuracy', 'Completeness', 'Clarity', 'Grammar'].join('\t'),
        [exportData.assignment, exportData.score, exportData.total, exportData.grade, `${exportData.percentage}%`, 
         exportData.criteria.contentAccuracy, exportData.criteria.completeness, exportData.criteria.clarity, exportData.criteria.grammar].join('\t')
      ].join('\n');

      const blob = new Blob([tsvContent], { type: 'application/vnd.ms-excel' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `grading-report-${assignmentName.replace(/\s+/g, '-') || 'assignment'}-${Date.now()}.xls`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleEmailResults = () => {
    if (!gradingResults) return;
    
    const email = prompt('Enter student email address:');
    if (!email) return;
    
    // Simulate email sending
    alert(`Results will be emailed to: ${email}\n\nScore: ${gradingResults.overallScore}/${gradingResults.totalPoints} (${gradingResults.letterGrade})\n\nNote: Email functionality requires backend integration.`);
  };

  const handleSaveToGradeBook = () => {
    if (!gradingResults) return;
    
    // Simulate saving to gradebook
    alert(`Grading results saved to grade book!\n\nAssignment: ${assignmentName}\nScore: ${gradingResults.overallScore}/${gradingResults.totalPoints}\nGrade: ${gradingResults.letterGrade}\n\nNote: Grade book integration requires backend database.`);
  };

  const handleReEvaluation = () => {
    if (!gradingResults) return;
    
    const reason = prompt('Enter reason for re-evaluation request:');
    if (!reason) return;
    
    // Simulate re-evaluation request
    alert(`Re-evaluation request submitted!\n\nAssignment: ${assignmentName}\nReason: ${reason}\n\nNote: Re-evaluation workflow requires instructor approval system.`);
  };

  const scrollToTop = () => {
    if (resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50">
      {/* Floating Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-violet-200 to-purple-200 rounded-full blur-3xl opacity-30"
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
          className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-purple-200 to-fuchsia-200 rounded-full blur-3xl opacity-30"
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
        <div className="bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 p-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black bg-opacity-10" />
          <div className="relative z-10 flex items-center">
            <motion.div
              className="bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl p-3 mr-4"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <GraduationCap size={32} className="text-white" />
            </motion.div>
            <div>
              <div className="flex items-center mb-2">
                <Target size={16} className="mr-2" />
                <span className="text-sm font-semibold uppercase tracking-wider opacity-90">AI-Powered Evaluation</span>
              </div>
              <h1 className="text-3xl font-bold">Automated Grading</h1>
              <p className="text-white text-opacity-90 mt-1">Intelligent assessment with instant feedback and detailed analysis</p>
            </div>
          </div>
        </div>

        {/* Enhanced Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50 bg-opacity-50">
          <button
            className={`flex items-center px-8 py-4 font-semibold transition-all duration-300 relative ${
              activeTab === 'upload'
                ? 'text-violet-600'
                : 'text-gray-500 hover:text-violet-600'
            }`}
            onClick={() => setActiveTab('upload')}
          >
            <Upload size={20} className="mr-3" />
            Upload Submissions
            {activeTab === 'upload' && (
              <motion.div
                className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-purple-500"
                layoutId="activeTab"
              />
            )}
          </button>
          <button
            className={`flex items-center px-8 py-4 font-semibold transition-all duration-300 relative ${
              activeTab === 'rubric'
                ? 'text-purple-600'
                : 'text-gray-500 hover:text-purple-600'
            }`}
            onClick={() => setActiveTab('rubric')}
          >
            <Target size={20} className="mr-3" />
            Grading Rubric
            {activeTab === 'rubric' && (
              <motion.div
                className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500"
                layoutId="activeTab"
              />
            )}
          </button>
          <button
            className={`flex items-center px-8 py-4 font-semibold transition-all duration-300 relative ${
              activeTab === 'results'
                ? 'text-fuchsia-600'
                : 'text-gray-500 hover:text-fuchsia-600'
            }`}
            onClick={() => setActiveTab('results')}
          >
            <Eye size={20} className="mr-3" />
            View Results
            {activeTab === 'results' && (
              <motion.div
                className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-fuchsia-500 to-pink-500"
                layoutId="activeTab"
              />
            )}
          </button>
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
                  <Upload size={20} className="text-violet-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                    Upload Student Submissions
                  </h3>
                </div>
                <p className="text-gray-600 mb-8 text-lg">
                  Upload student answer sheets or assignments to evaluate and grade automatically.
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
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.docx"
                  onChange={(e) => handleFileInputChange(e, 'answer')}
                  className="hidden"
                />
                <motion.div 
                  className={`border-4 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer ${
                    isDragging 
                      ? 'border-violet-500 bg-violet-100 scale-105' 
                      : 'border-violet-300 bg-gradient-to-br from-violet-50 to-purple-50 hover:from-violet-100 hover:to-purple-100'
                  }`}
                  onDrop={(e) => handleDrop(e, 'answer')}
                  onDragOver={(e) => handleDragOver(e, 'answer')}
                  onDragLeave={(e) => handleDragLeave(e, 'answer')}
                  onClick={() => fileInputRef.current?.click()}
                  whileHover={{ scale: isDragging ? 1.05 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div
                    animate={{ y: isDragging ? 0 : [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Upload size={48} className={`mx-auto mb-4 ${
                      isDragging ? 'text-violet-600' : 'text-violet-500'
                    }`} />
                  </motion.div>
                  <p className="text-gray-700 mb-4 text-lg font-medium">
                    {uploadedFiles.answer ? (
                      <span className="text-green-600">✓ Uploaded: {uploadedFiles.answer}</span>
                    ) : (
                      isDragging ? 'Drop file here...' : 'Drag and drop student submissions here'
                    )}
                  </p>
                  <p className="text-gray-500 text-sm mb-6">
                    Supported formats: .txt, .docx (max 50MB)
                  </p>
                  <motion.button 
                    className="px-8 py-3 bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-xl hover:from-violet-600 hover:to-purple-600 font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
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
                  <h4 className="font-semibold mb-4 text-gray-800">Or paste student answers directly</h4>
                  <motion.textarea
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all duration-300 h-32"
                    placeholder="Paste student responses here..."
                    value={studentAnswers}
                    onChange={(e) => setStudentAnswers(e.target.value)}
                    whileFocus={{ scale: 1.02 }}
                  />
                </div>
                
                <div className="mt-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Grading Settings</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-2">Assignment Name</label>
                      <input 
                        type="text" 
                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all duration-300"
                        placeholder="e.g., Midterm Exam - Chapter 5"
                        value={assignmentName}
                        onChange={(e) => setAssignmentName(e.target.value)}
                      />
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-2">Total Points</label>
                      <input 
                        type="number" 
                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all duration-300"
                        placeholder="100"
                        value={totalPoints}
                        onChange={(e) => setTotalPoints(parseInt(e.target.value) || 100)}
                      />
                    </motion.div>
                  </div>
                </div>
                
                <motion.div 
                  className="mt-8 bg-gradient-to-r from-violet-50 to-purple-50 rounded-2xl p-6 border border-violet-200"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="flex items-start">
                    <Sparkles size={24} className="text-violet-600 mr-4 flex-shrink-0 mt-1" />
                    <div>
                      <h5 className="font-semibold text-violet-800 mb-2">AI Grading Features</h5>
                      <ul className="text-violet-700 space-y-2">
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-violet-500 rounded-full mr-3" />
                          Intelligent answer evaluation and scoring
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-purple-500 rounded-full mr-3" />
                          Detailed feedback generation for each response
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-fuchsia-500 rounded-full mr-3" />
                          Rubric-based assessment with customizable criteria
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-pink-500 rounded-full mr-3" />
                          Automatic plagiarism detection and similarity checking
                        </li>
                      </ul>
                    </div>
                  </div>
                </motion.div>
                
                <div className="mt-8 flex justify-end">
                  <motion.button
                    className="px-8 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 font-semibold shadow-lg flex items-center"
                    onClick={handleNextToRubric}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Next: Set Rubric
                    <Target size={16} className="ml-2" />
                  </motion.button>
                </div>
              </motion.div>
            )}
            
            {activeTab === 'rubric' && (
              <motion.div
                key="rubric"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center mb-6">
                  <Target size={20} className="text-purple-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-fuchsia-600 bg-clip-text text-transparent">
                    Configure Grading Rubric
                  </h3>
                </div>
                <p className="text-gray-600 mb-8 text-lg">
                  Upload an answer key or define grading criteria for automated evaluation.
                </p>
                
                <input
                  ref={rubricInputRef}
                  type="file"
                  accept=".txt,.docx"
                  onChange={(e) => handleFileInputChange(e, 'rubric')}
                  className="hidden"
                />
                <motion.div 
                  className={`border-4 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer mb-8 ${
                    isDraggingRubric 
                      ? 'border-purple-500 bg-purple-100 scale-105' 
                      : 'border-purple-300 bg-gradient-to-br from-purple-50 to-fuchsia-50 hover:from-purple-100 hover:to-fuchsia-100'
                  }`}
                  onDrop={(e) => handleDrop(e, 'rubric')}
                  onDragOver={(e) => handleDragOver(e, 'rubric')}
                  onDragLeave={(e) => handleDragLeave(e, 'rubric')}
                  onClick={() => rubricInputRef.current?.click()}
                  whileHover={{ scale: isDraggingRubric ? 1.05 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div
                    animate={{ y: isDraggingRubric ? 0 : [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Upload size={48} className={`mx-auto mb-4 ${
                      isDraggingRubric ? 'text-purple-600' : 'text-purple-500'
                    }`} />
                  </motion.div>
                  <p className="text-gray-700 mb-4 text-lg font-medium">
                    {uploadedFiles.rubric ? (
                      <span className="text-green-600">✓ Uploaded: {uploadedFiles.rubric}</span>
                    ) : (
                      isDraggingRubric ? 'Drop file here...' : 'Upload Answer Key / Rubric'
                    )}
                  </p>
                  <p className="text-gray-500 text-sm mb-6">
                    Supported formats: .txt, .docx (max 50MB)
                  </p>
                  <motion.button 
                    className="px-8 py-3 bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white rounded-xl hover:from-purple-600 hover:to-fuchsia-600 font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      rubricInputRef.current?.click();
                    }}
                  >
                    Browse Files
                  </motion.button>
                </motion.div>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Or paste answer key directly</h4>
                  <motion.textarea
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 h-48"
                    placeholder="Paste correct answers or grading criteria here..."
                    value={answerKey}
                    onChange={(e) => setAnswerKey(e.target.value)}
                    whileFocus={{ scale: 1.02 }}
                  />
                </div>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Grading Criteria Weights</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <motion.div
                      className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-2">Content Accuracy</label>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={criteria.contentAccuracy}
                        onChange={(e) => setCriteria({...criteria, contentAccuracy: parseInt(e.target.value)})}
                        className="w-full"
                      />
                      <div className="text-right text-sm text-gray-600 mt-1">{criteria.contentAccuracy}%</div>
                    </motion.div>
                    
                    <motion.div
                      className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-2">Completeness</label>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={criteria.completeness}
                        onChange={(e) => setCriteria({...criteria, completeness: parseInt(e.target.value)})}
                        className="w-full"
                      />
                      <div className="text-right text-sm text-gray-600 mt-1">{criteria.completeness}%</div>
                    </motion.div>
                    
                    <motion.div
                      className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-2">Clarity & Structure</label>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={criteria.clarity}
                        onChange={(e) => setCriteria({...criteria, clarity: parseInt(e.target.value)})}
                        className="w-full"
                      />
                      <div className="text-right text-sm text-gray-600 mt-1">{criteria.clarity}%</div>
                    </motion.div>
                    
                    <motion.div
                      className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-2">Grammar & Spelling</label>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={criteria.grammar}
                        onChange={(e) => setCriteria({...criteria, grammar: parseInt(e.target.value)})}
                        className="w-full"
                      />
                      <div className="text-right text-sm text-gray-600 mt-1">{criteria.grammar}%</div>
                    </motion.div>
                  </div>
                </div>
                
                <div className="mb-8">
                  <h4 className="font-semibold mb-4 text-gray-800">Grading Options</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { id: 'feedback', label: 'Generate detailed feedback for each answer', icon: FileText, checked: options.feedback },
                      { id: 'suggestions', label: 'Provide improvement suggestions', icon: Sparkles, checked: options.suggestions },
                      { id: 'plagiarism', label: 'Check for plagiarism and similarity', icon: AlertCircle, checked: options.plagiarism },
                      { id: 'scoring', label: 'Show point breakdown per question', icon: Target, checked: options.scoring }
                    ].map((feature, index) => (
                      <motion.div
                        key={feature.id}
                        className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-purple-300 transition-all duration-300"
                        whileHover={{ scale: 1.02 }}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <input 
                          type="checkbox" 
                          id={feature.id} 
                          checked={feature.checked}
                          onChange={(e) => setOptions({...options, [feature.id]: e.target.checked})}
                          className="mr-3 w-5 h-5 text-purple-500" 
                        />
                        <feature.icon size={16} className="text-purple-500 mr-2" />
                        <label htmlFor={feature.id} className="font-medium text-gray-700">{feature.label}</label>
                      </motion.div>
                    ))}
                  </div>
                </div>
                
                {error && (
                  <motion.div 
                    className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <AlertCircle size={20} className="text-red-500 mr-3 flex-shrink-0" />
                    <p className="text-red-700">{error}</p>
                  </motion.div>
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
                    className="px-8 py-3 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white rounded-xl hover:from-purple-700 hover:to-fuchsia-700 font-semibold shadow-lg flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={handleGrade}
                    disabled={!studentAnswers.trim() || !answerKey.trim()}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Start Grading
                    <GraduationCap size={16} className="ml-2" />
                  </motion.button>
                </div>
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
                  <Eye size={20} className="text-fuchsia-500 mr-2" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-fuchsia-600 to-pink-600 bg-clip-text text-transparent">
                    Grading Results
                  </h3>
                </div>
                
                {!isGrading && !isComplete ? (
                  <>
                    <p className="text-gray-600 mb-8 text-lg">
                      Upload files and configure settings in the previous tabs to start grading.
                    </p>
                    
                    <div className="mb-8">
                      <h4 className="font-semibold mb-4 text-gray-800">Ready to Grade</h4>
                      <motion.div 
                        className="bg-gradient-to-r from-gray-50 to-fuchsia-50 p-6 rounded-2xl border border-gray-200"
                        whileHover={{ scale: 1.01 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h5 className="font-medium text-gray-700 mb-2">Student Submission</h5>
                            <p className="text-gray-600">{studentAnswers ? `${studentAnswers.substring(0, 50)}...` : 'Not provided yet'}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-700 mb-2">Answer Key/Rubric</h5>
                            <p className="text-gray-600">{answerKey ? `${answerKey.substring(0, 50)}...` : 'Not provided yet'}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-700 mb-2">Grading Criteria</h5>
                            <p className="text-gray-600">Accuracy ({criteria.contentAccuracy}%), Completeness ({criteria.completeness}%), Clarity ({criteria.clarity}%)</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-700 mb-2">Total Points</h5>
                            <p className="text-gray-600">{totalPoints} points</p>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                    
                    <motion.div 
                      className="mb-8 bg-gradient-to-r from-fuchsia-50 to-pink-50 rounded-2xl p-6 border border-fuchsia-200"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <div className="flex items-start">
                        <Info size={24} className="text-fuchsia-600 mr-4 flex-shrink-0 mt-1" />
                        <div>
                          <h5 className="font-semibold text-fuchsia-800 mb-2">How It Works</h5>
                          <ul className="text-fuchsia-700 space-y-2">
                            <li className="flex items-center">
                              <div className="w-2 h-2 bg-fuchsia-500 rounded-full mr-3" />
                              Upload student answers and the answer key/rubric
                            </li>
                            <li className="flex items-center">
                              <div className="w-2 h-2 bg-pink-500 rounded-full mr-3" />
                              Configure grading criteria and weights
                            </li>
                            <li className="flex items-center">
                              <div className="w-2 h-2 bg-fuchsia-600 rounded-full mr-3" />
                              AI evaluates responses and generates scores
                            </li>
                            <li className="flex items-center">
                              <div className="w-2 h-2 bg-pink-600 rounded-full mr-3" />
                              Review detailed feedback and export results
                            </li>
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                    
                    <div className="flex justify-center">
                      <motion.button 
                        className="px-8 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 font-semibold shadow-lg flex items-center"
                        onClick={() => setActiveTab('upload')}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Get Started
                        <Sparkles size={16} className="ml-2" />
                      </motion.button>
                    </div>
                  </>
                ) : isGrading ? (
                  <motion.div 
                    className="text-center py-16"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <motion.div 
                      className="mx-auto w-24 h-24 rounded-full border-4 border-fuchsia-100 border-t-fuchsia-600 mb-8"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <h4 className="text-2xl font-bold text-gray-900 mb-4">Evaluating Submissions</h4>
                    <p className="text-gray-600 mb-8 text-lg">AI is analyzing responses and generating grades...</p>
                    
                    <div className="max-w-md mx-auto">
                      <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-gradient-to-r from-fuchsia-500 to-pink-500 rounded-full"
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
                          <GraduationCap size={20} className="text-gray-400" />
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    ref={resultsRef}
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
                    <h4 className="text-2xl font-bold text-gray-900 mb-4">Grading Complete!</h4>
                    <p className="text-gray-600 mb-8 text-lg">AI evaluation finished. Review detailed feedback and scores below.</p>
                    
                    <div className="mb-8">
                      <h5 className="font-semibold mb-4 text-gray-800">Grading Summary</h5>
                      <motion.div 
                        className="bg-gradient-to-r from-violet-50 to-purple-50 p-6 rounded-2xl border border-violet-200 max-w-md mx-auto"
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        {gradingResults ? (
                          <div className="grid grid-cols-2 gap-4 text-center">
                            <div>
                              <div className="text-2xl font-bold text-violet-600">{gradingResults.overallScore}/{gradingResults.totalPoints}</div>
                              <div className="text-sm text-violet-700">Total Score</div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-purple-600">{gradingResults.letterGrade}</div>
                              <div className="text-sm text-purple-700">Letter Grade</div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-fuchsia-600">{gradingResults.questionBreakdown.length || studentAnswers.split(/Question \d+:/i).length - 1 || 3}</div>
                              <div className="text-sm text-fuchsia-700">Questions</div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-pink-600">{gradingResults.percentage}%</div>
                              <div className="text-sm text-pink-700">Percentage</div>
                            </div>
                          </div>
                        ) : (
                          <p className="text-center text-gray-500">No results yet</p>
                        )}
                      </motion.div>
                    </div>
                    
                    {gradingResults && (
                      <div className="mb-8">
                        <h5 className="font-semibold mb-4 text-gray-800">Criterion Breakdown</h5>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="bg-white p-4 rounded-xl border border-violet-200">
                            <div className="text-lg font-bold text-violet-600">{gradingResults.criterionScores.contentAccuracy}/{criteria.contentAccuracy}</div>
                            <div className="text-sm text-gray-600">Content Accuracy</div>
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-purple-200">
                            <div className="text-lg font-bold text-purple-600">{gradingResults.criterionScores.completeness}/{criteria.completeness}</div>
                            <div className="text-sm text-gray-600">Completeness</div>
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-fuchsia-200">
                            <div className="text-lg font-bold text-fuchsia-600">{gradingResults.criterionScores.clarity}/{criteria.clarity}</div>
                            <div className="text-sm text-gray-600">Clarity</div>
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-pink-200">
                            <div className="text-lg font-bold text-pink-600">{gradingResults.criterionScores.grammar}/{criteria.grammar}</div>
                            <div className="text-sm text-gray-600">Grammar</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {gradingResults && gradingResults.overallFeedback && (
                      <div className="mb-8">
                        <h5 className="font-semibold mb-4 text-gray-800">Overall Feedback</h5>
                        <div className="bg-white p-6 rounded-xl border border-gray-200">
                          <p className="text-gray-700 whitespace-pre-wrap">{gradingResults.overallFeedback}</p>
                        </div>
                      </div>
                    )}

                    {gradingResults && gradingResults.strengths.length > 0 && (
                      <div className="mb-8">
                        <h5 className="font-semibold mb-4 text-gray-800 flex items-center">
                          <CheckCircle2 size={20} className="text-green-500 mr-2" />
                          Strengths
                        </h5>
                        <div className="bg-green-50 p-6 rounded-xl border border-green-200">
                          <ul className="space-y-2">
                            {gradingResults.strengths.map((strength, idx) => (
                              <li key={idx} className="flex items-start text-green-800">
                                <div className="w-2 h-2 bg-green-500 rounded-full mr-3 mt-2 flex-shrink-0" />
                                <span>{strength}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {gradingResults && gradingResults.improvements.length > 0 && (
                      <div className="mb-8">
                        <h5 className="font-semibold mb-4 text-gray-800 flex items-center">
                          <Target size={20} className="text-orange-500 mr-2" />
                          Areas for Improvement
                        </h5>
                        <div className="bg-orange-50 p-6 rounded-xl border border-orange-200">
                          <ul className="space-y-2">
                            {gradingResults.improvements.map((improvement, idx) => (
                              <li key={idx} className="flex items-start text-orange-800">
                                <div className="w-2 h-2 bg-orange-500 rounded-full mr-3 mt-2 flex-shrink-0" />
                                <span>{improvement}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                      <motion.button 
                        className="px-8 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 font-semibold shadow-lg flex items-center"
                        onClick={scrollToTop}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Eye size={16} className="mr-2" />
                        Scroll to Top
                      </motion.button>
                      <motion.button 
                        className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 font-semibold shadow-lg flex items-center"
                        onClick={exportResults}
                        disabled={!gradingResults}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Download size={16} className="mr-2" />
                        Export Results
                      </motion.button>
                    </div>
                    
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                      <motion.div
                        className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm"
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <div className="flex items-center mb-3">
                          <FileText size={18} className="text-violet-600 mr-2" />
                          <h6 className="font-medium">Export Format</h6>
                        </div>
                        <div className="space-y-2 text-sm text-gray-600">
                          <div className="flex items-center">
                            <input 
                              type="checkbox" 
                              checked={exportFormats.pdf} 
                              onChange={(e) => setExportFormats({...exportFormats, pdf: e.target.checked})}
                              className="mr-2 cursor-pointer" 
                            />
                            <span>PDF Report</span>
                          </div>
                          <div className="flex items-center">
                            <input 
                              type="checkbox" 
                              checked={exportFormats.excel}
                              onChange={(e) => setExportFormats({...exportFormats, excel: e.target.checked})}
                              className="mr-2 cursor-pointer" 
                            />
                            <span>Excel Spreadsheet (.xlsx)</span>
                          </div>
                          <div className="flex items-center">
                            <input 
                              type="checkbox" 
                              checked={exportFormats.csv}
                              onChange={(e) => setExportFormats({...exportFormats, csv: e.target.checked})}
                              className="mr-2 cursor-pointer" 
                            />
                            <span>CSV File</span>
                          </div>
                        </div>
                      </motion.div>
                      
                      <motion.div
                        className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm"
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <div className="flex items-center mb-3">
                          <Target size={18} className="text-violet-600 mr-2" />
                          <h6 className="font-medium">Additional Actions</h6>
                        </div>
                        <div className="space-y-2">
                          <motion.button 
                            className="w-full text-left text-sm text-gray-600 hover:text-violet-600 transition-colors cursor-pointer"
                            onClick={handleEmailResults}
                            whileHover={{ x: 5 }}
                          >
                            📧 Email results to student
                          </motion.button>
                          <motion.button 
                            className="w-full text-left text-sm text-gray-600 hover:text-violet-600 transition-colors cursor-pointer"
                            onClick={handleSaveToGradeBook}
                            whileHover={{ x: 5 }}
                          >
                            💾 Save to grade book
                          </motion.button>
                          <motion.button 
                            className="w-full text-left text-sm text-gray-600 hover:text-violet-600 transition-colors cursor-pointer"
                            onClick={handleReEvaluation}
                            whileHover={{ x: 5 }}
                          >
                            🔄 Request re-evaluation
                          </motion.button>
                        </div>
                      </motion.div>
                    </div>
                    
                    <div className="mt-8">
                      <motion.button 
                        className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-all duration-300 flex items-center mx-auto"
                        onClick={resetGrading}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <RefreshCw size={16} className="mr-2" />
                        Grade Another Assignment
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

export default AutoGrading;
