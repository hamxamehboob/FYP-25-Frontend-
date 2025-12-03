import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, PenLine, BookOpen, Settings, Sparkles, Target, Clock, CheckCircle, XCircle, Download } from 'lucide-react';
import PptxGenJS from 'pptxgenjs';
import { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Packer } from 'docx';
import { saveAs } from 'file-saver';

interface GeneratedAssignment {
  title: string;
  subject: string;
  gradeLevel: string;
  assignmentType: string;
  difficultyLevel: string;
  numberOfQuestions: number;
  timeLimit?: string;
  overview: string;
  instructions: string;
  questions: Array<{
    number: number;
    question: string;
    points: number | null;
  }>;
  gradingRubric: string;
  resources: string;
  tips: string;
  fullContent: string;
  generatedAt: string;
}

const AssignmentGenerator: React.FC = () => {
  const [subject, setSubject] = useState('');
  const [gradeLevel, setGradeLevel] = useState('high');
  const [assignmentType, setAssignmentType] = useState('homework');
  const [difficultyLevel, setDifficultyLevel] = useState('medium');
  const [numberOfQuestions, setNumberOfQuestions] = useState(10);
  const [timeLimit, setTimeLimit] = useState('60');
  const [learningObjectives, setLearningObjectives] = useState('');
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState(0);
  const [generatedAssignment, setGeneratedAssignment] = useState<GeneratedAssignment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  // Scroll to error when it appears
  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [error]);

  const handleGenerate = async () => {
    if (!subject.trim()) {
      setError('Please enter a subject/topic');
      return;
    }

    setIsGenerating(true);
    setProgress(0);
    setError(null);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 500);

      console.log('=== FRONTEND ASSIGNMENT GENERATION ===');
      const requestBody = {
        subject: subject.trim(),
        gradeLevel,
        assignmentType,
        difficultyLevel,
        numberOfQuestions,
        timeLimit: timeLimit ? parseInt(timeLimit) : undefined,
        learningObjectives: learningObjectives.trim(),
        additionalInstructions: additionalInstructions.trim()
      };
      console.log('Request body:', requestBody);

      console.log('Making API call to http://localhost:5000/api/assignment/generate');
      const response = await fetch('http://localhost:5000/api/assignment/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      console.log('Response status:', response.status);

      clearInterval(progressInterval);
      setProgress(100);

      if (!response.ok) {
        console.error('Response not OK, status:', response.status);
        let errorText;
        try {
          errorText = await response.text();
          console.error('Error response text:', errorText);
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || 'Failed to generate assignment');
        } catch (parseError) {
          console.error('Failed to parse error response:', parseError);
          throw new Error(`HTTP ${response.status}: ${errorText || 'Unknown error'}`);
        }
      }

      const responseText = await response.text();
      console.log('Raw response text length:', responseText.length);

      let data;
      try {
        data = JSON.parse(responseText);
        console.log('Parsed response data');
      } catch (parseError) {
        console.error('Failed to parse JSON response:', parseError);
        throw new Error('Invalid JSON response from server');
      }

      setGeneratedAssignment(data.assignment);

      setTimeout(() => {
        setIsGenerating(false);
        setIsComplete(true);
      }, 500);

    } catch (err) {
      console.error('=== FRONTEND ASSIGNMENT GENERATION ERROR ===');
      console.error('Error type:', err?.constructor?.name);
      console.error('Error message:', err instanceof Error ? err.message : 'Unknown error');

      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setIsGenerating(false);
      setProgress(0);
    }
  };

  const resetGenerator = () => {
    setIsComplete(false);
    setProgress(0);
    setGeneratedAssignment(null);
    setError(null);
  };

  const downloadAssignment = async () => {
    if (!generatedAssignment) return;

    const pptx = new PptxGenJS();
    
    // Configure presentation
    pptx.layout = 'LAYOUT_WIDE';
    pptx.author = 'Smart Teach AI';
    pptx.title = generatedAssignment.title;
    
    // Slide 1: Title Slide
    const titleSlide = pptx.addSlide();
    titleSlide.background = { color: '0F766E' }; // Teal color
    titleSlide.addText(cleanMarkdown(generatedAssignment.title), {
      x: 0.5, y: 2, w: 9, h: 1.5,
      fontSize: 44, bold: true, color: 'FFFFFF',
      align: 'center', valign: 'middle'
    });
    titleSlide.addText(generatedAssignment.subject, {
      x: 0.5, y: 3.8, w: 9, h: 0.6,
      fontSize: 24, color: 'E0F2FE',
      align: 'center'
    });
    titleSlide.addText(`${generatedAssignment.gradeLevel} | ${generatedAssignment.difficultyLevel} | ${generatedAssignment.assignmentType}`, {
      x: 0.5, y: 4.5, w: 9, h: 0.4,
      fontSize: 16, color: 'BAE6FD',
      align: 'center'
    });

    // Slide 2: Overview
    const overviewSlide = pptx.addSlide();
    overviewSlide.addText('Assignment Overview', {
      x: 0.5, y: 0.4, w: 9, h: 0.6,
      fontSize: 32, bold: true, color: '0F766E'
    });
    overviewSlide.addText(cleanMarkdown(generatedAssignment.overview), {
      x: 0.5, y: 1.2, w: 9, h: 4,
      fontSize: 16, color: '1F2937',
      valign: 'top'
    });

    // Slide 3: Instructions
    const instructionsSlide = pptx.addSlide();
    instructionsSlide.addText('Instructions', {
      x: 0.5, y: 0.4, w: 9, h: 0.6,
      fontSize: 32, bold: true, color: '0F766E'
    });
    instructionsSlide.addText(cleanMarkdown(generatedAssignment.instructions), {
      x: 0.5, y: 1.2, w: 9, h: 4,
      fontSize: 14, color: '1F2937',
      valign: 'top'
    });

    // Questions Slides - 2-3 questions per slide
    const questionsPerSlide = 3;
    for (let i = 0; i < generatedAssignment.questions.length; i += questionsPerSlide) {
      const questionsSlide = pptx.addSlide();
      const slideQuestions = generatedAssignment.questions.slice(i, i + questionsPerSlide);
      
      questionsSlide.addText(`Questions ${i + 1}-${Math.min(i + questionsPerSlide, generatedAssignment.questions.length)}`, {
        x: 0.5, y: 0.4, w: 9, h: 0.6,
        fontSize: 32, bold: true, color: '0F766E'
      });

      let yPos = 1.3;
      slideQuestions.forEach((q) => {
        const questionText = `${q.number}. ${cleanMarkdown(q.question)}${q.points ? ` (${q.points} points)` : ''}`;
        questionsSlide.addText(questionText, {
          x: 0.5, y: yPos, w: 9, h: 1.0,
          fontSize: 13, color: '1F2937',
          bullet: false
        });
        yPos += 1.2;
      });
    }

    // Slide: Grading Rubric
    const rubricSlide = pptx.addSlide();
    rubricSlide.addText('Grading Rubric', {
      x: 0.5, y: 0.4, w: 9, h: 0.6,
      fontSize: 32, bold: true, color: '0F766E'
    });
    rubricSlide.addText(cleanMarkdown(generatedAssignment.gradingRubric), {
      x: 0.5, y: 1.2, w: 9, h: 4,
      fontSize: 14, color: '1F2937',
      valign: 'top'
    });

    // Slide: Resources
    const resourcesSlide = pptx.addSlide();
    resourcesSlide.addText('Resources', {
      x: 0.5, y: 0.4, w: 9, h: 0.6,
      fontSize: 32, bold: true, color: '0F766E'
    });
    resourcesSlide.addText(cleanMarkdown(generatedAssignment.resources), {
      x: 0.5, y: 1.2, w: 9, h: 4,
      fontSize: 14, color: '1F2937',
      valign: 'top'
    });

    // Slide: Tips for Success
    const tipsSlide = pptx.addSlide();
    tipsSlide.addText('Tips for Success', {
      x: 0.5, y: 0.4, w: 9, h: 0.6,
      fontSize: 32, bold: true, color: '0F766E'
    });
    tipsSlide.addText(cleanMarkdown(generatedAssignment.tips), {
      x: 0.5, y: 1.2, w: 9, h: 4,
      fontSize: 14, color: '1F2937',
      valign: 'top'
    });

    // Generate and download
    await pptx.writeFile({ fileName: `${generatedAssignment.title.replace(/\s+/g, '_')}.pptx` });
  };

  const cleanMarkdown = (text: string): string => {
    return text
      .replace(/\*\*([^*]+)\*\*/g, '$1') // Remove ** bold markers
      .replace(/\*([^*]+)\*/g, '$1') // Remove * italic markers
      .replace(/##\s*/g, '') // Remove ## headers
      .trim();
  };

  const downloadAsWord = async () => {
    if (!generatedAssignment) return;

    const children: any[] = [];

    // Title
    children.push(
      new Paragraph({
        text: cleanMarkdown(generatedAssignment.title),
        heading: HeadingLevel.TITLE,
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 }
      })
    );

    // Subject info
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `${generatedAssignment.subject} | ${generatedAssignment.gradeLevel} | ${generatedAssignment.difficultyLevel}`,
            size: 24
          })
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 600 }
      })
    );

    // Overview
    children.push(
      new Paragraph({
        text: 'Overview',
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 200 }
      })
    );
    children.push(
      new Paragraph({
        text: cleanMarkdown(generatedAssignment.overview),
        spacing: { after: 400 }
      })
    );

    // Instructions
    children.push(
      new Paragraph({
        text: 'Instructions',
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 200 }
      })
    );
    const instructionLines = generatedAssignment.instructions.split('\n');
    instructionLines.forEach(line => {
      if (line.trim()) {
        children.push(
          new Paragraph({
            text: cleanMarkdown(line),
            spacing: { after: 100 }
          })
        );
      }
    });

    // Questions
    children.push(
      new Paragraph({
        text: 'Questions/Tasks',
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 200 }
      })
    );
    generatedAssignment.questions.forEach((q) => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${q.number}. ${cleanMarkdown(q.question)}`,
              bold: true
            }),
            new TextRun({
              text: q.points ? ` (${q.points} points)` : '',
              italics: true
            })
          ],
          spacing: { after: 200 }
        })
      );
    });

    // Grading Rubric
    children.push(
      new Paragraph({
        text: 'Grading Rubric',
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 200 }
      })
    );
    const rubricLines = generatedAssignment.gradingRubric.split('\n');
    rubricLines.forEach(line => {
      if (line.trim()) {
        children.push(
          new Paragraph({
            text: cleanMarkdown(line),
            spacing: { after: 100 }
          })
        );
      }
    });

    // Resources
    children.push(
      new Paragraph({
        text: 'Resources',
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 200 }
      })
    );
    const resourceLines = generatedAssignment.resources.split('\n');
    resourceLines.forEach(line => {
      if (line.trim()) {
        children.push(
          new Paragraph({
            text: cleanMarkdown(line),
            spacing: { after: 100 }
          })
        );
      }
    });

    // Tips
    children.push(
      new Paragraph({
        text: 'Tips for Success',
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 200 }
      })
    );
    const tipLines = generatedAssignment.tips.split('\n');
    tipLines.forEach(line => {
      if (line.trim()) {
        children.push(
          new Paragraph({
            text: cleanMarkdown(line),
            spacing: { after: 100 }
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
    saveAs(blob, `${generatedAssignment.title.replace(/\s+/g, '_')}.docx`);
  };
  
  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Floating Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          className="absolute top-20 right-10 w-32 h-32 bg-gradient-to-r from-emerald-200 to-teal-200 rounded-full blur-3xl opacity-30"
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
          className="absolute bottom-20 left-10 w-40 h-40 bg-gradient-to-r from-teal-200 to-cyan-200 rounded-full blur-3xl opacity-30"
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
        <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 p-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10" />
          <div className="relative z-10 flex items-center">
            <motion.div
              className="bg-white/20 backdrop-blur-sm rounded-2xl p-3 mr-4"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <FileText size={32} className="text-white" />
            </motion.div>
            <div>
              <div className="flex items-center mb-2">
                <Target size={16} className="mr-2" />
                <span className="text-sm font-semibold uppercase tracking-wider opacity-90">Smart Assessment</span>
              </div>
              <h1 className="text-3xl font-bold">Assignment Generator</h1>
              <p className="text-white/90 mt-1">Create comprehensive assignments and homework with AI assistance</p>
            </div>
          </div>
        </div>
        
        <div className="p-8">
          {error && (
            <motion.div
              ref={errorRef}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center"
            >
              <XCircle size={20} className="text-red-500 mr-3" />
              <span className="text-red-700 font-medium">{error}</span>
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            {!isGenerating && !isComplete ? (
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
                      <Settings size={20} className="text-emerald-600 mr-2" />
                      <h4 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                        Assignment Configuration
                      </h4>
                    </div>
                    
                    <div className="space-y-6">
                      <motion.div whileHover={{ scale: 1.02 }} transition={{ type: "spring", stiffness: 300 }}>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Subject/Topic
                        </label>
                        <input
                          type="text"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-300"
                          placeholder="e.g., Ancient Rome, Calculus, Climate Change"
                        />
                      </motion.div>
                      
                      <motion.div whileHover={{ scale: 1.02 }} transition={{ type: "spring", stiffness: 300 }}>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Grade Level
                        </label>
                        <select
                          value={gradeLevel}
                          onChange={(e) => setGradeLevel(e.target.value)}
                          className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-300"
                        >
                          <option value="elementary">Elementary School (K-5)</option>
                          <option value="middle">Middle School (6-8)</option>
                          <option value="high">High School (9-12)</option>
                          <option value="college">College/University</option>
                        </select>
                      </motion.div>
                      
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Assignment Type
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                          {[
                            { type: 'homework', icon: BookOpen, label: 'Homework' },
                            { type: 'project', icon: Target, label: 'Project' },
                            { type: 'research', icon: FileText, label: 'Research' },
                            { type: 'practice', icon: PenLine, label: 'Practice' },
                            { type: 'problem-solving', icon: Target, label: 'Problem Solving' },
                            { type: 'essay', icon: PenLine, label: 'Essay' }
                          ].map((option, index) => (
                            <motion.button
                              key={option.type}
                              className={`p-4 rounded-xl border-2 flex items-center transition-all duration-300 ${
                                assignmentType === option.type
                                  ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300 text-emerald-700 shadow-md'
                                  : 'border-gray-200 hover:border-emerald-200 hover:bg-emerald-50'
                              }`}
                              onClick={() => setAssignmentType(option.type)}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.05 }}
                            >
                              <option.icon size={18} className="mr-2" />
                              <span className="font-medium text-sm">{option.label}</span>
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
                                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white'
                                  : 'hover:bg-emerald-50'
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
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-3">
                            Number of Questions
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="50"
                            value={numberOfQuestions}
                            onChange={(e) => setNumberOfQuestions(parseInt(e.target.value) || 1)}
                            className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-3">
                            Time Limit (minutes)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={timeLimit}
                            onChange={(e) => setTimeLimit(e.target.value)}
                            className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            placeholder="Optional"
                          />
                        </div>
                      </div>
                      
                      <motion.div whileHover={{ scale: 1.02 }} transition={{ type: "spring", stiffness: 300 }}>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Learning Objectives (Optional)
                        </label>
                        <textarea
                          value={learningObjectives}
                          onChange={(e) => setLearningObjectives(e.target.value)}
                          className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent h-20 transition-all duration-300"
                          placeholder="What should students learn from this assignment..."
                        />
                      </motion.div>
                      
                      <motion.div whileHover={{ scale: 1.02 }} transition={{ type: "spring", stiffness: 300 }}>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Additional Instructions (Optional)
                        </label>
                        <textarea
                          value={additionalInstructions}
                          onChange={(e) => setAdditionalInstructions(e.target.value)}
                          className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent h-20 transition-all duration-300"
                          placeholder="Any specific requirements or themes..."
                        />
                      </motion.div>
                      
                      <div className="pt-4">
                        <motion.button 
                          className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl hover:from-emerald-700 hover:to-teal-700 flex items-center justify-center font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                          onClick={handleGenerate}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Sparkles size={20} className="mr-2" />
                          Generate Assignment
                        </motion.button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Info section */}
                  <div>
                    <div className="flex items-center mb-6">
                      <BookOpen size={20} className="text-teal-600 mr-2" />
                      <h4 className="text-xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                        What You'll Get
                      </h4>
                    </div>
                    
                    <motion.div 
                      className="bg-gradient-to-br from-gray-50 to-teal-50 rounded-2xl p-8 border-2 border-gray-200"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      <div className="space-y-6">
                        {[
                          {
                            icon: Target,
                            title: 'Clear Objectives',
                            description: 'Well-defined learning goals and assignment overview'
                          },
                          {
                            icon: FileText,
                            title: 'Structured Questions',
                            description: 'Thoughtfully crafted questions with appropriate difficulty'
                          },
                          {
                            icon: CheckCircle,
                            title: 'Grading Rubric',
                            description: 'Clear evaluation criteria for fair assessment'
                          },
                          {
                            icon: BookOpen,
                            title: 'Learning Resources',
                            description: 'Helpful references and materials for students'
                          },
                          {
                            icon: Sparkles,
                            title: 'Success Tips',
                            description: 'Guidance to help students excel'
                          },
                          {
                            icon: Clock,
                            title: 'Time Management',
                            description: 'Appropriate time allocation for completion'
                          }
                        ].map((feature, index) => (
                          <motion.div
                            key={index}
                            className="flex items-start"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 + (index * 0.1) }}
                          >
                            <div className="bg-gradient-to-br from-emerald-100 to-teal-100 p-3 rounded-xl mr-4 flex-shrink-0">
                              <feature.icon size={20} className="text-emerald-600" />
                            </div>
                            <div>
                              <h5 className="font-semibold text-gray-900 mb-1">{feature.title}</h5>
                              <p className="text-gray-600 text-sm">{feature.description}</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ) : isGenerating ? (
              <motion.div 
                key="generating"
                className="text-center py-16"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5 }}
              >
                <motion.div 
                  className="mx-auto w-24 h-24 rounded-full border-4 border-emerald-100 border-t-emerald-600 mb-8"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <h4 className="text-2xl font-bold text-gray-900 mb-4">Creating Your Assignment</h4>
                <p className="text-gray-600 mb-8 text-lg">AI is crafting a comprehensive assignment...</p>
                
                <div className="max-w-md mx-auto">
                  <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                      style={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <div className="flex justify-between mt-3 text-sm text-gray-500">
                    <span>{progress < 30 ? 'Analyzing requirements' : 
                          progress < 60 ? 'Creating questions' :
                          progress < 90 ? 'Designing rubric' :
                          'Finalizing assignment'}</span>
                    <span className="font-semibold">{progress}%</span>
                  </div>
                </div>
              </motion.div>
            ) : generatedAssignment && (
              <motion.div
                key="complete"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <div className="text-center mb-8">
                  <motion.div 
                    className="w-20 h-20 rounded-full bg-gradient-to-r from-green-100 to-emerald-100 flex items-center justify-center mx-auto mb-4"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200 }}
                  >
                    <CheckCircle size={40} className="text-green-600" />
                  </motion.div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Assignment Ready!</h3>
                  <p className="text-gray-600">Your comprehensive assignment has been generated successfully</p>
                </div>

                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-8 mb-6 border border-emerald-200">
                  <h4 className="text-2xl font-bold text-gray-900 mb-6">{generatedAssignment.title}</h4>
                  
                  <div className="mb-6">
                    <h5 className="font-semibold text-gray-900 mb-2 flex items-center">
                      <Target size={18} className="mr-2 text-emerald-600" />
                      Overview
                    </h5>
                    <p className="text-gray-700 leading-relaxed">{generatedAssignment.overview}</p>
                  </div>

                  <div className="mb-6">
                    <h5 className="font-semibold text-gray-900 mb-2 flex items-center">
                      <FileText size={18} className="mr-2 text-emerald-600" />
                      Instructions
                    </h5>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">{generatedAssignment.instructions}</p>
                  </div>

                  <div className="mb-6">
                    <h5 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <PenLine size={18} className="mr-2 text-emerald-600" />
                      Questions ({generatedAssignment.questions.length})
                    </h5>
                    <div className="space-y-4">
                      {generatedAssignment.questions.slice(0, 5).map((q, index) => (
                        <div key={index} className="bg-white rounded-xl p-4 border border-emerald-200">
                          <div className="flex items-start">
                            <span className="font-bold text-emerald-600 mr-3">{q.number}.</span>
                            <div className="flex-1">
                              <p className="text-gray-800">{q.question}</p>
                              {q.points && (
                                <span className="text-sm text-emerald-600 font-medium mt-2 inline-block">
                                  ({q.points} points)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                      {generatedAssignment.questions.length > 5 && (
                        <p className="text-gray-500 text-center py-2">
                          ... and {generatedAssignment.questions.length - 5} more questions
                        </p>
                      )}
                    </div>
                  </div>

                  {generatedAssignment.gradingRubric && (
                    <div className="mb-6">
                      <h5 className="font-semibold text-gray-900 mb-2 flex items-center">
                        <CheckCircle size={18} className="mr-2 text-emerald-600" />
                        Grading Rubric
                      </h5>
                      <p className="text-gray-700 leading-relaxed whitespace-pre-line">{generatedAssignment.gradingRubric}</p>
                    </div>
                  )}

                  {generatedAssignment.resources && (
                    <div className="mb-6">
                      <h5 className="font-semibold text-gray-900 mb-2 flex items-center">
                        <BookOpen size={18} className="mr-2 text-emerald-600" />
                        Resources
                      </h5>
                      <p className="text-gray-700 leading-relaxed whitespace-pre-line">{generatedAssignment.resources}</p>
                    </div>
                  )}

                  {generatedAssignment.tips && (
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2 flex items-center">
                        <Sparkles size={18} className="mr-2 text-emerald-600" />
                        Tips for Success
                      </h5>
                      <p className="text-gray-700 leading-relaxed whitespace-pre-line">{generatedAssignment.tips}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <motion.button 
                    className="px-8 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl hover:from-emerald-700 hover:to-teal-700 font-semibold shadow-lg flex items-center justify-center"
                    onClick={downloadAssignment}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Download size={16} className="mr-2" />
                    Download PowerPoint
                  </motion.button>
                  <motion.button 
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 font-semibold shadow-lg flex items-center justify-center"
                    onClick={downloadAsWord}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <FileText size={16} className="mr-2" />
                    Download Word
                  </motion.button>
                  <motion.button 
                    className="px-8 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium flex items-center justify-center"
                    onClick={resetGenerator}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Create Another
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default AssignmentGenerator;
