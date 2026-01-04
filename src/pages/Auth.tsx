// src/pages/Auth.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const { login, verify } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.returnTo || (location.state as any)?.from?.pathname || '/dashboard';

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      if (isVerifying) {
        await verify(email, otp);
        navigate(from, { replace: true });
        return;
      }

      if (isForgotPassword) {
        let response;
        try {
          response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          });
        } catch (fetchErr: any) {
          throw new Error('Connection error. Please check if the server is running.');
        }

        const contentType = response.headers.get('content-type');
        let data;
        
        if (contentType && contentType.includes('application/json')) {
          data = await response.json();
        } else {
          const text = await response.text();
          console.error('Non-JSON response:', text);
          throw new Error(`Server error (${response.status}). Please check your VITE_API_URL configuration.`);
        }

        if (!response.ok) throw new Error(data.message || 'Failed to send reset link');
        setSuccessMessage(data.message);
      } else {
        const result = await login(email, password, isLogin ? undefined : name);
        if (result && result.needsVerification) {
          setIsVerifying(true);
          setSuccessMessage(result.message);
        } else if (!isLogin) {
          // If signup was successful and code was sent
          setIsVerifying(true);
          setSuccessMessage(result.message);
        } else {
          navigate(from, { replace: true });
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-tr from-teal-600 to-blue-600 overflow-hidden">
      {/* Back Button */}
      <motion.button
        onClick={() => {
          if (isVerifying) setIsVerifying(false);
          else if (isForgotPassword) setIsForgotPassword(false);
          else navigate('/');
        }}
        className="absolute top-6 left-6 flex items-center gap-2 text-white/90 hover:text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/20 transition-all duration-300 shadow-lg z-10"
        whileHover={{ scale: 1.05, x: -5 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <ArrowLeft size={20} />
        <span className="font-medium">Back</span>
      </motion.button>

      {/* Background animation using morphing blobs */}
      <div className="absolute w-full h-full -z-10 overflow-hidden">
        <motion.div
          className="absolute w-96 h-96 bg-teal-400 opacity-40 rounded-full mix-blend-multiply blur-3xl animate-pulse"
          animate={{ x: [0, 100, -100, 0], y: [0, 50, -50, 0] }}
          transition={{ duration: 15, repeat: Infinity }}
        />
        <motion.div
          className="absolute w-96 h-96 bg-blue-400 opacity-40 rounded-full mix-blend-multiply blur-3xl animate-pulse top-1/2 left-1/2"
          animate={{ x: [0, -100, 100, 0], y: [0, -50, 50, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
        />
      </div>

      <motion.div
        className="bg-white bg-opacity-10 backdrop-blur-lg border border-white/20 p-8 rounded-2xl shadow-2xl w-full max-w-md mx-4"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-white text-center mb-4">
          {isVerifying ? 'Verify Your Email' : isForgotPassword ? 'Reset Your Password' : isLogin ? 'Login to Your Account' : 'Create a New Account'}
        </h2>

        {isVerifying && (
          <p className="text-white/80 text-center text-sm mb-6">
            We've sent a 6-digit verification code to <span className="font-bold text-white">{email}</span>. Please enter it below.
          </p>
        )}

        {isForgotPassword && (
          <p className="text-white/80 text-center text-sm mb-6">
            Enter your email address and we'll send you a link to reset your password.
          </p>
        )}

        <form className="space-y-4" onSubmit={handleAuth}>
          {isVerifying ? (
            <div className="space-y-4">
              <input
                type="text"
                placeholder="6-digit code"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full px-4 py-4 text-center text-2xl font-bold tracking-[0.5em] rounded-lg bg-white bg-opacity-20 text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-white transition-all"
              />
              <p className="text-xs text-white/60 text-center">
                Didn't receive the code? <button type="button" onClick={() => handleAuth} className="underline hover:text-white">Resend</button>
              </p>
            </div>
          ) : (
            <>
              {!isLogin && !isForgotPassword && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-white bg-opacity-20 text-white placeholder-white/70 outline-none focus:ring-2 focus:ring-white"
                />
              )}

              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-white bg-opacity-20 text-white placeholder-white/70 outline-none focus:ring-2 focus:ring-white"
                disabled={isVerifying}
              />

              {!isForgotPassword && (
                <div className="space-y-1">
                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg bg-white bg-opacity-20 text-white placeholder-white/70 outline-none focus:ring-2 focus:ring-white"
                  />
                  {isLogin && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setIsForgotPassword(true)}
                        className="text-xs text-white/80 hover:text-white underline"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {error && (
            <div className="text-red-300 text-sm text-center bg-red-500/10 py-2 rounded-lg border border-red-500/20">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="text-green-300 text-sm text-center bg-green-500/10 py-2 rounded-lg border border-green-500/20">
              {successMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !email || (!isForgotPassword && !isVerifying && !password) || (isVerifying && otp.length < 6) || (!isLogin && !isForgotPassword && !isVerifying && !name)}
            className="w-full bg-white text-teal-700 font-semibold py-2 rounded-lg shadow-md hover:bg-teal-100 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Please wait...' : isVerifying ? 'Verify Code' : isForgotPassword ? 'Send Reset Link' : isLogin ? 'Login' : 'Signup'}
          </button>
        </form>

        <div className="text-white text-sm text-center mt-4 space-y-2">
          {isVerifying ? (
             <button
             onClick={() => setIsVerifying(false)}
             className="underline font-medium"
           >
             Change Email / Back
           </button>
          ) : isForgotPassword ? (
            <button
              onClick={() => setIsForgotPassword(false)}
              className="underline font-medium"
            >
              Back to Login
            </button>
          ) : (
            <p>
              {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="underline font-medium"
              >
                {isLogin ? 'Signup' : 'Login'}
              </button>
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;
