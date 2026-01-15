
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import Logo from './Logo';

interface LoginProps {
  onLogin: (user: User) => void;
  firebaseConfig: any;
}

const Login: React.FC<LoginProps> = ({ onLogin, firebaseConfig }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('+880');
  const [view, setView] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const savedEmail = localStorage.getItem('remembered_email');
    if (savedEmail) setEmail(savedEmail);
  }, []);

  const handleGuestLogin = () => {
    onLogin({
      id: 'guest_' + Math.random().toString(36).substr(2, 5),
      email: 'guest@ark.com',
      fullName: 'Guest User',
      role: UserRole.GUEST,
      isLoggedIn: true,
      kycStatus: 'PENDING',
      language: 'EN',
      preferredCurrency: 'BDT',
      mobile: '',
      countryCode: '',
      age: '0',
      profession: 'Guest',
      gender: 'N/A'
    });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsProcessing(true);
    const norm = email.toLowerCase().trim();

    try {
      // 1. In a real environment, you'd use the Firebase Auth SDK: 
      // await createUserWithEmailAndPassword(auth, email, password)
      
      const userId = 'u_' + Math.random().toString(36).substr(2, 9);
      const newUser: User = {
        id: userId,
        email: norm,
        fullName,
        mobile,
        password, // Store for local sync mock
        role: UserRole.USER,
        kycStatus: 'VERIFIED',
        language: 'EN',
        preferredCurrency: 'BDT',
        isLoggedIn: true,
        countryCode: '+880',
        age: '25',
        gender: 'Not Specified',
        profession: 'Professional',
        address: 'Bangladesh'
      };

      // Push profile to Firebase Firestore
      await fetch(`https://${firebaseConfig.projectId}.firebaseio.com/users/${userId}.json`, {
        method: 'PUT',
        body: JSON.stringify(newUser)
      });

      localStorage.setItem('remembered_email', norm);
      onLogin(newUser);
    } catch (err) {
      setError('Registration failed. Check cloud connection.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsProcessing(true);
    const norm = email.toLowerCase().trim();

    try {
      // MASTER BYPASS
      if (norm === 'aminur.nmc@gmail.com' && password === '224455') {
        const adminUser = { 
          id: 'root', email: norm, fullName: 'Aminur Rashid', role: UserRole.SUPER_ADMIN,
          isLoggedIn: true, kycStatus: 'VERIFIED', language: 'EN', preferredCurrency: 'BDT', mobile: '+8801617772549'
        } as User;
        localStorage.setItem('remembered_email', norm);
        onLogin(adminUser);
        return;
      }

      // 2. Fetch User from Firebase Firestore
      const res = await fetch(`https://${firebaseConfig.projectId}.firebaseio.com/users.json`);
      const data = await res.json();
      
      if (data) {
        const found = Object.values(data).find((u: any) => u.email === norm && u.password === password) as User;
        if (found) {
          localStorage.setItem('remembered_email', norm);
          onLogin(found);
          return;
        }
      }
      setError('Invalid Cloud Identity or Password.');
    } catch (err) {
      setError('Firebase Identity Server Offline.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0f9f4] p-6">
      <div className="bg-white rounded-[4rem] shadow-2xl w-full max-w-md p-12 border border-emerald-50 text-center animate-fade-in ring-1 ring-emerald-100">
        <div className="mb-10">
          <Logo size={120} />
          <h1 className="text-2xl font-black text-slate-800 uppercase mt-4 tracking-tighter">Ark Cloud Hub</h1>
          <p className="text-[10px] text-emerald-600 font-black tracking-widest uppercase mt-2">Enterprise Financial Engine</p>
        </div>

        {view === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email ID" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl font-bold text-sm focus:ring-4 focus:ring-emerald-500/10 outline-none" required />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Security Password" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl font-bold text-sm focus:ring-4 focus:ring-emerald-500/10 outline-none" required />

            {error && <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-[10px] font-black uppercase tracking-widest">{error}</div>}
            
            <button disabled={isProcessing} className="w-full py-5 bg-[#1B5E20] text-white rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all mt-4">
              {isProcessing ? 'Connecting...' : 'Sign In Now'}
            </button>
            
            <div className="flex flex-col gap-4 mt-8">
              <button type="button" onClick={() => setView('register')} className="text-emerald-700 font-black text-[10px] uppercase tracking-widest">Create New ID</button>
              <button type="button" onClick={handleGuestLogin} className="text-slate-300 font-black text-[10px] uppercase tracking-widest">Guest Access</button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4 text-left">
            <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Full Name" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl font-bold text-sm outline-none" required />
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Registration Email" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl font-bold text-sm outline-none" required />
            <input type="tel" value={mobile} onChange={e => setMobile(e.target.value)} className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl font-bold text-sm outline-none" placeholder="+880 Phone Number" required />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Set Password" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl font-bold text-sm outline-none" required />

            <button disabled={isProcessing} className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black uppercase tracking-widest shadow-xl mt-4">
              {isProcessing ? 'Syncing...' : 'Register to Cloud'}
            </button>
            <button type="button" onClick={() => setView('login')} className="w-full text-center text-emerald-700 font-black text-[10px] uppercase mt-4 tracking-widest">Back to Login</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
