
import React from 'react';
import { User, UserRole } from '../types';
import Logo from './Logo';

interface NavbarProps {
  user: User;
  onLogout: () => void;
  onProfileClick: () => void;
  onLanguageToggle: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout, onProfileClick, onLanguageToggle }) => {
  const isBN = user.language === 'BN';

  return (
    <header className="bg-white/70 backdrop-blur-xl border-b border-emerald-50 sticky top-0 z-40">
      <div className="container mx-auto px-4 h-18 flex items-center justify-between py-2">
        <div className="flex items-center gap-3">
          <div className="w-20 h-12 bg-white p-0.5 rounded-xl shadow-sm border border-slate-100 flex items-center justify-center">
             <Logo size={60} />
          </div>
          <div className="flex flex-col hidden sm:flex">
            <span className="font-black text-sm tracking-tight text-slate-900 uppercase leading-none">
              Ark <span className="text-[#F57C00]">Suite</span>
            </span>
            <span className="text-[8px] font-black text-[#1B5E20] uppercase tracking-widest mt-1">VAT & TAX Engine</span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button 
            onClick={onLanguageToggle}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 hover:bg-emerald-50 text-slate-500 hover:text-emerald-600 rounded-full transition-all border border-slate-100"
          >
            <i className="fas fa-globe text-[10px]"></i>
            <span className="text-[9px] font-black uppercase tracking-tighter">{isBN ? 'English' : 'বাংলা'}</span>
          </button>
          
          <div className="h-8 w-px bg-slate-100 mx-1"></div>

          <button 
            onClick={onProfileClick}
            className={`w-10 h-10 rounded-2xl bg-slate-50 border-2 overflow-hidden flex items-center justify-center text-slate-400 transition-all hover:scale-105 relative ${user.isPhotoVerified ? 'border-emerald-500' : 'border-transparent hover:border-emerald-200'}`}
          >
            {user.profileImage ? (
              <img src={user.profileImage} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-[10px] font-black uppercase">{user.fullName.charAt(0)}</span>
            )}
            {user.isPhotoVerified && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full shadow-sm"></div>
            )}
          </button>
          
          <button 
            onClick={onLogout}
            className="w-10 h-10 rounded-2xl bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center shadow-sm"
          >
            <i className="fas fa-power-off text-sm"></i>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
