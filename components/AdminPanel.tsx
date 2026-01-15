
import React, { useState } from 'react';
import { Company, User, GlobalSettings, UserRole } from '../types';

interface AdminPanelProps {
  companies: Company[];
  onUpdateCompanies: (c: Company[]) => void;
  users: User[];
  onToggleRole: (email: string) => void;
  onToggleVerification: (email: string) => void;
  onTogglePhotoVerification: (email: string) => void;
  isSuperAdmin: boolean;
  settings: GlobalSettings;
  onUpdateSettings: (s: GlobalSettings) => void;
  supabaseConfig: { url: string, key: string };
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  users, 
  onToggleVerification,
  isSuperAdmin,
  settings,
  onUpdateSettings,
  supabaseConfig
}) => {
  const [localPortal, setLocalPortal] = useState(settings.portalLink || '');
  const [localWA, setLocalWA] = useState(settings.whatsappLink || '');
  const [isPurging, setIsPurging] = useState(false);

  const handleSaveSettings = () => {
    onUpdateSettings({
      ...settings,
      portalLink: localPortal,
      whatsappLink: localWA
    });
    alert("Settings Saved.");
  };

  const handlePurgeManual = async () => {
    if (!confirm("Clear records older than 90 days? System does this automatically.")) return;
    
    setIsPurging(true);
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    try {
      const res = await fetch(`${supabaseConfig.url}/rest/v1/records?date=lt.${ninetyDaysAgo.toISOString()}`, {
        method: 'DELETE',
        headers: { 
          apikey: supabaseConfig.key, 
          Authorization: `Bearer ${supabaseConfig.key}`
        }
      });
      if (res.ok) alert("Cleanup complete.");
    } catch (e) {
      alert("Cleanup failed.");
    } finally {
      setIsPurging(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-black pb-24">
      {isSuperAdmin && (
        <>
          <div className="bg-slate-900 p-8 rounded-[3rem] text-white shadow-2xl space-y-4 relative overflow-hidden ring-4 ring-orange-500/10">
             <div className="relative z-10">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-orange-400 flex items-center gap-3">
                  <i className="fas fa-microchip"></i> Auto-Cleanup Active
                </h3>
                <p className="text-[10px] text-slate-400 leading-relaxed font-bold mt-3 uppercase tracking-wider">
                  System deletes records older than 90 days automatically to save space.
                </p>
                <div className="flex gap-4 mt-6">
                   <button 
                    disabled={isPurging}
                    onClick={handlePurgeManual} 
                    className="flex-1 py-4 bg-orange-600 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] hover:bg-orange-500 transition-all flex items-center justify-center gap-2 shadow-lg"
                   >
                     {isPurging ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-broom"></i>}
                     Clean Up Now
                   </button>
                   <div className="flex-1 py-4 bg-white/10 border border-white/20 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2">
                     <i className="fas fa-database text-emerald-400"></i> Cloud Managed
                   </div>
                </div>
             </div>
          </div>

          <div className="bg-white p-8 rounded-[3.5rem] border border-emerald-100 shadow-sm space-y-8">
            <div>
              <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest flex items-center gap-2">
                <i className="fas fa-cog text-emerald-600"></i> Global Settings
              </h3>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-4">Portal Link</label>
                <input type="text" value={localPortal} onChange={e => setLocalPortal(e.target.value)} placeholder="https://..." className="w-full p-5 bg-slate-50 border border-slate-200 rounded-[2rem] text-xs font-black outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-4">WhatsApp Link</label>
                <input type="text" value={localWA} onChange={e => setLocalWA(e.target.value)} placeholder="https://wa.me/..." className="w-full p-5 bg-slate-50 border border-slate-200 rounded-[2rem] text-xs font-black outline-none" />
              </div>
              <button onClick={handleSaveSettings} className="w-full py-5 bg-[#1B5E20] text-white rounded-[2rem] font-black text-[11px] uppercase tracking-[0.3em] shadow-2xl hover:bg-emerald-950 transition-all">
                Save All Changes
              </button>
            </div>
          </div>
        </>
      )}

      <div className="bg-white p-6 rounded-[2.5rem] border border-emerald-50 shadow-sm">
        <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest mb-6 ml-2">Registered Users ({users.length})</h3>
        <div className="space-y-3">
          {users.map(u => (
            <div key={u.id} className="p-4 bg-slate-50 rounded-3xl border border-transparent flex items-center justify-between group hover:bg-emerald-50 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center font-black text-sm overflow-hidden text-emerald-700 shadow-sm">
                  {u.profileImage ? <img src={u.profileImage} className="w-full h-full object-cover" /> : u.fullName.charAt(0)}
                </div>
                <div>
                  <p className="font-black text-[13px] text-slate-900 tracking-tight">{u.fullName}</p>
                  <p className="text-[9px] text-slate-400 font-black uppercase tracking-tighter">{u.email}</p>
                </div>
              </div>
              <button onClick={() => onToggleVerification(u.email)} className={`px-5 py-2.5 rounded-xl text-[8px] font-black uppercase tracking-widest shadow-sm transition-all ${u.isWhatsAppVerified ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                {u.isWhatsAppVerified ? '✓ Verified' : 'Unverified'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
