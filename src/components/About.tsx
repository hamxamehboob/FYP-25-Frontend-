import { motion } from 'framer-motion';
import { Lightbulb, Clock, Smartphone, Award, Users, Target, Zap, Shield } from 'lucide-react';

const AboutSection = () => {
  const features = [
    {
      icon: <Lightbulb size={28} className="text-indigo-600" />,
      title: 'AI-Powered Efficiency',
      description: 'Advanced AI models automate routine tasks allowing teachers to focus on what matters most - teaching.',
      gradient: 'from-indigo-500 to-purple-600'
    },
    {
      icon: <Clock size={28} className="text-purple-600" />,
      title: 'Save Valuable Time',
      description: 'Reduce hours spent on creating materials, grading, and administrative work with smart automation.',
      gradient: 'from-purple-500 to-pink-600'
    },
    {
      icon: <Smartphone size={28} className="text-pink-600" />,
      title: 'Access Anywhere',
      description: 'Available on both web and mobile platforms for seamless integration into your teaching workflow.',
      gradient: 'from-pink-500 to-rose-600'
    },
    {
      icon: <Award size={28} className="text-indigo-600" />,
      title: 'Enhance Education Quality',
      description: 'Tools designed to not just save time, but to improve the overall educational experience for all.',
      gradient: 'from-rose-500 to-indigo-600'
    },
  ];

  const stats = [
    { icon: Users, number: '10,000+', label: 'Active Teachers', color: 'text-indigo-600' },
    { icon: Target, number: '500K+', label: 'Tasks Automated', color: 'text-purple-600' },
    { icon: Zap, number: '85%', label: 'Time Reduction', color: 'text-pink-600' },
    { icon: Shield, number: '99.9%', label: 'Uptime', color: 'text-indigo-600' }
  ];

  return (
    <section id="about" className="py-20 lg:py-32 relative overflow-hidden">
      {/* Enhanced Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-white via-indigo-50/50 to-purple-50/30 z-0" />
      <div className="absolute inset-0 opacity-40">
        <div className="absolute top-0 left-0 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse" />
        <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000" />
        <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000" />
      </div>
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col xl:flex-row items-center gap-16">
          
          {/* Enhanced Left Column - Text */}
          <motion.div 
            className="w-full xl:w-1/2"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true, amount: 0.3 }}
          >
            {/* Section Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              viewport={{ once: true }}
              className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-indigo-100 to-purple-100 border border-indigo-200 mb-6"
            >
              <Award size={16} className="text-indigo-600 mr-2" />
              <span className="text-sm font-medium text-indigo-800">About Our Platform</span>
            </motion.div>

            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-8 text-slate-800 leading-tight">
              About{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
                Smart-Teach-AI
              </span>
            </h2>
            
            <div className="h-1 w-24 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-600 mb-8 rounded-full"></div>
            
            <div className="space-y-6 text-lg text-slate-700 leading-relaxed">
              <p>
                Smart-Teach-AI is a revolutionary AI-driven platform designed to transform the educational landscape by 
                automating key teaching tasks and making education more efficient, engaging, and accessible for educators worldwide.
              </p>
              <p>
                Our comprehensive suite of tools leverages cutting-edge artificial intelligence to streamline routine processes, 
                allowing teachers to focus on what they do best - inspiring and educating students. From automated grading to 
                intelligent content creation, we're reshaping the future of education.
              </p>
              <p>
                Available across web and mobile platforms, Smart-Teach-AI integrates seamlessly into existing workflows, 
                providing educators with powerful tools that enhance productivity and improve educational outcomes for students globally.
              </p>
            </div>

            {/* Enhanced Stats Grid */}
            <motion.div 
              className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-12"
              variants={{
                hidden: { opacity: 0 },
                show: {
                  opacity: 1,
                  transition: { staggerChildren: 0.1 }
                }
              }}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
            >
              {stats.map((stat, index) => (
                <motion.div 
                  key={index}
                  className="text-center group cursor-pointer"
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
                  }}
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="flex justify-center mb-3">
                    <div className="p-3 rounded-xl bg-gradient-to-r from-indigo-100 to-purple-100 group-hover:from-indigo-200 group-hover:to-purple-200 transition-colors">
                      <stat.icon size={24} className={stat.color} />
                    </div>
                  </div>
                  <div className="text-2xl lg:text-3xl font-bold text-slate-800 mb-1">{stat.number}</div>
                  <div className="text-sm text-slate-600">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
          
          {/* Enhanced Right Column - Visual */}
          <motion.div 
            className="w-full xl:w-1/2"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true, amount: 0.3 }}
          >
            <div className="relative">
              {/* Main Image Container */}
              <div className="relative bg-white rounded-3xl shadow-2xl overflow-hidden transform rotate-2 hover:rotate-0 transition-transform duration-500">
                <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-600"></div>
                <div className="p-2">
                  <img 
                    src="https://images.pexels.com/photos/4260477/pexels-photo-4260477.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" 
                    alt="Teacher using Smart-Teach-AI" 
                    className="w-full h-80 lg:h-96 object-cover rounded-2xl"
                  />
                </div>
              </div>
              
              {/* Enhanced Floating Elements */}
              <motion.div 
                className="absolute -bottom-8 -left-8 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-6 rounded-2xl shadow-2xl max-w-xs"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, repeatType: "reverse" }}
              >
                <div className="flex items-center mb-2">
                  <Users size={20} className="mr-2" />
                  <span className="font-bold text-lg">10,000+</span>
                </div>
                <p className="text-sm opacity-90">Trusted by Teachers Worldwide</p>
              </motion.div>
              
              <motion.div 
                className="absolute -top-6 -right-6 bg-gradient-to-r from-pink-500 to-rose-500 text-white p-6 rounded-2xl shadow-xl"
                animate={{ rotate: [0, 5, 0] }}
                transition={{ duration: 6, repeat: Infinity, repeatType: "reverse" }}
              >
                <Award size={32} />
              </motion.div>

              {/* Background Decorative Elements */}
              <div className="absolute -top-12 -left-12 w-24 h-24 rounded-full bg-purple-200 opacity-60 blur-xl"></div>
              <div className="absolute -bottom-12 -right-12 w-32 h-32 rounded-full bg-indigo-200 opacity-60 blur-xl"></div>
            </div>

            {/* Enhanced Features Grid */}
            <motion.div 
              className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-16"
              variants={{
                hidden: { opacity: 0 },
                show: {
                  opacity: 1,
                                    transition: { staggerChildren: 0.15 }
                }
              }}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
            >
              {features.map((feature, index) => (
                <motion.div 
                  key={index}
                  className="group relative bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-white/20"
                  variants={{
                    hidden: { opacity: 0, y: 30 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.6 } }
                  }}
                  whileHover={{ y: -5, scale: 1.02 }}
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300`} />
                  <div className="relative z-10">
                    <div className="flex items-center mb-4">
                      <div className="p-3 rounded-xl bg-gradient-to-r from-indigo-100 to-purple-100 group-hover:from-indigo-200 group-hover:to-purple-200 transition-colors">
                        {feature.icon}
                      </div>
                    </div>
                    <h3 className="font-bold text-slate-900 mb-3 text-lg">{feature.title}</h3>
                    <p className="text-slate-600 leading-relaxed">{feature.description}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;

