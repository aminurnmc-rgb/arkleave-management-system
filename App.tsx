
import React, { useState, useEffect } from 'react';
import { User, UserRole, Company, CalculationRecord, GlobalSettings } from './types';
import { MASTER_RATES } from './constants';
import Login from './components/Login';
import Home from './components/Home';
import Calculator from './components/Calculator';
import History from './components/History';
import AdminPanel from './components/AdminPanel';
import ChartOfAccount from './components/ChartOfAccount';
import Navbar from './components/Navbar';
import Contact from './components/Contact';
import Profile from './components/Profile';

// REPLACE THIS OBJECT WITH YOUR ACTUAL CONFIG FROM FIREBASE CONSOLE
const FIREBASE_CONFIG = {
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'calc' | 'history' | 'admin' | 'chart' | 'contact' | 'profile'>('home');
  const [records, setRecords] = useState<CalculationRecord[]>([]);
  const [dynamicRates, setDynamicRates] = useState(MASTER_RATES);
  const [users, setUsers] = useState<User[]>([]);
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);
  const [settings, setSettings] = useState<GlobalSettings>({
    adminEmail: 'aminur.nmc@gmail.com',
    adminWhatsApp: '+8801617772549',
    adminAddress: ['Chattogram City', 'Chattogram', 'Bangladesh'],
    activeDriveIndex: 0,
    masterDrives: ['aminur.nmc@gmail.com'],
    reviews: []
  });

  // REAL-TIME SYNC LOGIC
  const fetchCloudData = async () => {
    if (!currentUser || currentUser.role === UserRole.GUEST) return;
    setIsCloudSyncing(true);
    try {
      // 1. Sync Records for current user
      const rRes = await fetch(`https://${FIREBASE_CONFIG.projectId}.firebaseio.com/records.json?orderBy="userId"&equalTo="${currentUser.id}"`);
      const rData = await rRes.json();
      if (rData) {
        const sorted = (Object.values(rData) as CalculationRecord[]).sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        setRecords(sorted);
      }

      // 2. Sync Global Settings (Rates/Admin Info)
      const sRes = await fetch(`https://${FIREBASE_CONFIG.projectId}.firebaseio.com/settings.json`);
      const sData = await sRes.json();
      if (sData) setSettings(sData);

      // 3. Admin: Sync all users
      if (currentUser.role === UserRole.SUPER_ADMIN || currentUser.role === UserRole.ADMIN) {
        const uRes = await fetch(`https://${FIREBASE_CONFIG.projectId}.firebaseio.com/users.json`);
        const uData = await uRes.json();
        if (uData) setUsers(Object.values(uData));
      }
    } catch (e) {
      console.error("Cloud Sync Error", e);
    } finally {
      setIsCloudSyncing(false);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('vat_app_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      setCurrentUser(parsed);
    }
  }, []);

  useEffect(() => {
    if (currentUser && currentUser.role !== UserRole.GUEST) {
      fetchCloudData();
      const interval = setInterval(fetchCloudData, 15000); // Auto-sync every 15s
      return () => clearInterval(interval);
    }
  }, [currentUser?.id]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('vat_app_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('vat_app_user');
    setActiveTab('home');
  };

  const handleUpdateProfile = async (updated: User) => {
    setCurrentUser(updated);
    localStorage.setItem('vat_app_user', JSON.stringify(updated));
    if (updated.role === UserRole.GUEST) return;

    try {
      await fetch(`https://${FIREBASE_CONFIG.projectId}.firebaseio.com/users/${updated.id}.json`, {
        method: 'PATCH',
        body: JSON.stringify(updated)
      });
    } catch (e) { console.error("Profile sync failed"); }
  };

  const handleSaveRecord = async (r: CalculationRecord) => {
    setRecords(prev => [r, ...prev]);
    if (currentUser?.role === UserRole.GUEST) return;
    try {
      await fetch(`https://${FIREBASE_CONFIG.projectId}.firebaseio.com/records/${r.id}.json`, {
        method: 'PUT',
        body: JSON.stringify(r)
      });
    } catch (e) { console.error("Record cloud save failed"); }
  };

  const t = (en: string, bn: string) => (currentUser?.language === 'BN' ? bn : en);

  if (!currentUser) return <Login onLogin={handleLogin} firebaseConfig={FIREBASE_CONFIG} />;

  return (
    <div className="min-h-screen bg-[#f8fcf9] flex flex-col select-none text-slate-900">
      <Navbar 
        user={currentUser} 
        onLogout={handleLogout} 
        onProfileClick={() => setActiveTab('profile')} 
        onLanguageToggle={() => {
          const newLang = currentUser.language === 'EN' ? 'BN' : 'EN';
          handleUpdateProfile({ ...currentUser, language: newLang });
        }}
      />
      
      {isCloudSyncing && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] bg-emerald-600 text-white px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-widest shadow-2xl flex items-center gap-2 animate-pulse">
          <i className="fas fa-sync-alt fa-spin"></i> Cloud Live
        </div>
      )}

      <main className="flex-grow container mx-auto px-4 py-6 max-w-4xl mb-40">
        {activeTab === 'home' && <Home user={currentUser} recordsCount={records.length} onUpdateCurrency={(c) => handleUpdateProfile({...currentUser, preferredCurrency: c})} settings={settings} />}
        {activeTab === 'calc' && <Calculator companies={[]} user={currentUser} onSave={handleSaveRecord} currentRates={dynamicRates} />}
        {activeTab === 'history' && <History records={records} companies={[]} currency={currentUser.preferredCurrency} user={currentUser} onDeleteRecords={() => {}} onClearHistory={() => setRecords([])} />}
        {activeTab === 'chart' && <ChartOfAccount rates={dynamicRates} user={currentUser} onUpdateRates={setDynamicRates} />}
        {activeTab === 'contact' && <Contact user={currentUser} settings={settings} onUpdateSettings={() => {}} />}
        {activeTab === 'profile' && <Profile user={currentUser} recordsCount={records.length} onUpdateProfile={handleUpdateProfile} />}
        {activeTab === 'admin' && (currentUser.role === UserRole.SUPER_ADMIN || currentUser.role === UserRole.ADMIN) && (
          <AdminPanel 
            companies={[]} 
            onUpdateCompanies={() => {}}
            users={users}
            onToggleRole={() => {}}
            onToggleVerification={() => {}}
            onTogglePhotoVerification={() => {}}
            isSuperAdmin={currentUser.role === UserRole.SUPER_ADMIN}
            settings={settings}
            onUpdateSettings={() => {}}
            supabaseConfig={{url: '', key: ''}}
          />
        )}
      </main>

      <nav className="fixed bottom-8 left-6 right-6 bg-white/90 backdrop-blur-2xl border border-emerald-100 flex justify-around items-center py-5 z-50 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.1)] rounded-[3rem] safe-area-inset-bottom">
        <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center flex-1 transition-all ${activeTab === 'home' ? 'text-emerald-700 scale-110' : 'text-slate-300'}`}>
          <i className="fas fa-home text-xl"></i>
          <span className="text-[8px] mt-1 font-black uppercase tracking-widest">{t('Home', 'হোম')}</span>
        </button>
        <button onClick={() => setActiveTab('calc')} className={`flex flex-col items-center flex-1 transition-all ${activeTab === 'calc' ? 'text-emerald-700 scale-110' : 'text-slate-300'}`}>
          <i className="fas fa-calculator text-xl"></i>
          <span className="text-[8px] mt-1 font-black uppercase tracking-widest">{t('Calc', 'ক্যালক')}</span>
        </button>
        <button onClick={() => setActiveTab('history')} className={`flex flex-col items-center flex-1 transition-all ${activeTab === 'history' ? 'text-emerald-700 scale-110' : 'text-slate-300'}`}>
          <i className="fas fa-clock-rotate-left text-xl"></i>
          <span className="text-[8px] mt-1 font-black uppercase tracking-widest">{t('History', 'ইতিহাস')}</span>
        </button>
        <button onClick={() => setActiveTab('contact')} className={`flex flex-col items-center flex-1 transition-all ${activeTab === 'contact' ? 'text-emerald-700 scale-110' : 'text-slate-300'}`}>
          <i className="fas fa-life-ring text-xl"></i>
          <span className="text-[8px] mt-1 font-black uppercase tracking-widest">{t('Help', 'সাহায্য')}</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
