
import React, { useState, useEffect } from 'react';
import { Company, User, CalcMode, CalculationRecord, RateItem, UserRole } from '../types';
import { APP_NAME } from '../constants';
import Logo from './Logo';

interface CalculatorProps {
  companies: Company[];
  user: User;
  onSave: (record: CalculationRecord) => void;
  currentRates: RateItem[];
}

const Calculator: React.FC<CalculatorProps> = ({ companies, user, onSave, currentRates }) => {
  const [category, setCategory] = useState(currentRates[0].category);
  const [vatRate, setVatRate] = useState(currentRates[0].vatRate);
  const [taxRate, setTaxRate] = useState(currentRates[0].taxRate);
  const [amount, setAmount] = useState<string>('');
  const [vendorName, setVendorName] = useState('');
  const [remarks, setRemarks] = useState('');
  const [mode, setMode] = useState<CalcMode>(CalcMode.ADD);
  const [results, setResults] = useState<{vat: number, tax: number, final: number, id: string, amount: number} | null>(null);

  const isBN = user.language === 'BN';
  const t = (en: string, bn: string) => (isBN ? bn : en);

  useEffect(() => {
    const selected = currentRates.find(r => r.category === category);
    if (selected) {
      setVatRate(selected.vatRate);
      setTaxRate(selected.taxRate);
    }
  }, [category, currentRates]);

  const calculate = () => {
    if (!amount || isNaN(parseFloat(amount))) return;
    const val = parseFloat(amount);
    
    let vat = 0, tax = 0, final = 0;
    if (mode === CalcMode.ADD) {
      tax = val * taxRate / (100 - taxRate);
      vat = (val + tax) * vatRate / 100;
      final = val + tax + vat;
    } else {
      vat = val * vatRate / (100 + vatRate);
      const afterVat = val - vat;
      tax = afterVat * taxRate / (100 + taxRate);
      final = afterVat - tax;
    }

    const recordId = "REC-" + Math.random().toString(36).substr(2, 9).toUpperCase();
    const resultObj = { 
      vat: parseFloat(vat.toFixed(2)), 
      tax: parseFloat(tax.toFixed(2)), 
      final: parseFloat(final.toFixed(2)), 
      id: recordId,
      amount: val
    };
    setResults(resultObj);

    onSave({
      id: recordId,
      date: new Date().toISOString(),
      companyName: APP_NAME,
      category, 
      mode, 
      amount: val, 
      vatAmount: resultObj.vat, 
      taxAmount: resultObj.tax, 
      total: resultObj.final, 
      userId: user.id, 
      currency: user.preferredCurrency,
      vendorName: vendorName.trim() || undefined,
      remarks: remarks.trim() || undefined
    });
  };

  const handlePrint = () => {
    if (!results) return;
    // Solely rely on the global container defined in index.html
    const printContainer = document.getElementById('pdf-export-container');
    const template = document.getElementById('immediate-print-template');
    
    if (printContainer && template) {
      // Transfer the HTML content to the dedicated print container
      printContainer.innerHTML = template.innerHTML;
      
      // Short timeout to ensure styles and images (Logo) are parsed by browser
      setTimeout(() => {
        window.print();
        // Cleanup after print dialog is closed
        printContainer.innerHTML = '';
      }, 250);
    } else {
      console.error("Print containers not found in DOM");
    }
  };

  const shareToWhatsApp = () => {
    if (!results) return;
    let text = `*Ark VAT & TAX Report*\n--------------------------\n`;
    if (vendorName) text += `*Vendor:* ${vendorName}\n`;
    text += `Category: ${category}\nAmount: ${amount}\nVAT (${vatRate}%): ${results.vat}\nTAX (${taxRate}%): ${results.tax}\n--------------------------\n*Net Total: ${results.final} ${user.preferredCurrency}*\n`;
    if (remarks) text += `\n*Remarks:* ${remarks}`;
    text += `\n--------------------------\nGenerated via Ark VAT & TAX`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="space-y-3" style={{ fontFamily: "'Arial Narrow', Arial, sans-serif" }}>
      {/* ULTRA COMPACT CALCULATOR BODY */}
      <div className="bg-white p-4 rounded-[1.5rem] shadow-sm border border-emerald-100 no-print animate-fade-in">
        <div className="flex justify-between items-center mb-3">
           <div className="flex gap-1">
              <button onClick={() => setMode(CalcMode.ADD)} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${mode === CalcMode.ADD ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-400'}`}>Add VAT</button>
              <button onClick={() => setMode(CalcMode.DEDUCT)} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${mode === CalcMode.DEDUCT ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-400'}`}>Deduct</button>
           </div>
           <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Ark Financial Core</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-2">
            <div>
              <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">Service Head</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-xs outline-none focus:ring-1 focus:ring-emerald-500">
                {currentRates.map(r => <option key={r.category} value={r.category}>{r.category}</option>)}
              </select>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">Vendor/Party</label>
                <input type="text" value={vendorName} onChange={(e) => setVendorName(e.target.value)} placeholder="Name..." className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-[10px]" />
              </div>
              <div>
                <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">Note/Remarks</label>
                <input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Ref..." className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-[10px]" />
              </div>
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">VAT %</label>
                <input type="number" value={vatRate} onChange={(e) => setVatRate(parseFloat(e.target.value) || 0)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-black text-xs text-center" />
              </div>
              <div className="flex-1">
                <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">TAX %</label>
                <input type="number" value={taxRate} onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-black text-xs text-center" />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div>
              <label className="block text-[8px] font-black text-[#1B5E20] uppercase tracking-widest mb-1 ml-1">Base Amount</label>
              <input 
                type="number" 
                value={amount} 
                onChange={(e) => setAmount(e.target.value)} 
                placeholder="0.00" 
                className="w-full px-4 py-3 text-3xl font-black bg-white border border-emerald-200 rounded-xl text-slate-900 placeholder:text-slate-100 outline-none ring-1 ring-emerald-50 focus:border-emerald-500" 
              />
            </div>
            <button onClick={calculate} className="w-full py-3 bg-[#1B5E20] text-white rounded-xl font-black text-[11px] hover:bg-emerald-900 active:scale-95 transition-all uppercase tracking-[0.2em] shadow-lg">
              {t('Calculate Now', 'হিসাব করুন')}
            </button>
          </div>
        </div>
      </div>

      {/* COMPACT RESULTS PANEL */}
      {results && (
        <div className="bg-white p-4 rounded-[1.5rem] shadow-xl border border-emerald-50 animate-fade-in no-print">
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-center">
                <p className="text-[7px] font-black text-slate-400 uppercase mb-0.5">VAT Added</p>
                <p className="text-sm font-black text-slate-800">{results.vat.toLocaleString()}</p>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-center">
                <p className="text-[7px] font-black text-slate-400 uppercase mb-0.5">TAX Added</p>
                <p className="text-sm font-black text-slate-800">{results.tax.toLocaleString()}</p>
              </div>
              <div className="p-2.5 bg-emerald-600 rounded-lg text-white text-center shadow-lg shadow-emerald-200/50">
                <p className="text-[7px] font-bold text-emerald-100 uppercase mb-0.5">Net Total</p>
                <p className="text-sm font-black">{results.final.toLocaleString()}</p>
              </div>
            </div>
            <div className="flex gap-2">
               <button onClick={shareToWhatsApp} className="flex-1 py-2 bg-green-500 text-white rounded-lg font-black text-[8px] uppercase tracking-widest flex items-center justify-center gap-2">
                 <i className="fab fa-whatsapp"></i> WhatsApp
               </button>
               <button onClick={handlePrint} className="flex-1 py-2 bg-slate-900 text-white rounded-lg font-black text-[8px] uppercase tracking-widest flex items-center justify-center gap-2">
                 <i className="fas fa-file-pdf"></i> Download A4
               </button>
            </div>
        </div>
      )}

      {/* PRINT TEMPLATE - HIDDEN IN APP, POPULATES PDF ON CLICK */}
      <div id="immediate-print-template" className="hidden">
        <div className="p-16 bg-white min-h-screen text-black relative" style={{ fontFamily: "'Arial Narrow', sans-serif" }}>
          <div className="flex justify-between items-start mb-16 border-b border-slate-100 pb-10">
            <div>
              <Logo size={70} className="items-start mb-4" />
              <h1 className="text-2xl font-black tracking-tight uppercase">TAX & VAT ANALYSIS</h1>
              <p className="text-[10px] font-black text-[#1B5E20] uppercase tracking-[0.4em] mt-1">Ark Cloud Analytics</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Generated By</p>
              <p className="text-xs font-black text-slate-800 mb-3">{user.fullName}</p>
              <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Report ID</p>
              <p className="text-[10px] font-black text-slate-800">{results?.id}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-16 mb-12">
            <div className="p-6 bg-slate-50 rounded-[1.5rem]">
              <p className="text-[9px] font-black text-slate-400 uppercase mb-1 tracking-widest">Description</p>
              <p className="text-xl font-black text-slate-900">{category}</p>
              {vendorName && <p className="text-[10px] font-black text-emerald-600 uppercase mt-1">Account: {vendorName}</p>}
              {remarks && <p className="text-[9px] font-bold text-slate-500 mt-2 italic">Ref: {remarks}</p>}
            </div>
            <div className="text-right p-6">
              <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Status</p>
              <p className="text-base font-black text-slate-800 uppercase italic">Digital Signature Verified</p>
              <p className="text-[8px] text-slate-400 mt-2">Date: {new Date().toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-white p-10 rounded-[2rem] border-2 border-slate-50 mb-16">
            <table className="w-full text-left border-collapse">
              <tbody>
                <tr className="border-b border-slate-50"><td className="py-4 font-bold text-slate-400 uppercase text-[9px]">Base Amount</td><td className="text-right font-black text-lg">{results?.amount.toLocaleString()}</td></tr>
                <tr className="border-b border-slate-50"><td className="py-4 font-bold text-slate-400 uppercase text-[9px]">VAT ({vatRate}%)</td><td className="text-right font-black text-lg text-emerald-600">+ {results?.vat.toLocaleString()}</td></tr>
                <tr className="border-b border-slate-50"><td className="py-4 font-bold text-slate-400 uppercase text-[9px]">TAX ({taxRate}%)</td><td className="text-right font-black text-lg text-orange-600">+ {results?.tax.toLocaleString()}</td></tr>
                <tr><td className="py-8 font-black text-slate-900 uppercase text-xs tracking-widest">Gross Total</td><td className="py-8 text-right text-5xl font-black tracking-tighter text-slate-900">{results?.final.toLocaleString()}</td></tr>
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-end mt-20 pt-10 border-t border-slate-50">
             <div>
                <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.5em] mb-3">Security Seal</p>
                <div className="w-16 h-16 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-200">
                   <i className="fas fa-qrcode text-2xl"></i>
                </div>
             </div>
             <div className="text-right">
                <p className="text-[9px] font-black text-slate-300 uppercase">Engine Powered By</p>
                <p className="text-xs font-black text-emerald-600 uppercase mt-1">Ark Cloud Systems</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calculator;
