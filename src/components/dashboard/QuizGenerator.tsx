import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileQuestion, PenLine, ChevronsUpDown, Plus, List, Settings, Sparkles, Target, Clock, Users, CheckCircle, XCircle, FileText } from 'lucide-react';
import PptxGenJS from 'pptxgenjs';
import { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Packer } from 'docx';
import { saveAs } from 'file-saver';

interface QuizQuestion {
  question: string;
  options?: Array<{ label: string; text: string }>;
  correctAnswer: string;
  explanation?: string;
  type: string;
}

interface GeneratedQuiz {
  subject: string;
  gradeLevel: string;
  questionType: string;
  difficultyLevel: string;
  numberOfQuestions: number;
  questions: QuizQuestion[];
  generatedAt: string;
}

const QuizGenerator: React.FC = () => {
  const [subject, setSubject] = useState('');
  const [gradeLevel, setGradeLevel] = useState('high');
  const [questionType, setQuestionType] = useState('multiple-choice');
  const [difficultyLevel, setDifficultyLevel] = useState('medium');
  const [numberOfQuestions, setNumberOfQuestions] = useState(5);
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState(0);
  const [generatedQuiz, setGeneratedQuiz] = useState<GeneratedQuiz | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Export options state
  const [includeAnswers, setIncludeAnswers] = useState(true);
  const [includeExplanations, setIncludeExplanations] = useState(false);
  const [createStudentVersion, setCreateStudentVersion] = useState(true);
  const [addTimeLimits, setAddTimeLimits] = useState(false);

  const handleGenerate = async () => {
    if (!subject.trim()) {
      setError('Please enter a subject/topic');
      // Scroll to top to show error message
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    // Scroll to top immediately when generation starts
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    setIsGenerating(true);
    setProgress(0);
    setError(null);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 500);

      console.log('=== FRONTEND QUIZ GENERATION ===');
      const requestBody = {
        subject: subject.trim(),
        gradeLevel,
        questionType,
        difficultyLevel,
        numberOfQuestions,
        additionalInstructions: additionalInstructions.trim()
      };
      console.log('Request body:', requestBody);

      console.log('Making API call to http://localhost:5000/api/quiz/generate');
      const response = await fetch('http://localhost:5000/api/quiz/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      clearInterval(progressInterval);
      setProgress(100);

      if (!response.ok) {
        console.error('Response not OK, status:', response.status);
        let errorText;
        try {
          errorText = await response.text();
          console.error('Error response text:', errorText);
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || 'Failed to generate quiz');
        } catch (parseError) {
          console.error('Failed to parse error response:', parseError);
          throw new Error(`HTTP ${response.status}: ${errorText || 'Unknown error'}`);
        }
      }

      const responseText = await response.text();
      console.log('Raw response text:', responseText);

      let data;
      try {
        data = JSON.parse(responseText);
        console.log('Parsed response data:', data);
      } catch (parseError) {
        console.error('Failed to parse JSON response:', parseError);
        throw new Error('Invalid JSON response from server');
      }

      setGeneratedQuiz(data.quiz);
      setIsGenerating(false);
      setIsComplete(true);
      
      // Auto-hide success toast after 5 seconds
      setTimeout(() => setIsComplete(false), 5000);

    } catch (err) {
      console.error('=== FRONTEND QUIZ GENERATION ERROR ===');
      console.error('Error type:', err?.constructor?.name);
      console.error('Error message:', err instanceof Error ? err.message : 'Unknown error');
      console.error('Error stack:', err instanceof Error ? err.stack : 'No stack trace');
      console.error('Full error object:', err);

      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setIsGenerating(false);
      setProgress(0);
      // Scroll to top to show error message
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const resetGenerator = () => {
    setIsComplete(false);
    setProgress(0);
    setGeneratedQuiz(null);
    setError(null);
  };

  const exportAsPowerPoint = async () => {
    if (!generatedQuiz) return;

    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.author = 'Smart Teach AI';
    pptx.title = `${generatedQuiz.subject} Quiz`;

    // Title Slide
    const titleSlide = pptx.addSlide();
    titleSlide.background = { color: '2563EB' };
    titleSlide.addText(`${generatedQuiz.subject} Quiz`, {
      x: 0.5, y: 2, w: 9, h: 1.5,
      fontSize: 44, bold: true, color: 'FFFFFF',
      align: 'center', valign: 'middle'
    });
    titleSlide.addText(`${generatedQuiz.gradeLevel} | ${generatedQuiz.difficultyLevel} | ${generatedQuiz.questionType}`, {
      x: 0.5, y: 3.8, w: 9, h: 0.6,
      fontSize: 20, color: 'DBEAFE',
      align: 'center'
    });
    if (addTimeLimits) {
      titleSlide.addText(`Time Limit: ${generatedQuiz.numberOfQuestions * 2} minutes`, {
        x: 0.5, y: 4.5, w: 9, h: 0.4,
        fontSize: 16, color: 'BFDBFE',
        align: 'center'
      });
    }

    // Question Slides
    generatedQuiz.questions.forEach((q, i) => {
      const questionSlide = pptx.addSlide();
      
      // Question number and text
      questionSlide.addText(`Question ${i + 1}`, {
        x: 0.5, y: 0.4, w: 9, h: 0.5,
        fontSize: 28, bold: true, color: '2563EB'
      });
      
      questionSlide.addText(q.question, {
        x: 0.5, y: 1.1, w: 9, h: 1.0,
        fontSize: 18, color: '1F2937'
      });

      let yPos = 2.2;

      // Options for multiple choice
      if (q.type === 'multiple-choice' && q.options) {
        q.options.forEach(opt => {
          questionSlide.addText(`${opt.label}) ${opt.text}`, {
            x: 1, y: yPos, w: 8, h: 0.4,
            fontSize: 16, color: '374151'
          });
          yPos += 0.5;
        });
      }

      // Answer section
      if (includeAnswers) {
        questionSlide.addText(`Answer: ${q.correctAnswer}`, {
          x: 0.5, y: yPos + 0.3, w: 9, h: 0.4,
          fontSize: 16, bold: true, color: '059669',
          fill: { color: 'D1FAE5' }
        });
        yPos += 0.8;
      }

      // Explanation
      if (includeExplanations && q.explanation) {
        questionSlide.addText('Explanation:', {
          x: 0.5, y: yPos, w: 9, h: 0.3,
          fontSize: 14, bold: true, color: '1F2937'
        });
        questionSlide.addText(q.explanation, {
          x: 0.5, y: yPos + 0.35, w: 9, h: 1.5,
          fontSize: 13, color: '4B5563', italic: true
        });
      }
    });

    await pptx.writeFile({ fileName: `${generatedQuiz.subject.replace(/\s+/g, '_')}_quiz.pptx` });
  };

  const exportAsStudentVersion = async () => {
    if (!generatedQuiz) return;

    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.author = 'Smart Teach AI';
    pptx.title = `${generatedQuiz.subject} Quiz - Student Version`;

    // Title Slide
    const titleSlide = pptx.addSlide();
    titleSlide.background = { color: '2563EB' };
    titleSlide.addText(`${generatedQuiz.subject} Quiz`, {
      x: 0.5, y: 1.8, w: 9, h: 1.2,
      fontSize: 40, bold: true, color: 'FFFFFF',
      align: 'center'
    });
    titleSlide.addText('Student Version', {
      x: 0.5, y: 3.2, w: 9, h: 0.6,
      fontSize: 24, color: 'FEF3C7',
      align: 'center'
    });
    titleSlide.addText('Name: _________________ Date: _________________', {
      x: 0.5, y: 4.2, w: 9, h: 0.4,
      fontSize: 16, color: 'DBEAFE',
      align: 'center'
    });
    if (addTimeLimits) {
      titleSlide.addText(`Time Limit: ${generatedQuiz.numberOfQuestions * 2} minutes`, {
        x: 0.5, y: 4.7, w: 9, h: 0.4,
        fontSize: 16, color: 'BFDBFE',
        align: 'center'
      });
    }

    // Question Slides (without answers)
    generatedQuiz.questions.forEach((q, i) => {
      const questionSlide = pptx.addSlide();
      
      questionSlide.addText(`Question ${i + 1}`, {
        x: 0.5, y: 0.4, w: 9, h: 0.5,
        fontSize: 28, bold: true, color: '2563EB'
      });
      
      questionSlide.addText(q.question, {
        x: 0.5, y: 1.1, w: 9, h: 1.0,
        fontSize: 18, color: '1F2937'
      });

      let yPos = 2.2;

      if (q.type === 'multiple-choice' && q.options) {
        q.options.forEach(opt => {
          questionSlide.addText(`${opt.label}) ${opt.text}`, {
            x: 1, y: yPos, w: 8, h: 0.4,
            fontSize: 16, color: '374151'
          });
          yPos += 0.5;
        });
        questionSlide.addText('Your Answer: _____', {
          x: 0.5, y: yPos + 0.5, w: 9, h: 0.4,
          fontSize: 16, bold: true, color: '059669'
        });
      } else if (q.type === 'true-false') {
        questionSlide.addText('Your Answer: _____ (True/False)', {
          x: 0.5, y: yPos + 0.3, w: 9, h: 0.4,
          fontSize: 16, bold: true, color: '059669'
        });
      } else {
        questionSlide.addText('Your Answer:', {
          x: 0.5, y: yPos + 0.3, w: 9, h: 0.4,
          fontSize: 16, bold: true, color: '059669'
        });
        questionSlide.addText('_'.repeat(80), {
          x: 0.5, y: yPos + 0.8, w: 9, h: 2,
          fontSize: 14, color: 'D1D5DB'
        });
      }
    });

    await pptx.writeFile({ fileName: `${generatedQuiz.subject.replace(/\s+/g, '_')}_quiz_student.pptx` });
  };

  const exportAsWord = async () => {
    if (!generatedQuiz) return;

    const children: any[] = [];

    // Title
    children.push(
      new Paragraph({
        text: `${generatedQuiz.subject} Quiz`,
        heading: HeadingLevel.TITLE,
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 }
      })
    );

    // Metadata
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `${generatedQuiz.gradeLevel} | ${generatedQuiz.difficultyLevel} | ${generatedQuiz.questionType}`,
            size: 20
          })
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: addTimeLimits ? 100 : 400 }
      })
    );

    if (addTimeLimits) {
      children.push(
        new Paragraph({
          text: `Time Limit: ${generatedQuiz.numberOfQuestions * 2} minutes`,
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 }
        })
      );
    }

    // Questions
    generatedQuiz.questions.forEach((q, i) => {
      children.push(
        new Paragraph({
          text: `Question ${i + 1}`,
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 150 }
        })
      );

      children.push(
        new Paragraph({
          text: q.question,
          spacing: { after: 200 }
        })
      );

      // Options for multiple choice
      if (q.type === 'multiple-choice' && q.options) {
        q.options.forEach(opt => {
          children.push(
            new Paragraph({
              text: `${opt.label}) ${opt.text}`,
              spacing: { after: 100 },
              indent: { left: 720 }
            })
          );
        });
      }

      // Answer
      if (includeAnswers) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `Answer: ${q.correctAnswer}`,
                bold: true,
                color: '059669'
              })
            ],
            spacing: { before: 150, after: 100 }
          })
        );
      }

      // Explanation
      if (includeExplanations && q.explanation) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: 'Explanation: ',
                bold: true
              }),
              new TextRun({
                text: q.explanation,
                italics: true
              })
            ],
            spacing: { after: 200 }
          })
        );
      }
    });

    const doc = new Document({
      sections: [{
        properties: {},
        children: children
      }]
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${generatedQuiz.subject.replace(/\s+/g, '_')}_quiz.docx`);
  };

  const exportAsWordStudent = async () => {
    if (!generatedQuiz) return;

    const children: any[] = [];

    // Title
    children.push(
      new Paragraph({
        text: `${generatedQuiz.subject} Quiz - Student Version`,
        heading: HeadingLevel.TITLE,
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 }
      })
    );

    // Name and Date fields
    children.push(
      new Paragraph({
        text: 'Name: _________________ Date: _________________',
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 }
      })
    );

    // Metadata
    children.push(
      new Paragraph({
        text: `${generatedQuiz.gradeLevel} | ${generatedQuiz.difficultyLevel}`,
        alignment: AlignmentType.CENTER,
        spacing: { after: addTimeLimits ? 100 : 400 }
      })
    );

    if (addTimeLimits) {
      children.push(
        new Paragraph({
          text: `Time Limit: ${generatedQuiz.numberOfQuestions * 2} minutes`,
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 }
        })
      );
    }

    // Questions (without answers)
    generatedQuiz.questions.forEach((q, i) => {
      children.push(
        new Paragraph({
          text: `Question ${i + 1}`,
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 150 }
        })
      );

      children.push(
        new Paragraph({
          text: q.question,
          spacing: { after: 200 }
        })
      );

      // Options for multiple choice
      if (q.type === 'multiple-choice' && q.options) {
        q.options.forEach(opt => {
          children.push(
            new Paragraph({
              text: `${opt.label}) ${opt.text}`,
              spacing: { after: 100 },
              indent: { left: 720 }
            })
          );
        });
        children.push(
          new Paragraph({
            text: 'Your Answer: _____',
            spacing: { before: 150, after: 300 }
          })
        );
      } else if (q.type === 'true-false') {
        children.push(
          new Paragraph({
            text: 'Your Answer: _____ (True/False)',
            spacing: { before: 150, after: 300 }
          })
        );
      } else {
        children.push(
          new Paragraph({
            text: 'Your Answer:',
            spacing: { before: 150, after: 100 }
          })
        );
        children.push(
          new Paragraph({
            text: '_'.repeat(80),
            spacing: { after: 300 }
          })
        );
      }
    });

    const doc = new Document({
      sections: [{
        properties: {},
        children: children
      }]
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${generatedQuiz.subject.replace(/\s+/g, '_')}_quiz_student.docx`);
  };
  
  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50">
      {/* Floating Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          className="absolute top-20 right-10 w-32 h-32 bg-gradient-to-r from-blue-200 to-cyan-200 rounded-full blur-3xl opacity-30"
          animate={{ 
            scale: [1, 1.3, 1],
            x: [0, -40, 0],
            y: [0, 30, 0]
          }}
          transition={{ 
            duration: 12, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        />
        <motion.div 
          className="absolute bottom-20 left-10 w-40 h-40 bg-gradient-to-r from-cyan-200 to-teal-200 rounded-full blur-3xl opacity-30"
          animate={{ 
            scale: [1.2, 1, 1.2],
            x: [0, 50, 0],
            y: [0, -20, 0]
          }}
          transition={{ 
            duration: 16, 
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
        <div className="bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 p-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10" />
          <div className="relative z-10 flex items-center">
            <motion.div
              className="bg-white/20 backdrop-blur-sm rounded-2xl p-3 mr-4"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <FileQuestion size={32} className="text-white" />
            </motion.div>
            <div>
              <div className="flex items-center mb-2">
                <Target size={16} className="mr-2" />
                <span className="text-sm font-semibold uppercase tracking-wider opacity-90">Smart Assessment</span>
              </div>
              <h1 className="text-3xl font-bold">Quiz Generator</h1>
              <p className="text-white/90 mt-1">Create customized quizzes and tests with AI assistance</p>
            </div>
          </div>
        </div>
        
        <div className="p-8">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center"
            >
              <XCircle size={20} className="text-red-500 mr-3" />
              <span className="text-red-700 font-medium">{error}</span>
            </motion.div>
          )}

          <AnimatePresence>
            {!isGenerating ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  {/* Configuration section */}
                  <div>
                    <div className="flex items-center mb-6">
                      <Settings size={20} className="text-blue-600 mr-2" />
                      <h4 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                        Quiz Configuration
                      </h4>
                    </div>
                    
                    <div className="space-y-8">
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Subject/Topic
                        </label>
                        <input
                          type="text"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                          placeholder="e.g., Photosynthesis, World War II, Algebra"
                        />
                      </motion.div>
                      
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Grade Level
                        </label>
                        <select
                          value={gradeLevel}
                          onChange={(e) => setGradeLevel(e.target.value)}
                          className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                        >
                          <option value="elementary">Elementary School (K-5)</option>
                          <option value="middle">Middle School (6-8)</option>
                          <option value="high">High School (9-12)</option>
                          <option value="college">College/University</option>
                        </select>
                      </motion.div>
                      
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Question Type
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                          {[
                            { type: 'multiple-choice', icon: ChevronsUpDown, label: 'Multiple Choice' },
                            { type: 'true-false', icon: ChevronsUpDown, label: 'True/False' },
                            { type: 'short-answer', icon: PenLine, label: 'Short Answer' },
                            { type: 'essay', icon: PenLine, label: 'Essay' }
                          ].map((option, index) => (
                            <motion.button
                              key={option.type}
                              className={`p-4 rounded-xl border-2 flex items-center transition-all duration-300 ${
                                questionType === option.type
                                  ? 'bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-300 text-blue-700 shadow-md'
                                  : 'border-gray-200 hover:border-blue-200 hover:bg-blue-50'
                              }`}
                              onClick={() => setQuestionType(option.type)}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.1 }}
                            >
                              <option.icon size={18} className="mr-2" />
                              <span className="font-medium">{option.label}</span>
                            </motion.button>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Difficulty Level
                        </label>
                        <div className="flex border-2 border-gray-200 rounded-xl overflow-hidden">
                          {['easy', 'medium', 'hard'].map((level) => (
                            <motion.button
                              key={level}
                              className={`flex-1 py-3 text-center font-medium transition-all duration-300 ${
                                difficultyLevel === level
                                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white'
                                  : 'hover:bg-blue-50'
                              }`}
                              onClick={() => setDifficultyLevel(level)}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              {level.charAt(0).toUpperCase() + level.slice(1)}
                            </motion.button>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Number of Questions
                        </label>
                        <input
                          type="range"
                          min="1"
                          max="20"
                          value={numberOfQuestions}
                          onChange={(e) => setNumberOfQuestions(parseInt(e.target.value))}
                          className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                        <div className="flex justify-between text-sm text-gray-500 mt-2">
                          <span>1</span>
                          <span className="font-bold text-blue-600">{numberOfQuestions}</span>
                          <span>20</span>
                        </div>
                      </div>
                      
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Additional Instructions (Optional)
                        </label>
                        <textarea
                          value={additionalInstructions}
                          onChange={(e) => setAdditionalInstructions(e.target.value)}
                          className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent h-24 transition-all duration-300"
                          placeholder="Any specific requirements or themes for the questions..."
                        />
                      </motion.div>
                      
                      <div className="pt-4">
                        <motion.button 
                          className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 flex items-center justify-center font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                          onClick={handleGenerate}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Sparkles size={20} className="mr-2" />
                          Generate Quiz
                        </motion.button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Preview section */}
                  <div>
                    <div className="flex items-center mb-6">
                      <List size={20} className="text-cyan-600 mr-2" />
                      <h4 className="text-xl font-bold bg-gradient-to-r from-cyan-600 to-teal-600 bg-clip-text text-transparent">
                        Questions Preview
                      </h4>
                    </div>
                    
                    <motion.div 
                      className="bg-gradient-to-br from-gray-50 to-cyan-50 rounded-2xl p-8 border-2 border-gray-200"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      {generatedQuiz && generatedQuiz.questions.length > 0 ? (
                        <div>
                          <div className="mb-6 flex items-center justify-between">
                            <h5 className="text-lg font-bold text-gray-900">
                              {generatedQuiz.questions.length} Questions Generated
                            </h5>
                            <span className="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full">
                              Ready
                            </span>
                          </div>
                          <div className="space-y-4 max-h-96 overflow-y-auto">
                            {generatedQuiz.questions.map((q, index) => (
                              <motion.div
                                key={index}
                                className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                              >
                                <div className="flex items-start">
                                  <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded mr-3 flex-shrink-0">
                                    Q{index + 1}
                                  </span>
                                  <div className="flex-1">
                                    <p className="text-gray-800 text-sm font-medium mb-2">{q.question}</p>
                                    {q.type === 'multiple-choice' && q.options && (
                                      <div className="text-xs text-gray-500 mb-1">
                                        {q.options.length} options • Answer: {q.correctAnswer}
                                      </div>
                                    )}
                                    {q.type === 'true-false' && (
                                      <div className="text-xs text-gray-500 mb-1">
                                        Answer: {q.correctAnswer}
                                      </div>
                                    )}
                                    {q.explanation && includeExplanations && (
                                      <div className="text-xs text-gray-600 italic mt-2 pl-3 border-l-2 border-blue-300 bg-blue-50 p-2 rounded">
                                        <span className="font-semibold">Explanation:</span> {q.explanation}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <motion.div
                            animate={{ 
                              rotate: [0, 10, -10, 0],
                              scale: [1, 1.1, 1]
                            }}
                            transition={{ 
                              duration: 3, 
                              repeat: Infinity,
                              repeatType: "reverse"
                            }}
                          >
                            <FileQuestion size={64} className="mx-auto text-gray-400 mb-6" />
                          </motion.div>
                          <h5 className="text-xl font-bold text-gray-900 mb-3">No Questions Yet</h5>
                          <p className="text-gray-600 mb-8 text-lg">
                            Configure your quiz settings and click "Generate Quiz" to create questions.
                          </p>
                          
                          <div className="flex flex-col space-y-4 max-w-xs mx-auto">
                            {[
                              { type: 'Multiple Choice', color: 'blue' },
                              { type: 'True/False', color: 'cyan' },
                              { type: 'Short Answer', color: 'teal' }
                            ].map((sample, index) => (
                              <motion.div
                                key={index}
                                className="p-4 rounded-xl border-2 border-gray-300 bg-white flex items-center justify-between shadow-sm"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 + (index * 0.1) }}
                                whileHover={{ scale: 1.05 }}
                              >
                                <span className="text-gray-500 font-medium">{sample.type}</span>
                                <span className={`text-xs bg-${sample.color}-100 text-${sample.color}-800 px-3 py-1 rounded-full font-medium`}>
                                  Sample
                                </span>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                    
                    <motion.div 
                      className="mt-8 bg-gradient-to-r from-gray-50 to-cyan-50 rounded-2xl p-6 border-2 border-gray-200"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <div className="flex items-center mb-4">
                        <Settings size={18} className="text-gray-600 mr-2" />
                        <h5 className="text-lg font-bold text-gray-800">Export Options</h5>
                      </div>
                      
                      <div className="space-y-3 mb-6">
                        <motion.div
                          className="flex items-center p-3 bg-white rounded-lg hover:bg-blue-50 transition-all duration-300 cursor-pointer"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.6 }}
                          whileHover={{ scale: 1.02 }}
                          onClick={() => setIncludeAnswers(!includeAnswers)}
                        >
                          <input 
                            type="checkbox" 
                            id="include-answers" 
                            checked={includeAnswers}
                            onChange={(e) => setIncludeAnswers(e.target.checked)}
                            className="mr-3 w-5 h-5 text-blue-500 cursor-pointer"
                            onClick={(e) => e.stopPropagation()}
                          />
                          <FileQuestion size={16} className="text-blue-500 mr-2" />
                          <label htmlFor="include-answers" className="font-medium text-gray-700 cursor-pointer flex-1">Include answer key</label>
                        </motion.div>
                        
                        <motion.div
                          className="flex items-center p-3 bg-white rounded-lg hover:bg-blue-50 transition-all duration-300 cursor-pointer"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.7 }}
                          whileHover={{ scale: 1.02 }}
                          onClick={() => setIncludeExplanations(!includeExplanations)}
                        >
                          <input 
                            type="checkbox" 
                            id="include-explanations" 
                            checked={includeExplanations}
                            onChange={(e) => setIncludeExplanations(e.target.checked)}
                            className="mr-3 w-5 h-5 text-blue-500 cursor-pointer"
                            onClick={(e) => e.stopPropagation()}
                          />
                          <PenLine size={16} className="text-blue-500 mr-2" />
                          <label htmlFor="include-explanations" className="font-medium text-gray-700 cursor-pointer flex-1">Include explanations</label>
                        </motion.div>
                        
                        <motion.div
                          className="flex items-center p-3 bg-white rounded-lg hover:bg-blue-50 transition-all duration-300 cursor-pointer"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.8 }}
                          whileHover={{ scale: 1.02 }}
                          onClick={() => setCreateStudentVersion(!createStudentVersion)}
                        >
                          <input 
                            type="checkbox" 
                            id="student-version" 
                            checked={createStudentVersion}
                            onChange={(e) => setCreateStudentVersion(e.target.checked)}
                            className="mr-3 w-5 h-5 text-blue-500 cursor-pointer"
                            onClick={(e) => e.stopPropagation()}
                          />
                          <Users size={16} className="text-blue-500 mr-2" />
                          <label htmlFor="student-version" className="font-medium text-gray-700 cursor-pointer flex-1">Create student version</label>
                        </motion.div>
                        
                        <motion.div
                          className="flex items-center p-3 bg-white rounded-lg hover:bg-blue-50 transition-all duration-300 cursor-pointer"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.9 }}
                          whileHover={{ scale: 1.02 }}
                          onClick={() => setAddTimeLimits(!addTimeLimits)}
                        >
                          <input 
                            type="checkbox" 
                            id="time-limits" 
                            checked={addTimeLimits}
                            onChange={(e) => setAddTimeLimits(e.target.checked)}
                            className="mr-3 w-5 h-5 text-blue-500 cursor-pointer"
                            onClick={(e) => e.stopPropagation()}
                          />
                          <Clock size={16} className="text-blue-500 mr-2" />
                          <label htmlFor="time-limits" className="font-medium text-gray-700 cursor-pointer flex-1">Add time limits</label>
                        </motion.div>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="text-sm font-semibold text-gray-600 mb-2">PowerPoint Export</div>
                        <div className="grid grid-cols-2 gap-3">
                          <motion.button 
                            className="p-2.5 border-2 border-blue-300 bg-blue-50 rounded-xl text-blue-700 hover:bg-blue-100 hover:border-blue-400 flex items-center justify-center text-sm font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            whileHover={{ scale: !generatedQuiz ? 1 : 1.05 }}
                            whileTap={{ scale: !generatedQuiz ? 1 : 0.95 }}
                            onClick={exportAsPowerPoint}
                            disabled={!generatedQuiz}
                          >
                            Teacher Version
                          </motion.button>
                          <motion.button 
                            className="p-2.5 border-2 border-blue-300 bg-blue-50 rounded-xl text-blue-700 hover:bg-blue-100 hover:border-blue-400 flex items-center justify-center text-sm font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            whileHover={{ scale: !generatedQuiz || !createStudentVersion ? 1 : 1.05 }}
                            whileTap={{ scale: !generatedQuiz || !createStudentVersion ? 1 : 0.95 }}
                            onClick={exportAsStudentVersion}
                            disabled={!generatedQuiz || !createStudentVersion}
                          >
                            Student Version
                          </motion.button>
                        </div>

                        <div className="text-sm font-semibold text-gray-600 mb-2 mt-4">Word Export</div>
                        <div className="grid grid-cols-2 gap-3">
                          <motion.button 
                            className="p-2.5 border-2 border-green-300 bg-green-50 rounded-xl text-green-700 hover:bg-green-100 hover:border-green-400 flex items-center justify-center text-sm font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            whileHover={{ scale: !generatedQuiz ? 1 : 1.05 }}
                            whileTap={{ scale: !generatedQuiz ? 1 : 0.95 }}
                            onClick={exportAsWord}
                            disabled={!generatedQuiz}
                          >
                            <FileText size={14} className="mr-1" />
                            Teacher Version
                          </motion.button>
                          <motion.button 
                            className="p-2.5 border-2 border-green-300 bg-green-50 rounded-xl text-green-700 hover:bg-green-100 hover:border-green-400 flex items-center justify-center text-sm font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            whileHover={{ scale: !generatedQuiz || !createStudentVersion ? 1 : 1.05 }}
                            whileTap={{ scale: !generatedQuiz || !createStudentVersion ? 1 : 0.95 }}
                            onClick={exportAsWordStudent}
                            disabled={!generatedQuiz || !createStudentVersion}
                          >
                            <FileText size={14} className="mr-1" />
                            Student Version
                          </motion.button>
                        </div>
                      </div>
                      
                      {generatedQuiz && (
                        <motion.button 
                          className="mt-4 w-full p-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 font-medium transition-all duration-300 flex items-center justify-center"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={resetGenerator}
                        >
                          <Plus size={18} className="mr-2" />
                          Create New Quiz
                        </motion.button>
                      )}
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ) : isGenerating && (
              <motion.div
                key="generating"
                className="text-center py-16"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5 }}
              >
                <motion.div 
                  className="mx-auto w-24 h-24 rounded-full border-4 border-blue-100 border-t-blue-600 mb-8"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <h4 className="text-2xl font-bold text-gray-900 mb-4">Generating Your Quiz</h4>
                <p className="text-gray-600 mb-8 text-lg">AI is creating customized questions based on your specifications...</p>
                
                <div className="max-w-md mx-auto">
                  <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <div className="flex justify-between mt-3 text-sm text-gray-500">
                    <span>{progress < 30 ? 'Analyzing topic complexity' : 
                          progress < 60 ? 'Generating questions' :
                          'Optimizing difficulty levels'}</span>
                    <span className="font-semibold">{progress}%</span>
                  </div>
                </div>
              </motion.div>
            )}
            {isComplete && generatedQuiz && (
              <motion.div
                className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50"
                initial={{ opacity: 0, y: -50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                transition={{ duration: 0.5 }}
              >
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center space-x-3">
                  <CheckCircle size={24} />
                  <div>
                    <p className="font-bold">Quiz Generated Successfully!</p>
                    <p className="text-sm text-white/90">{generatedQuiz.questions.length} questions ready • Check preview and export options below</p>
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

export default QuizGenerator;

