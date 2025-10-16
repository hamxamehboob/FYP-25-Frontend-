// src/pages/Auth.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/dashboard';

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-tr from-purple-600 to-pink-600 overflow-hidden">
      {/* Background animation using morphing blobs */}
      <div className="absolute w-full h-full -z-10 overflow-hidden">
        <motion.div
          className="absolute w-96 h-96 bg-purple-400 opacity-40 rounded-full mix-blend-multiply blur-3xl animate-pulse"
          animate={{ x: [0, 100, -100, 0], y: [0, 50, -50, 0] }}
          transition={{ duration: 15, repeat: Infinity }}
        />
        <motion.div
          className="absolute w-96 h-96 bg-pink-400 opacity-40 rounded-full mix-blend-multiply blur-3xl animate-pulse top-1/2 left-1/2"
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
          {isLogin ? 'Login to Your Account' : 'Create a New Account'}
        </h2>

        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setLoading(true);
            setError('');

            try {
              await login(email, password, isLogin ? undefined : name);
              navigate(from, { replace: true });
            } catch (err: any) {
              setError(err.message || 'Authentication failed');
            } finally {
              setLoading(false);
            }
          }}
        >
          {!isLogin && (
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
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-white bg-opacity-20 text-white placeholder-white/70 outline-none focus:ring-2 focus:ring-white"
          />

          {error && (
            <div className="text-red-300 text-sm text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !email || !password || (!isLogin && !name)}
            className="w-full bg-white text-purple-700 font-semibold py-2 rounded-lg shadow-md hover:bg-purple-100 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Please wait...' : isLogin ? 'Login' : 'Signup'}
          </button>
        </form>

        <p className="text-white text-sm text-center mt-4">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="underline font-medium"
          >
            {isLogin ? 'Signup' : 'Login'}
          </button>
        </p>
      </motion.div>
    </div>
  );
};

export default Auth;
