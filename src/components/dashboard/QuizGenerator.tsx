import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileQuestion, PenLine, ChevronsUpDown, Plus, List, Settings, Trash2, Sparkles, Target, Clock, Users } from 'lucide-react';

const QuizGenerator: React.FC = () => {
  const [questionType, setQuestionType] = useState('multiple-choice');
  const [difficultyLevel, setDifficultyLevel] = useState('medium');
  const [numberOfQuestions, setNumberOfQuestions] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleGenerate = () => {
    setIsGenerating(true);
    setProgress(0);
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsGenerating(false);
          setIsComplete(true);
          return 100;
        }
        return prev + 8;
      });
    }, 300);
  };

  const resetGenerator = () => {
    setIsComplete(false);
    setProgress(0);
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
              <h1 className="text-3xl font-bold">Quiz & Assignment Generator</h1>
              <p className="text-white/90 mt-1">Create customized quizzes, tests and assignments with AI assistance</p>
            </div>
          </div>
        </div>
        
        <div className="p-8">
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
                        <select className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300">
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
                        
                        <motion.button 
                          className="mt-8 px-6 py-3 border-2 border-dashed border-gray-400 rounded-xl text-gray-600 flex items-center mx-auto hover:bg-gray-100 hover:border-gray-500 transition-all duration-300"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Plus size={18} className="mr-2" />
                          Add Custom Question
                        </motion.button>
                      </div>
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
                        {[
                          { id: 'include-answers', label: 'Include answer key', icon: FileQuestion },
                          { id: 'include-explanations', label: 'Include explanations', icon: PenLine },
                          { id: 'student-version', label: 'Create student version', icon: Users },
                          { id: 'time-limits', label: 'Add time limits', icon: Clock }
                        ].map((option, index) => (
                          <motion.div
                            key={option.id}
                            className="flex items-center p-3 bg-white rounded-lg hover:bg-blue-50 transition-all duration-300"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 + (index * 0.1) }}
                            whileHover={{ scale: 1.02 }}
                          >
                            <input type="checkbox" id={option.id} checked className="mr-3 w-5 h-5 text-blue-500" />
                            <option.icon size={16} className="text-blue-500 mr-2" />
                            <label htmlFor={option.id} className="font-medium text-gray-700">{option.label}</label>
                          </motion.div>
                        ))}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <motion.button 
                          className="p-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 hover:border-gray-400 flex items-center justify-center font-medium transition-all duration-300"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          Export as PDF
                        </motion.button>
                        <motion.button 
                          className="p-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 hover:border-gray-400 flex items-center justify-center font-medium transition-all duration-300"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          Export as DOCX
                        </motion.button>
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
            ) : (
              <motion.div
                key="complete"
                className="text-center py-16"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5 }}
              >
                <motion.div 
                  className="w-24 h-24 rounded-full bg-gradient-to-r from-green-100 to-emerald-100 flex items-center justify-center mx-auto mb-8"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                >
                  <FileQuestion size={48} className="text-green-600" />
                </motion.div>
                <h4 className="text-2xl font-bold text-gray-900 mb-4">Quiz Generated Successfully!</h4>
                <p className="text-gray-600 mb-8 text-lg">Your customized quiz with {numberOfQuestions} questions is ready.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto mb-8">
                  <motion.div
                    className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <div className="text-2xl font-bold text-blue-600 mb-1">{numberOfQuestions}</div>
                    <div className="text-sm text-blue-700">Questions</div>
                  </motion.div>
                  <motion.div
                    className="p-4 bg-gradient-to-r from-cyan-50 to-teal-50 rounded-xl border border-cyan-200"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <div className="text-2xl font-bold text-cyan-600 mb-1">{difficultyLevel}</div>
                    <div className="text-sm text-cyan-700">Difficulty</div>
                  </motion.div>
                  <motion.div
                    className="p-4 bg-gradient-to-r from-teal-50 to-green-50 rounded-xl border border-teal-200"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <div className="text-2xl font-bold text-teal-600 mb-1">15-20</div>
                    <div className="text-sm text-teal-700">Minutes</div>
                  </motion.div>
                </div>
                
                <div className="flex justify-center space-x-4">
                  <motion.button 
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 font-semibold shadow-lg flex items-center"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <List size={16} className="mr-2" />
                    Preview Questions
                  </motion.button>
                  <motion.button 
                    className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 font-semibold shadow-lg flex items-center"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <FileQuestion size={16} className="mr-2" />
                    Download Quiz
                  </motion.button>
                </div>
                
                <motion.button 
                  className="mt-6 text-gray-600 hover:text-gray-800 underline font-medium"
                  onClick={resetGenerator}
                  whileHover={{ scale: 1.05 }}
                >
                  Create Another Quiz
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default QuizGenerator;

