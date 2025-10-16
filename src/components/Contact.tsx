import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MessageSquare, User, Phone, Send, MapPin, Clock, Globe, CheckCircle } from 'lucide-react';

const ContactSection = () => {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormState((prev) => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      
      setTimeout(() => {
        setIsSubmitted(false);
        setFormState({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: ''
        });
      }, 4000);
    }, 2000);
  };

  const contactInfo = [
    {
      icon: <Mail size={24} className="text-white" />,
      title: 'Email Us',
      content: 'support@smart-teach-ai.com',
      subContent: 'We reply within 24 hours',
      gradient: 'from-indigo-500 to-purple-600'
    },
    {
      icon: <Phone size={24} className="text-white" />,
      title: 'Call Us',
      content: '+1 (555) 123-4567',
      subContent: 'Mon-Fri, 9AM-6PM EST',
      gradient: 'from-purple-500 to-pink-600'
    },
    {
      icon: <MapPin size={24} className="text-white" />,
      title: 'Visit Us',
      content: '123 Education Ave',
      subContent: 'San Francisco, CA 94102',
      gradient: 'from-pink-500 to-rose-600'
    },
    {
      icon: <Globe size={24} className="text-white" />,
      title: 'Global Support',
      content: '24/7 Online Help',
      subContent: 'Available worldwide',
      gradient: 'from-rose-500 to-indigo-600'
    }
  ];
  
  return (
    <section id="contact" className="py-20 lg:py-32 relative overflow-hidden">
      {/* Enhanced Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-purple-50 z-0" />
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000" />
      </div>
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Enhanced Header */}
        <div className="text-center max-w-4xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            {/* Section Badge */}
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-indigo-100 to-purple-100 border border-indigo-200 mb-6">
              <MessageSquare size={16} className="text-indigo-600 mr-2" />
              <span className="text-sm font-medium text-indigo-800">Get In Touch</span>
            </div>

            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-8 text-slate-800 leading-tight">
              Let's Start a{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
                Conversation
              </span>
            </h2>
            <div className="h-1 w-24 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-600 mx-auto mb-8 rounded-full"></div>
            <p className="text-xl text-slate-600 leading-relaxed">
              Have questions about Smart-Teach-AI? We're here to help! Reach out to our team for support, 
              feedback, or partnership opportunities. Let's transform education together.
            </p>
          </motion.div>
        </div>

        {/* Contact Info Cards */}
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
        >
          {contactInfo.map((info, index) => (
            <motion.div
              key={index}
              className="group relative bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300"
              whileHover={{ y: -5, scale: 1.02 }}
            >
              <div className={`absolute inset-0 bg-gradient-to-r ${info.gradient} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300`} />
              <div className="relative z-10">
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-r ${info.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  {info.icon}
                </div>
                <h3 className="font-bold text-slate-800 mb-2">{info.title}</h3>
                <p className="text-slate-700 font-medium mb-1">{info.content}</p>
                <p className="text-sm text-slate-500">{info.subContent}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
        
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row bg-white rounded-3xl shadow-2xl overflow-hidden">
            
            {/* Enhanced Info Panel */}
            <div className="w-full lg:w-2/5 bg-gradient-to-br from-indigo-600 via-purple-700 to-pink-700 p-8 lg:p-12 text-white relative overflow-hidden">
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full transform translate-x-32 -translate-y-32" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full transform -translate-x-24 translate-y-24" />
              </div>
              
              <div className="relative z-10 h-full flex flex-col">
                <div className="mb-8">
                  <h3 className="text-3xl font-bold mb-4">Contact Information</h3>
                  <p className="text-indigo-100 text-lg">
                    Ready to revolutionize your teaching experience? We're just a message away.
                  </p>
                </div>
                
                <div className="space-y-8 mb-auto">
                  <motion.div 
                    className="flex items-start space-x-4"
                    whileHover={{ x: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <div className="bg-white/20 rounded-full p-3 backdrop-blur-sm">
                      <Mail size={24} className="text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">Email Support</h4>
                      <p className="text-indigo-100 mt-1">support@smart-teach-ai.com</p>
                      <p className="text-indigo-200 text-sm mt-1">Response within 24 hours</p>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    className="flex items-start space-x-4"
                    whileHover={{ x: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <div className="bg-white/20 rounded-full p-3 backdrop-blur-sm">
                      <Phone size={24} className="text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">Phone Support</h4>
                      <p className="text-indigo-100 mt-1">+1 (555) 123-4567</p>
                      <p className="text-indigo-200 text-sm mt-1">Available during business hours</p>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    className="flex items-start space-x-4"
                    whileHover={{ x: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <div className="bg-white/20 rounded-full p-3 backdrop-blur-sm">
                      <Clock size={24} className="text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">Support Hours</h4>
                      <p className="text-indigo-100 mt-1">Monday - Friday</p>
                      <p className="text-indigo-200 text-sm mt-1">9:00 AM - 6:00 PM EST</p>
                    </div>
                  </motion.div>
                </div>
                
                {/* Enhanced CTA */}
                <div className="mt-12 p-6 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20">
                  <h4 className="font-bold text-lg mb-2">Quick Response Guarantee</h4>
                  <p className="text-indigo-100 text-sm leading-relaxed">
                    We prioritize educator support and aim to respond to all inquiries within 24 hours during business days. 
                    For urgent matters, please call our support line.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Enhanced Contact Form */}
            <div className="w-full lg:w-3/5 p-8 lg:p-12">
              <motion.form 
                onSubmit={handleSubmit}
                className="space-y-8"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                viewport={{ once: true }}
              >
                {isSubmitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 text-green-800 px-8 py-12 rounded-2xl flex flex-col items-center text-center"
                  >
                    <div className="bg-green-100 p-4 rounded-full mb-6">
                      <CheckCircle size={32} className="text-green-600" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4">Message Sent Successfully!</h3>
                    <p className="text-lg">Thank you for contacting Smart-Teach-AI. Our team will get back to you within 24 hours.</p>
                  </motion.div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                          Full Name *
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                            <User size={20} className="text-gray-400" />
                          </div>
                          <input
                            type="text"
                            id="name"
                            name="name"
                            value={formState.name}
                            onChange={handleChange}
                            required
                            className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 bg-gray-50 focus:bg-white"
                            placeholder="Enter your full name"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                          Email Address *
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                            <Mail size={20} className="text-gray-400" />
                          </div>
                          <input
                            type="email"
                            id="email"
                            name="email"
                            value={formState.email}
                            onChange={handleChange}
                            required
                            className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 bg-gray-50 focus:bg-white"
                            placeholder="your@email.com"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">
                          Phone Number
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                            <Phone size={20} className="text-gray-400" />
                          </div>
                          <input
                            type="tel"
                            id="phone"
                            name="phone"
                            value={formState.phone}
                            onChange={handleChange}
                            className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 bg-gray-50 focus:bg-white"
                            placeholder="+1 (555) 123-4567"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="subject" className="block text-sm font-semibold text-gray-700 mb-2">
                          Subject *
                        </label>
                        <select
                          id="subject"
                          name="subject"
                          value={formState.subject}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 bg-gray-50 focus:bg-white"
                        >
                          <option value="">Select a subject</option>
                          <option value="general">General Inquiry</option>
                          <option value="support">Technical Support</option>
                          <option value="partnership">Partnership</option>
                          <option value="feedback">Feedback</option>
                          <option value="demo">Request Demo</option>
                        </select>
                      </div>
                    </div>
                    
                    <div>
                      <label htmlFor="message" className="block text-sm font-semibold text-gray-700 mb-2">
                        Your Message *
                      </label>
                      <div className="relative">
                        <div className="absolute top-4 left-4 pointer-events-none">
                          <MessageSquare size={20} className="text-gray-400" />
                        </div>
                        <textarea
                          id="message"
                          name="message"
                          value={formState.message}
                          onChange={handleChange}
                          required
                          rows={6}
                          className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 bg-gray-50 focus:bg-white resize-none"
                          placeholder="Tell us how we can help you..."
                        />
                      </div>
                    </div>
                    
                    <div>
                      <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        className={`w-full flex items-center justify-center px-8 py-4 border border-transparent text-lg font-semibold rounded-xl shadow-lg text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/50 transition-all duration-300 ${
                          isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-xl hover:scale-[1.02]'
                        }`}
                        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                        whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                      >
                        {isSubmitting ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Sending Message...
                          </>
                        ) : (
                          <>
                            <Send size={24} className="mr-3" />
                            Send Message
                          </>
                        )}
                      </motion.button>
                    </div>

                    <div className="text-center">
                      <p className="text-sm text-gray-500">
                        By submitting this form, you agree to our{' '}
                        <a href="#" className="text-indigo-600 hover:text-indigo-800 font-medium">Privacy Policy</a>
                        {' '}and{' '}
                        <a href="#" className="text-indigo-600 hover:text-indigo-800 font-medium">Terms of Service</a>.
                      </p>
                    </div>
                  </>
                )}
              </motion.form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;

