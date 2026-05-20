import React, { useState } from 'react';
import { ShieldCheck, User, Sparkles, AlertCircle, KeyRound, ArrowRight, Lock, Check, Chrome, Facebook, Instagram, Twitter, Linkedin } from 'lucide-react';
import { ClientProfile } from '../types';

interface AdminClientAuthProps {
  onLogin: (role: 'admin' | 'client', clientId?: string, name?: string) => void;
  clients: ClientProfile[];
}

export default function AdminClientAuth({ onLogin, clients }: AdminClientAuthProps) {
  const [authRole, setAuthRole] = useState<'admin' | 'client'>('admin');
  
  // Custom username/mobile/email and password inputs
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const email = identifier.trim().toLowerCase();

    if (!identifier.trim()) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsLoading(true);

    // Validate based on the strict credentials provided
    setTimeout(() => {
      setIsLoading(false);
      
      if (authRole === 'admin') {
        if (email === 'admin@email.com' && password === 'Admin@123') {
          setLoginSuccess(true);
          setTimeout(() => {
            onLogin('admin', undefined, 'System Administrator');
          }, 800);
        } else {
          setErrorMessage('Invalid Administrator credentials. Please use admin@email.com with the correct password.');
        }
      } else {
        if (email === 'client@email.com' && password === 'Client@123') {
          setLoginSuccess(true);
          setTimeout(() => {
            // Automatically map client login to the first standard brand account (Gourmet Pizza Co.)
            const clientObj = clients[0] || { id: 'pizza-gourmet', name: 'Gourmet Pizza Co.' };
            onLogin('client', clientObj.id, clientObj.name);
          }, 800);
        } else {
          setErrorMessage('Invalid Client Partner credentials. Please use client@email.com with the correct password, or continue with a Social Login.');
        }
      }
    }, 1050);
  };

  const handleOAuthLogin = (platform: 'google' | 'facebook' | 'instagram' | 'twitter' | 'linkedin') => {
    setIsLoading(true);
    setErrorMessage('');
    setTimeout(() => {
      setIsLoading(false);
      setLoginSuccess(true);
      
      setTimeout(() => {
        if (authRole === 'admin') {
          onLogin('admin', undefined, `Oauth Admin (${platform})`);
        } else {
          const clientObj = clients[0] || { id: 'pizza-gourmet', name: 'Gourmet Pizza Co.' };
          onLogin('client', clientObj.id, `${clientObj.name} [OAuth: ${platform}]`);
        }
      }, 700);
    }, 900);
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-8 transition-all duration-300">
      <div className="w-full max-w-md bg-slate-900 border border-slate-805 rounded-3xl shadow-2xl p-6 md:p-8 space-y-6 relative overflow-hidden">
        {/* Decorative top strip */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400" />
        
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-indigo-600/10 border border-indigo-505/30 rounded-2xl flex items-center justify-center text-indigo-400 mb-2">
            <Lock className="w-5 h-5 text-indigo-500" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-100 tracking-tight font-display">
            Secure Member Gateways
          </h2>
          <p className="text-xs text-slate-400">
            Sign in to access your Social Handle CRM dashboard, client directories, and platform configurations
          </p>
        </div>

        {/* Auth Role Selectors */}
        <div className="grid grid-cols-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-850">
          <button
            type="button"
            onClick={() => {
              setAuthRole('admin');
              setErrorMessage('');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer ${
              authRole === 'admin'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Administrator</span>
          </button>
          
          <button
            type="button"
            onClick={() => {
              setAuthRole('client');
              setErrorMessage('');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer ${
              authRole === 'client'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Client Partner</span>
          </button>
        </div>

        {/* Main login Form */}
        {loginSuccess ? (
          <div className="py-8 text-center space-y-3 animate-fade-in">
            <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center text-emerald-400 mx-auto">
              <Check className="w-7 h-7" />
            </div>
            <p className="text-sm font-bold text-emerald-400">Verification Successful!</p>
            <p className="text-xs text-slate-400">Opening secure OMS publisher pipeline node...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-405 text-red-400 rounded-xl text-xs flex items-center gap-2 animate-pulse">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-1.5 font-mono">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  placeholder={authRole === 'admin' ? 'admin@email.com' : 'client@email.com'}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                />
                <User className="absolute left-3 top-3.5 w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-1.5 font-mono">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                />
                <KeyRound className="absolute left-3 top-3.5 w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl text-xs cursor-pointer select-none transition flex items-center justify-center gap-2 uppercase tracking-wide shadow-md"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In To Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Divider & Social continue with options */}
        {!loginSuccess && (
          <div className="space-y-4 pt-4 border-t border-slate-850">
            <div className="relative flex items-center justify-center">
              <div className="absolute w-full border-t border-slate-800" />
              <span className="relative px-3 bg-slate-900 text-[10px] text-slate-500 uppercase tracking-widest font-mono">
                or continue with
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <button
                type="button"
                onClick={() => handleOAuthLogin('google')}
                className="py-2.5 px-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl flex flex-col items-center justify-center gap-1 text-[9px] font-bold transition cursor-pointer select-none"
              >
                <Chrome className="w-4 h-4 text-red-400 shrink-0" />
                <span>Google</span>
              </button>
              
              <button
                type="button"
                onClick={() => handleOAuthLogin('facebook')}
                className="py-2.5 px-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl flex flex-col items-center justify-center gap-1 text-[9px] font-bold transition cursor-pointer select-none"
              >
                <Facebook className="w-4 h-4 text-blue-500 shrink-0" />
                <span>Facebook</span>
              </button>

              <button
                type="button"
                onClick={() => handleOAuthLogin('instagram')}
                className="py-2.5 px-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl flex flex-col items-center justify-center gap-1 text-[9px] font-bold transition cursor-pointer select-none"
              >
                <Instagram className="w-4 h-4 text-pink-500 shrink-0" />
                <span>Instagram</span>
              </button>

              <button
                type="button"
                onClick={() => handleOAuthLogin('twitter')}
                className="py-2.5 px-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl flex flex-col items-center justify-center gap-1 text-[9px] font-bold transition cursor-pointer select-none"
              >
                <Twitter className="w-4 h-4 text-sky-450 shrink-0" />
                <span>Twitter (X)</span>
              </button>

              <button
                type="button"
                onClick={() => handleOAuthLogin('linkedin')}
                className="py-2.5 px-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl flex flex-col items-center justify-center gap-1 text-[9px] font-bold transition cursor-pointer select-none col-span-2 sm:col-span-1"
              >
                <Linkedin className="w-4 h-4 text-blue-400 shrink-0" />
                <span>LinkedIn</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
