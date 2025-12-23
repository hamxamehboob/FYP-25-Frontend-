import React from 'react';
import { AlertCircle, Coins } from 'lucide-react';
import { motion } from 'framer-motion';

interface InsufficientCreditsErrorProps {
  onPurchase: () => void;
}

const InsufficientCreditsError: React.FC<InsufficientCreditsErrorProps> = ({ onPurchase }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
    >
      <motion.div
        initial={{ y: 50 }}
        animate={{ y: 0 }}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8"
      >
        <div className="text-center">
          <motion.div
            animate={{ rotate: [0, -10, 10, -10, 0] }}
            transition={{ duration: 0.5, repeat: 2 }}
            className="inline-block p-4 bg-red-100 rounded-full mb-4"
          >
            <AlertCircle size={48} className="text-red-600" />
          </motion.div>
          
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Insufficient Credits</h2>
          <p className="text-gray-600 mb-6">
            You don't have enough credits to use this tool. Purchase more credits to continue.
          </p>

          <div className="space-y-3">
            <motion.button
              onClick={onPurchase}
              className="w-full px-6 py-3 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-xl font-semibold shadow-lg hover:from-teal-700 hover:to-cyan-700 transition-all duration-300 flex items-center justify-center"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Coins size={20} className="mr-2" />
              Purchase Credits
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default InsufficientCreditsError;
