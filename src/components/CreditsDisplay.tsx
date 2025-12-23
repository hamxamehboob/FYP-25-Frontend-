import React from 'react';
import { Coins } from 'lucide-react';
import { useCredits } from '../context/CreditContext';
import { motion } from 'framer-motion';

interface CreditsDisplayProps {
  onClick?: () => void;
}

const CreditsDisplay: React.FC<CreditsDisplayProps> = ({ onClick }) => {
  const { credits, loading } = useCredits();

  if (loading) {
    return (
      <div className="flex items-center px-4 py-2 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-lg border border-amber-200">
        <div className="animate-pulse flex items-center">
          <div className="w-5 h-5 bg-amber-300 rounded-full mr-2"></div>
          <div className="w-8 h-4 bg-amber-300 rounded"></div>
        </div>
      </div>
    );
  }

  const isLow = credits < 3;
  const isZero = credits === 0;

  return (
    <motion.button
      onClick={onClick}
      className={`flex items-center px-4 py-2 rounded-lg border-2 transition-all duration-300 ${
        isZero
          ? 'bg-gradient-to-r from-red-50 to-orange-50 border-red-300 hover:from-red-100 hover:to-orange-100'
          : isLow
          ? 'bg-gradient-to-r from-orange-50 to-amber-50 border-orange-300 hover:from-orange-100 hover:to-amber-100'
          : 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-300 hover:from-amber-100 hover:to-yellow-100'
      }`}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <motion.div
        animate={isZero ? { rotate: [0, -10, 10, -10, 0] } : {}}
        transition={{ duration: 0.5, repeat: isZero ? Infinity : 0, repeatDelay: 2 }}
      >
        <Coins
          size={20}
          className={`mr-2 ${
            isZero ? 'text-red-600' : isLow ? 'text-orange-600' : 'text-amber-600'
          }`}
        />
      </motion.div>
      <span
        className={`font-bold text-sm ${
          isZero ? 'text-red-700' : isLow ? 'text-orange-700' : 'text-amber-700'
        }`}
      >
        {credits} {credits === 1 ? 'Credit' : 'Credits'}
      </span>
      {isZero && (
        <span className="ml-2 text-xs bg-red-600 text-white px-2 py-0.5 rounded-full animate-pulse">
          Buy More
        </span>
      )}
    </motion.button>
  );
};

export default CreditsDisplay;
