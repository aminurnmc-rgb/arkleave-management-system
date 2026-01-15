
import React, { useState } from 'react';
import { User, GlobalSettings, Review } from '../types';

interface ContactProps {
  user: User;
  settings: GlobalSettings;
  onUpdateSettings: (s: GlobalSettings) => void;
}

const Contact: React.FC<ContactProps> = ({ user, settings, onUpdateSettings }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReview: Review = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      userName: user.fullName,
      rating,
      comment,
      date: new Date().toISOString()
    };
    
    const updatedReviews = [...(settings.reviews || []), newReview];
    onUpdateSettings({ ...settings, reviews: updatedReviews });
    setSubmitted(true);
  };

  const socials = [
    { icon: 'fab fa-facebook-messenger', link: settings.messengerLink, label: 'Messenger', color: 'text-blue-500' },
    { icon: 'fab fa-whatsapp', link: settings.whatsappLink, label: 'WhatsApp', color: 'text-green-500' },
    { icon: 'fab fa-telegram-plane', link: settings.telegramLink, label: 'Telegram', color: 'text-sky-500' },
    { icon: 'fab fa-x-twitter', link: settings.twitterLink, label: 'X Handle', color: 'text-slate-900' }
  ].filter(s => s.link);

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      <div className="text-center py-6">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Help & Community</h2>
        <p className="text-[10px] text-[#F57C00] font-black uppercase tracking-[0.3em] mt-2">Professional Support Channels</p>
      </div>

      {/* SOCIAL LINKS GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {socials.map((social, idx) => (
          <a 
            key={idx}
            href={social.link}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white p-6 rounded-[2rem] border border-emerald-50 shadow-sm hover:shadow-xl transition-all flex flex-col items-center group"
          >
            <i className={`${social.icon} text-2xl ${social.color} group-hover:scale-110 transition-transform mb-2`}></i>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{social.label}</span>
          </a>
        ))}
      </div>

      {/* REVIEW & FEEDBACK SECTION */}
      <div className="bg-white p-8 rounded-[3rem] border border-emerald-100 shadow-sm relative overflow-hidden">
        {!submitted ? (
          <form onSubmit={handleReviewSubmit} className="relative z-10 space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-black text-slate-800 uppercase">Rate Your Experience</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Your feedback drives APK development</p>
            </div>

            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button 
                  key={star} 
                  type="button" 
                  onClick={() => setRating(star)}
                  className={`text-3xl transition-all ${star <= rating ? 'text-amber-400 scale-110' : 'text-slate-100'}`}
                >
                  <i className="fas fa-star"></i>
                </button>
              ))}
            </div>

            <textarea 
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Tell us about your experience or suggest features..."
              className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:ring-4 focus:ring-emerald-50 h-32 resize-none"
              required
            />

            <button 
              type="submit" 
              className="w-full py-5 bg-[#1B5E20] text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] shadow-lg shadow-emerald-100 active:scale-95 transition-all"
            >
              Submit Audit Feedback
            </button>
          </form>
        ) : (
          <div className="text-center py-10 animate-fade-in">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">
              <i className="fas fa-check"></i>
            </div>
            <h3 className="text-xl font-black text-slate-800">Feedback Logged</h3>
            <p className="text-xs text-slate-400 font-bold mt-2 px-10">Your response has been stored in the APK development vault.</p>
            
            <div className="mt-8 pt-8 border-t border-slate-50">
              <p className="text-[9px] font-black text-[#F57C00] uppercase tracking-widest mb-4">Would you like to review publicly?</p>
              <div className="flex justify-center gap-4">
                 <a href={settings.facebookLink} target="_blank" className="text-xs font-black text-blue-600 bg-blue-50 px-6 py-3 rounded-xl uppercase">Facebook</a>
                 <a href={settings.twitterLink} target="_blank" className="text-xs font-black text-slate-900 bg-slate-100 px-6 py-3 rounded-xl uppercase">X / Twitter</a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SUPPORT ASSETS */}
      <div className="bg-slate-900 p-10 rounded-[3rem] text-white relative overflow-hidden shadow-2xl">
         <div className="relative z-10">
            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-4">Official HQ</p>
            <div className="space-y-1">
              {settings.adminAddress.map((line, i) => (
                <p key={i} className="text-xl font-black">{line}</p>
              ))}
            </div>
            <div className="mt-8 pt-8 border-t border-white/10 flex gap-10">
               <div>
                  <p className="text-[9px] font-black text-slate-500 uppercase">Support Line</p>
                  <p className="text-sm font-bold mt-1">{settings.adminWhatsApp}</p>
               </div>
               <div>
                  <p className="text-[9px] font-black text-slate-500 uppercase">Master Admin</p>
                  <p className="text-sm font-bold mt-1">{settings.adminEmail}</p>
               </div>
            </div>
         </div>
         <i className="fas fa-shield-alt absolute -right-10 -bottom-10 text-[15rem] text-white/5 -rotate-12"></i>
      </div>
    </div>
  );
};

export default Contact;
