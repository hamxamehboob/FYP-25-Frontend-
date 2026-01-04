// src/pages/ResetPassword.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';

const ResetPassword: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setError('Invalid or missing password reset token.');
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to reset password');

      setSuccess(true);
      setTimeout(() => navigate('/auth'), 3000);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-tr from-teal-600 to-blue-600 overflow-hidden">
      {/* Background animation */}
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
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">Create New Password</h2>
          <p className="text-white/80 text-sm">Please enter and confirm your new password.</p>
        </div>

        {success ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-8"
          >
            <CheckCircle size={64} className="text-green-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Password Reset Successful!</h3>
            <p className="text-white/80 mb-6">Your password has been updated. Redirecting to login...</p>
            <button
              onClick={() => navigate('/auth')}
              className="text-white underline font-medium"
            >
              Click here if you aren't redirected
            </button>
          </motion.div>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <input
                type="password"
                placeholder="New Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-2 rounded-lg bg-white bg-opacity-20 text-white placeholder-white/70 outline-none focus:ring-2 focus:ring-white"
              />
              <input
                type="password"
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-2 rounded-lg bg-white bg-opacity-20 text-white placeholder-white/70 outline-none focus:ring-2 focus:ring-white"
              />
            </div>

            {error && (
              <div className="text-red-300 text-sm flex items-center gap-2 bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !token || !password || !confirmPassword}
              className="w-full bg-white text-teal-700 font-semibold py-2 rounded-lg shadow-md hover:bg-teal-100 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-teal-700 border-t-transparent rounded-full animate-spin" />
                  Updating...
                </>
              ) : 'Reset Password'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/auth')}
              className="w-full text-white/80 hover:text-white text-sm flex items-center justify-center gap-2"
            >
              <ArrowLeft size={16} />
              Return to Login
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default ResetPassword;
