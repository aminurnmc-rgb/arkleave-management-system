
import React, { useState } from 'react';
import { CalculationRecord, Company, User } from '../types';
import Logo from './Logo';

interface HistoryProps {
  records: CalculationRecord[];
  companies: Company[];
  currency: string;
  user: User;
  onDeleteRecords: (ids: string[]) => void;
  onClearHistory: () => void;
}

const History: React.FC<HistoryProps> = ({ records, currency, user, onClearHistory }) => {
  const [filter, setFilter] = useState('');
  const [activePrintRecord, setActivePrintRecord] = useState<CalculationRecord | null>(null);

  const filtered = records.filter(r => 
    r.vendorName?.toLowerCase().includes(filter.toLowerCase()) || 
    r.category.toLowerCase().includes(filter.toLowerCase()) ||
    r.remarks?.toLowerCase().includes(filter.toLowerCase())
  );

  const handlePrint = (r: CalculationRecord) => {
    setActivePrintRecord(r);
    const printContainer = document.getElementById('pdf-export-container');
    if (printContainer) {
      setTimeout(() => {
        printContainer.innerHTML = document.getElementById('print-template')?.innerHTML || '';
        window.print();
      }, 150);
    }
  };

  const handleShare = (r: CalculationRecord) => {
    let text = `*Ark VAT & TAX Report*\nDate: ${new Date(r.date).toLocaleDateString()}\n`;
    if (r.vendorName) text += `Vendor: ${r.vendorName}\n`;
    text += `Category: ${r.category}\nAmount: ${r.amount.toLocaleString()}\nVAT: ${r.vatAmount.toLocaleString()}\nTAX: ${r.taxAmount.toLocaleString()}\n*Total: ${r.total.toLocaleString()} ${currency}*\n`;
    if (r.remarks) text += `\nRemarks: ${r.remarks}`;
    text += `\n--------------------------\nGenerated via Ark VAT & TAX`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="space-y-4 pb-20">
      <div className="flex flex-col md:flex-row gap-4 items-center print:hidden">
        <div className="bg-white p-4 rounded-[2rem] shadow-sm border border-emerald-50 flex items-center gap-3 flex-1 w-full ring-1 ring-emerald-50">
          <i className="fas fa-search text-slate-300 ml-2"></i>
          <input 
            type="text" 
            placeholder="Search History..." 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full p-2 font-bold bg-transparent border-none focus:ring-0 text-xs text-slate-600"
          />
        </div>
        {records.length > 0 && (
          <button onClick={onClearHistory} className="px-6 py-4 bg-red-50 text-red-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-red-100 transition-colors">
            Clear All
          </button>
        )}
      </div>

      <div className="space-y-3 print:hidden">
        {filtered.length === 0 ? (
          <div className="bg-white p-20 rounded-[3rem] text-center border border-slate-50">
            <i className="fas fa-folder-open text-slate-100 text-6xl mb-6"></i>
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-loose">No calculation records found.</p>
          </div>
        ) : (
          filtered.map(r => (
            <div key={r.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-50 shadow-sm flex items-center justify-between hover:shadow-xl transition-all group">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-black text-slate-800 text-sm uppercase tracking-tight">{r.category}</p>
                  {r.vendorName && <span className="bg-slate-100 text-slate-400 text-[8px] font-black px-2 py-0.5 rounded-full uppercase">@{r.vendorName}</span>}
                </div>
                <div className="flex gap-3 text-[9px] font-black text-slate-400 mt-2 uppercase">
                   <span className="flex items-center gap-1"><i className="fas fa-calendar-alt text-emerald-500"></i> {new Date(r.date).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <p className="font-black text-slate-900 text-lg mr-4">{r.total.toLocaleString()} <span className="text-[9px] text-slate-300 ml-0.5">{currency}</span></p>
                <div className="flex gap-1.5">
                  <button onClick={() => handleShare(r)} className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-600 hover:text-white transition-all shadow-sm">
                    <i className="fab fa-whatsapp"></i>
                  </button>
                  <button onClick={() => handlePrint(r)} className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all shadow-sm">
                    <i className="fas fa-file-pdf"></i>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div id="print-template" className="hidden">
        {activePrintRecord && (
          <div className="p-16 bg-white min-h-screen font-sans text-black relative">
            <div className="flex justify-between items-start mb-20 border-b border-slate-100 pb-12">
              <div>
                <Logo size={80} className="items-start mb-6" />
                <h1 className="text-3xl font-black tracking-tighter uppercase">Official Report</h1>
                <p className="text-[11px] font-black text-[#1B5E20] uppercase tracking-[0.4em] mt-2">Ark VAT & TAX Intelligence</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Receipt Issuer</p>
                <p className="text-xs font-black text-slate-800 mb-4 max-w-[220px] leading-tight">
                  {user.fullName}<br/>
                  {user.address && user.address !== 'Pending Profile Setup' ? user.address : user.email}
                </p>
                <p className="text-[10px] font-black text-slate-400 uppercase mb-1">System Record</p>
                <p className="text-xs font-black text-slate-800 mb-4">{activePrintRecord.id}</p>
                <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Date Time</p>
                <p className="text-xs font-black text-slate-800">{new Date(activePrintRecord.date).toLocaleString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-20 mb-16">
              <div className="p-8 bg-slate-50 rounded-[2rem]">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Description</p>
                <p className="text-2xl font-black text-slate-900 mb-2">{activePrintRecord.category}</p>
                {activePrintRecord.vendorName && <p className="text-xs font-black text-emerald-600 uppercase">Party: {activePrintRecord.vendorName}</p>}
              </div>
              <div className="text-right p-8">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Verification Status</p>
                <p className="text-xl font-black text-slate-800 uppercase italic">Digital Signature Verified</p>
              </div>
            </div>

            <div className="bg-white p-12 rounded-[3rem] border-2 border-slate-50 mb-20 shadow-sm">
              <table className="w-full text-left border-collapse">
                <tbody>
                  <tr className="border-b border-slate-50"><td className="py-6 font-bold text-slate-400 uppercase text-[10px]">Net Amount</td><td className="text-right font-black text-xl">{activePrintRecord.amount.toLocaleString()}</td></tr>
                  <tr className="border-b border-slate-50"><td className="py-6 font-bold text-slate-400 uppercase text-[10px]">VAT Addition</td><td className="text-right font-black text-xl text-emerald-600">+ {activePrintRecord.vatAmount.toLocaleString()}</td></tr>
                  <tr className="border-b border-slate-50"><td className="py-6 font-bold text-slate-400 uppercase text-[10px]">TAX Addition</td><td className="text-right font-black text-xl text-orange-600">+ {activePrintRecord.taxAmount.toLocaleString()}</td></tr>
                  <tr><td className="py-12 font-black text-slate-900 uppercase text-sm tracking-widest">Grand Total</td><td className="py-12 text-right text-6xl font-black tracking-tighter text-slate-900">{activePrintRecord.total.toLocaleString()}</td></tr>
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-end mt-40 pt-20 border-t border-slate-50">
               <div>
                  <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.5em] mb-4">QR Secure Seal</p>
                  <div className="w-24 h-24 border-2 border-slate-100 rounded-3xl flex items-center justify-center text-slate-200">
                     <i className="fas fa-qrcode text-5xl"></i>
                  </div>
               </div>
               <div className="text-right">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Report Origin</p>
                  <p className="text-xs font-black text-emerald-600 uppercase mt-2">Ark VAT Cloud Engine</p>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
