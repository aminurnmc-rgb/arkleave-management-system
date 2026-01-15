
import React, { useState } from 'react';
import { User, UserRole, GlobalSettings } from '../types';

interface HomeProps {
  user: User;
  recordsCount: number;
  onUpdateCurrency: (c: string) => void;
  onUpdateProfile?: (u: User) => void;
  settings: GlobalSettings;
}

const Home: React.FC<HomeProps> = ({ user, recordsCount, settings }) => {
  const [copied, setCopied] = useState(false);
  const stars = Math.min(
    (user.address ? 1 : 0) + (user.isWhatsAppVerified ? 2 : 0) + (user.isPhotoVerified ? 2 : 0) + (recordsCount > 5 ? 2 : 0), 
    10
  );

  const portalUrl = settings.portalLink || window.location.origin;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(portalUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleInvite = () => {
    const customMsg = settings.inviteMessageTemplate || 'Check out this easy VAT & TAX Calculator.';
    const text = encodeURIComponent(`${customMsg}\n\nLink: ${portalUrl}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const socials = [
    { icon: 'fab fa-facebook-f', link: settings.facebookLink, label: 'FB', color: 'text-blue-700' },
    { icon: 'fab fa-facebook-messenger', link: settings.messengerLink, label: 'MSG', color: 'text-blue-500' },
    { icon: 'fab fa-whatsapp', link: settings.whatsappLink, label: 'WA', color: 'text-green-500' },
    { icon: 'fab fa-telegram-plane', link: settings.telegramLink, label: 'TG', color: 'text-sky-500' },
    { icon: 'fab fa-x-twitter', link: settings.twitterLink, label: 'X', color: 'text-slate-900' }
  ].filter(s => s.link || s.label === 'WA');

  return (
    <div className="space-y-6 animate-fade-in pb-12 text-black">
      <div className="bg-[#1B5E20] rounded-[2.5rem] p-8 text-white shadow-xl flex items-center gap-6 relative overflow-hidden">
        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center font-bold text-2xl overflow-hidden border border-white/30 backdrop-blur-md">
          {user.profileImage ? <img src={user.profileImage} className="w-full h-full object-cover" /> : user.fullName.charAt(0)}
        </div>
        <div className="relative z-10">
          <h1 className="text-xl font-bold">Hello, {user.fullName.split(' ')[0]}</h1>
          <div className="flex gap-1 mt-1">
            {[...Array(10)].map((_, i) => (
              <i key={i} className={`fas fa-star text-[10px] ${i < stars ? 'text-amber-300' : 'text-white/20'}`}></i>
            ))}
          </div>
          <div className="flex gap-2 mt-3">
             {user.isWhatsAppVerified && <p className="text-[9px] font-black uppercase bg-white/20 px-3 py-1 rounded-full border border-white/20">✓ Verified</p>}
             {user.role === UserRole.SUPER_ADMIN && <p className="text-[9px] font-black uppercase bg-amber-400 text-amber-900 px-3 py-1 rounded-full shadow-sm">Admin</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-emerald-100 flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <h3 className="font-bold text-slate-800 uppercase text-xs tracking-tight">Access Link</h3>
            <p className="text-[10px] text-slate-500 mt-1">Copy link to use on other devices.</p>
          </div>
          <button onClick={handleCopyLink} className={`mt-4 w-full py-3.5 rounded-xl font-bold text-[10px] uppercase border transition-all ${copied ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}>
            {copied ? 'Copied' : 'Copy Link'}
          </button>
        </div>

        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-emerald-100 flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <h3 className="font-bold text-slate-800 uppercase text-xs tracking-tight">Invite Friends</h3>
            <p className="text-[10px] text-slate-500 mt-1">Share via WhatsApp.</p>
          </div>
          <button onClick={handleInvite} className="mt-4 w-full py-3.5 bg-emerald-50 text-emerald-700 rounded-xl font-bold text-[10px] uppercase border border-emerald-100 hover:bg-emerald-100 transition-all shadow-sm">
            <i className="fab fa-whatsapp mr-2"></i> Send Invite
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col items-center">
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-6">Connect With Us</p>
        <div className="flex gap-8">
          {socials.length > 0 ? socials.map((s, i) => (
            <a 
              key={i} 
              href={s.link} 
              target="_blank" 
              rel="noopener noreferrer" 
              className={`${s.color} hover:scale-125 transition-transform flex flex-col items-center gap-1 group`}
            >
              <i className={`${s.icon} text-2xl`}></i>
              <span className="text-[8px] font-black opacity-0 group-hover:opacity-100 transition-opacity uppercase">{s.label}</span>
            </a>
          )) : (
            <p className="text-[10px] font-bold text-slate-300 italic">No social links yet</p>
          )}
        </div>
      </div>
      
      <div className="text-center">
        <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">
          Ark VAT & TAX Master • Version 1.0.1
        </p>
      </div>
    </div>
  );
};

export default Home;
