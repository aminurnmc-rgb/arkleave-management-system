
import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';

interface ProfileProps {
  user: User;
  recordsCount: number;
  onUpdateProfile: (user: User) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, recordsCount, onUpdateProfile }) => {
  const [formData, setFormData] = useState<User>({ ...user });
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFormData({ ...user });
  }, [user]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'profileImage' | 'nidImage') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    // Fires parent update which patches Firebase Firestore
    await onUpdateProfile(formData);
    setTimeout(() => {
      setIsSaving(false);
      alert("Cloud Identity Updated Successfully.");
    }, 400);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-white p-10 rounded-[4rem] shadow-sm border border-slate-100 ring-1 ring-slate-50">
        <div className="flex flex-col items-center mb-10">
           <div 
             onClick={() => fileInputRef.current?.click()}
             className="w-28 h-28 rounded-[2.5rem] bg-slate-50 border-4 border-emerald-50 overflow-hidden cursor-pointer relative group shadow-inner"
           >
              {formData.profileImage ? <img src={formData.profileImage} className="w-full h-full object-cover" /> : <i className="fas fa-user-circle text-5xl text-slate-200 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></i>}
              <div className="absolute inset-0 bg-emerald-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[9px] font-black uppercase tracking-[0.2em] transition-all">Update</div>
           </div>
           <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => handleFileUpload(e, 'profileImage')} />
           <h2 className="mt-5 text-2xl font-black text-slate-800 tracking-tight">{formData.fullName}</h2>
           <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-2 px-5 py-1.5 bg-emerald-50 rounded-full">Cloud Synchronized</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="md:col-span-2 border-b border-slate-50 pb-2">
               <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Personal Records</h3>
            </div>
            
            <div className="md:col-span-2">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 block ml-5">Account Display Name</label>
              <input 
                type="text" 
                value={formData.fullName} 
                onChange={(e) => setFormData({...formData, fullName: e.target.value})} 
                className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[2rem] font-bold text-sm outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all" 
              />
            </div>

            <div>
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 block ml-5">NID / Tax ID</label>
              <input type="text" value={formData.nidNumber || ''} onChange={(e) => setFormData({...formData, nidNumber: e.target.value})} className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[2rem] font-bold text-sm outline-none" />
            </div>

            <div>
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 block ml-5">Organization</label>
              <input type="text" value={formData.financialInstitution || ''} onChange={(e) => setFormData({...formData, financialInstitution: e.target.value})} className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[2rem] font-bold text-sm outline-none" />
            </div>

            <div className="md:col-span-2">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 block ml-5">Primary Address</label>
              <input type="text" value={formData.address || ''} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[2rem] font-bold text-sm outline-none" />
            </div>
          </div>

          <button type="submit" disabled={isSaving} className="w-full py-5 bg-[#1B5E20] text-white rounded-[2rem] font-black text-[10px] uppercase tracking-[0.3em] shadow-2xl active:scale-95 transition-all hover:bg-emerald-950">
             {isSaving ? 'Cloud Handshake...' : 'Synchronize Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
