import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import PPTGenerator from '../components/dashboard/PPTGenerator';
import QuizGenerator from '../components/dashboard/QuizGenerator';
import AutoGrading from '../components/dashboard/AutoGrading';
import PlagiarismDetection from '../components/dashboard/PlagiarismDetection';
import TeacherValidation from '../components/dashboard/TeacherValidation';

const ToolPage: React.FC = () => {
  const { toolId } = useParams<{ toolId: string }>();

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toolComponents: Record<string, React.ReactNode> = {
    'ppt-generator': <PPTGenerator />,
    'quiz-generator': <QuizGenerator />,
    'auto-grading': <AutoGrading />,
    'plagiarism-detection': <PlagiarismDetection />,
    'teacher-validation': <TeacherValidation />
  };
  
  const toolNames: Record<string, string> = {
    'ppt-generator': 'AI-Powered PPT Generator',
    'quiz-generator': 'Quiz & Assignment Generator',
    'auto-grading': 'Automated Grading',
    'plagiarism-detection': 'Plagiarism & AI Content Detection',
    'teacher-validation': 'Teacher Validation System'
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-800">
            <ArrowLeft size={16} className="mr-2" />
            
          </Link>
          
          <h1 className="mt-4 text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {toolId && toolNames[toolId] ? toolNames[toolId] : 'Tool'}
          </h1>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6">
          {toolId && toolComponents[toolId] ? (
            toolComponents[toolId]
          ) : (
            <div className="text-center py-12">
              <p className="text-lg text-gray-600">Tool not found</p>
              <Link to="/" className="mt-4 inline-block px-6 py-2 bg-indigo-600 text-white rounded-md">
                Return Home
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ToolPage;