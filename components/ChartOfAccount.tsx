
import React, { useState, useEffect } from 'react';
import { RateItem, User, UserRole } from '../types';

interface ChartProps {
  rates: RateItem[];
  user: User;
  onUpdateRates: (r: RateItem[]) => void;
}

const ChartOfAccount: React.FC<ChartProps> = ({ rates, user, onUpdateRates }) => {
  const isMasterAdmin = user.email === 'aminur.nmc@gmail.com';
  const isAdmin = user.role === UserRole.ADMIN || user.role === UserRole.SUPER_ADMIN;

  const [searchTerm, setSearchTerm] = useState('');
  const [tempRates, setTempRates] = useState<RateItem[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [newCategory, setNewCategory] = useState('');
  const [newVat, setNewVat] = useState(0);
  const [newTax, setNewTax] = useState(0);

  useEffect(() => {
    setTempRates([...rates]);
    setHasChanges(false);
  }, [rates]);

  const handleTempUpdate = (index: number, field: keyof RateItem, val: string | number) => {
    if (!isAdmin) return;
    const updated = [...tempRates];
    updated[index] = { ...updated[index], [field]: val };
    setTempRates(updated);
    setHasChanges(JSON.stringify(updated) !== JSON.stringify(rates));
  };

  const handleTempDelete = (index: number) => {
    if (!isMasterAdmin) return;
    const updated = tempRates.filter((_, i) => i !== index);
    setTempRates(updated);
    setHasChanges(JSON.stringify(updated) !== JSON.stringify(rates));
  };

  const handleSaveAll = () => {
    onUpdateRates(tempRates);
    setShowConfirm(false);
    setHasChanges(false);
  };

  const handleCancel = () => {
    setTempRates([...rates]);
    setHasChanges(false);
  };

  const handleAddHead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMasterAdmin || !newCategory) return;
    
    if (tempRates.find(r => r.category.toLowerCase() === newCategory.toLowerCase())) {
      alert("This expense head already exists.");
      return;
    }

    const updated = [...tempRates, { category: newCategory, vatRate: newVat, taxRate: newTax }];
    setTempRates(updated);
    setHasChanges(true);
    setNewCategory('');
    setNewVat(0);
    setNewTax(0);
  };

  const filteredRates = tempRates.filter(r => 
    r.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-100px)] space-y-3 pb-4">
      {/* Header & Search - Compact */}
      <div className="flex flex-row justify-between items-center bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100 shrink-0">
        <h2 className="text-base font-black text-slate-800 tracking-tight">Chart of Accounts</h2>
        <div className="relative w-40 md:w-64">
          <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 text-xs"></i>
          <input 
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
          />
        </div>
      </div>

      {/* Master Admin Quick Add - Compact Box */}
      {isMasterAdmin && (
        <form onSubmit={handleAddHead} className="bg-white p-3 rounded-2xl border border-indigo-100 flex flex-wrap md:flex-nowrap gap-2 items-end shrink-0 shadow-sm">
          <div className="flex-grow min-w-[150px]">
            <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block">New Head Name</label>
            <input 
              type="text" 
              value={newCategory} 
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="e.g. Consultancy"
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-xs"
              required
            />
          </div>
          <div className="w-16">
            <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block">VAT%</label>
            <input 
              type="number" 
              step="0.01"
              value={newVat} 
              onChange={(e) => setNewVat(parseFloat(e.target.value))}
              className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold text-xs text-center"
            />
          </div>
          <div className="w-16">
            <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block">TAX%</label>
            <input 
              type="number" 
              step="0.01"
              value={newTax} 
              onChange={(e) => setNewTax(parseFloat(e.target.value))}
              className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold text-xs text-center"
            />
          </div>
          <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-black text-[10px] shadow-sm hover:bg-indigo-700 transition-all uppercase flex items-center gap-1">
            <i className="fas fa-plus"></i> ADD
          </button>
        </form>
      )}
      
      {/* Main List Area - Optimized for Many Items */}
      <div className="flex-grow overflow-hidden bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col relative">
        <div className="overflow-y-auto custom-scrollbar flex-grow">
          <table className="w-full text-left border-collapse table-fixed">
            <thead className="bg-slate-50 sticky top-0 z-20 shadow-sm">
              <tr>
                <th className="p-3 text-[9px] font-black uppercase text-slate-400 w-auto">Head Description</th>
                <th className="p-3 text-[9px] font-black uppercase text-slate-400 w-20 text-center">VAT%</th>
                <th className="p-3 text-[9px] font-black uppercase text-slate-400 w-20 text-center">TAX%</th>
                {isAdmin && <th className="p-3 text-[9px] font-black uppercase text-slate-400 w-10"></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredRates.map((rate, index) => {
                const originalIndex = tempRates.findIndex(r => r === rate);
                const isModified = JSON.stringify(rate) !== JSON.stringify(rates[originalIndex]);

                return (
                  <tr 
                    key={`${rate.category}-${index}`} 
                    className={`hover:bg-slate-50/80 transition-all group ${isModified ? 'bg-amber-50/40' : ''}`}
                  >
                    <td className="p-2 md:p-3 truncate">
                      {isMasterAdmin ? (
                        <input 
                          type="text"
                          value={rate.category}
                          onChange={(e) => handleTempUpdate(originalIndex, 'category', e.target.value)}
                          className="w-full bg-transparent border-none focus:ring-0 font-bold text-slate-700 text-xs md:text-sm py-1"
                        />
                      ) : (
                        <span className="text-xs md:text-sm font-bold text-slate-700 block truncate">{rate.category}</span>
                      )}
                    </td>
                    <td className="p-2 md:p-3 text-center">
                      <input 
                        type="number" 
                        step="0.01"
                        value={rate.vatRate} 
                        disabled={!isAdmin}
                        onChange={(e) => handleTempUpdate(originalIndex, 'vatRate', parseFloat(e.target.value) || 0)}
                        className={`w-12 p-1 rounded font-mono font-bold text-center text-xs ${isModified ? 'text-indigo-600 bg-white ring-1 ring-indigo-200' : 'text-slate-500 bg-transparent'} disabled:opacity-100`}
                      />
                    </td>
                    <td className="p-2 md:p-3 text-center">
                      <input 
                        type="number" 
                        step="0.01"
                        value={rate.taxRate} 
                        disabled={!isAdmin}
                        onChange={(e) => handleTempUpdate(originalIndex, 'taxRate', parseFloat(e.target.value) || 0)}
                        className={`w-12 p-1 rounded font-mono font-bold text-center text-xs ${isModified ? 'text-slate-900 bg-white ring-1 ring-slate-200' : 'text-slate-500 bg-transparent'} disabled:opacity-100`}
                      />
                    </td>
                    {isAdmin && (
                      <td className="p-2 md:p-3 text-right">
                        {isMasterAdmin && (
                          <button 
                            onClick={() => handleTempDelete(originalIndex)}
                            className="text-slate-300 hover:text-red-500 transition-colors"
                          >
                            <i className="fas fa-trash-alt text-[10px]"></i>
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Changes Indicator - Float overlay */}
        {hasChanges && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-30 drop-shadow-2xl">
            <button 
              onClick={handleCancel}
              className="px-4 py-2 bg-slate-800 text-white rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-slate-700 shadow-lg border border-slate-600"
            >
              Discard
            </button>
            <button 
              onClick={() => setShowConfirm(true)}
              className="px-6 py-2 bg-indigo-600 text-white rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-indigo-500 shadow-lg border border-indigo-400"
            >
              Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-fade-in text-center">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-xl">
              <i className="fas fa-save"></i>
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">Apply Changes?</h3>
            <p className="text-slate-500 text-xs font-medium mb-6">
              This will update the master calculation rates for everyone.
            </p>
            <div className="flex flex-col gap-2">
              <button 
                onClick={handleSaveAll}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg"
              >
                Confirm Save
              </button>
              <button 
                onClick={() => setShowConfirm(false)}
                className="w-full py-3 bg-slate-100 text-slate-500 rounded-xl font-black text-[10px] uppercase tracking-widest"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChartOfAccount;
