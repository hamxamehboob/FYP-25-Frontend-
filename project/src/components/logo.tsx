import { Brain } from 'lucide-react';
import { motion } from 'framer-motion';

interface LogoProps {
  className?: string;
  dark?: boolean;
}

const Logo = ({ className = 'h-8 w-auto', dark = false }: LogoProps) => {
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <motion.div
        whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.1 }}
        transition={{ duration: 0.5 }}
        className={`rounded-lg p-1.5 bg-gradient-to-br ${
          dark 
            ? 'from-indigo-400 to-purple-500' 
            : 'from-indigo-500 to-purple-600'
        }`}
      >
        <Brain 
          className="text-white" 
          strokeWidth={2.5} 
          size={24}
        />
      </motion.div>
      <div className="font-bold text-xl">
        <span className={dark ? 'text-black' : 'text-slate-800'}></span>
        <span className={`bg-clip-text text-transparent bg-gradient-to-r ${
          dark 
            ? 'from-indigo-400 to-pink-400' 
            : 'from-indigo-500 to-pink-500'
        }`}>Smart-Teach-AI</span>
      </div>
    </div>
  );
};

export default Logo;