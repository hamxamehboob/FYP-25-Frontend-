import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Zap } from 'lucide-react';

interface Tool {
  id: string;
  title: string | null;
  description: string;
  icon: React.ReactNode;
  color: string;
  position: string | null;
  features?: string[];
  status?: 'new' | 'popular' | 'updated';
}

interface ToolCardProps {
  tool: Tool;
  isActive: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClick?: () => void;
}

const ToolCard = ({ tool, isActive, onMouseEnter, onMouseLeave, onClick }: ToolCardProps) => {
  const isRight = tool.position === 'right';
  
  return (
    <motion.div
      id={tool.id}
      className={`flex flex-col ${isRight ? 'md:flex-row' : 'md:flex-row-reverse'} items-center gap-8 md:gap-16 relative`}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      viewport={{ once: true, amount: 0.3 }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Enhanced Image/Visualization Side */}
      <div className="w-full md:w-1/2 relative">
        <motion.div 
          className="relative mx-auto group cursor-pointer"
          animate={
            isActive ? { scale: 1.05, y: -10 } : { scale: 1, y: 0 }
          }
          transition={{ duration: 0.5, type: "spring", stiffness: 300 }}
          onClick={onClick}
        >
          {/* Status Badge */}
          {tool.status && (
            <motion.div
              className={`absolute -top-3 ${isRight ? '-left-3' : '-right-3'} z-20 px-3 py-1 rounded-full text-xs font-semibold ${
                tool.status === 'new' ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' :
                tool.status === 'popular' ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white' :
                'bg-gradient-to-r from-blue-500 to-indigo-500 text-white'
              } shadow-lg`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 400 }}
            >
              {tool.status.toUpperCase()}
            </motion.div>
          )}

          {/* Main Card */}
          <div className={`relative bg-gradient-to-br ${tool.color} rounded-3xl overflow-hidden shadow-xl aspect-video group-hover:shadow-2xl transition-all duration-500`}>
            {/* Animated Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 left-0 w-full h-full">
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 bg-white rounded-full"
                    style={{
                      left: `${Math.random() * 100}%`,
                      top: `${Math.random() * 100}%`,
                    }}
                    animate={{
                      opacity: [0.3, 1, 0.3],
                      scale: [1, 1.5, 1],
                    }}
                    transition={{
                      duration: 2 + Math.random() * 2,
                      repeat: Infinity,
                      delay: Math.random() * 2
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-black/20 via-transparent to-black/30" />
            
            {/* Content */}
            <div className="h-full w-full flex items-center justify-center p-8 relative z-10">
              <motion.div 
                className="text-white text-center"
                animate={
                  isActive 
                    ? { 
                        rotate: [0, 5, -5, 0], 
                        scale: [1, 1.1, 1],
                        y: [0, -5, 0]
                      } 
                    : {}
                }
                transition={{ duration: 0.8, ease: "easeInOut" }}
              >
                <motion.div 
                  className="mx-auto bg-white/20 backdrop-blur-sm rounded-2xl p-6 mb-4 border border-white/30"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  <div className="h-16 w-16 md:h-20 md:w-20 text-white mx-auto">
                    {tool.icon}
                  </div>
                </motion.div>
                
                {/* Tool Features Preview */}
                {tool.features && (
                  <motion.div
                    className="space-y-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isActive ? 1 : 0.7 }}
                    transition={{ duration: 0.3 }}
                  >
                    {tool.features.slice(0, 2).map((feature, index) => (
                      <div key={index} className="flex items-center justify-center text-xs text-white/80">
                        <Zap size={10} className="mr-1" />
                        {feature}
                      </div>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            </div>
            
            {/* Animated Floating Elements */}
            <motion.div
              animate={{
                opacity: [0.2, 0.5, 0.2],
                scale: [1, 1.3, 1],
                rotate: [0, 180, 360]
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute top-1/4 left-1/4 h-16 w-16 rounded-full bg-white/10 backdrop-blur-sm"
            />
            <motion.div
              animate={{
                opacity: [0.1, 0.3, 0.1],
                scale: [1, 1.5, 1],
                rotate: [360, 180, 0]
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1
              }}
              className="absolute bottom-1/4 right-1/4 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm"
            />
          </div>
          
          {/* Enhanced Floating Decorative Elements */}
          <motion.div 
            className={`absolute top-0 ${isRight ? '-left-6' : '-right-6'} h-10 w-10 rounded-2xl bg-gradient-to-r from-purple-400 to-pink-400 shadow-lg`}
            animate={{
              y: [0, -10, 0],
              rotate: [0, 10, 0]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className={`absolute bottom-6 ${isRight ? '-right-4' : '-left-4'} h-8 w-8 rounded-xl bg-gradient-to-r from-indigo-400 to-blue-400 shadow-lg`}
            animate={{
              y: [0, 10, 0],
              rotate: [0, -10, 0]
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
          />
        </motion.div>
      </div>
      
      {/* Enhanced Content Side */}
      <div className="w-full md:w-1/2">
        <motion.div 
          className="max-w-lg mx-auto"
          animate={
            isActive ? { x: isRight ? -10 : 10, y: -5 } : { x: 0, y: 0 }
          }
          transition={{ duration: 0.5, type: "spring", stiffness: 300 }}
        >
          {/* Enhanced Title with Icon */}
          <div className="flex items-center mb-4">
            <Sparkles size={20} className="text-yellow-500 mr-2" />
            <span className="text-sm font-semibold text-indigo-600 uppercase tracking-wider">AI-Powered</span>
          </div>
          
          <h3 className="text-3xl md:text-4xl font-bold mb-4 text-slate-800 leading-tight">
            {tool.title}
          </h3>
          
          {/* Enhanced Gradient Line */}
          <motion.div 
            className={`h-1 bg-gradient-to-r ${tool.color} mb-6 rounded-full`}
            initial={{ width: 0 }}
            whileInView={{ width: "4rem" }}
            transition={{ duration: 0.8, delay: 0.3 }}
            viewport={{ once: true }}
          />
          
          <p className="text-lg text-slate-600 mb-8 leading-relaxed">
            {tool.description}
          </p>

          {/* Enhanced Features List */}
          {tool.features && (
            <motion.div 
              className="mb-8"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              viewport={{ once: true }}
            >
              <h4 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wider">Key Features</h4>
              <div className="space-y-2">
                {tool.features.map((feature, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center text-slate-600"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + (index * 0.1) }}
                    viewport={{ once: true }}
                  >
                    <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${tool.color} mr-3`} />
                    {feature}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Enhanced Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <motion.button
              className={`px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r ${tool.color} shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group`}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClick}
            >
              <span>Try Now</span>
              <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform duration-300" />
            </motion.button>
            
            <motion.button
              className="px-6 py-3 rounded-xl font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all duration-300 flex items-center justify-center"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              Learn More
            </motion.button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ToolCard;
