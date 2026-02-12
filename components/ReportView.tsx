
import React, { useState } from 'react';
import { RegulatoryReport } from '../types';

interface ReportViewProps {
  report: RegulatoryReport;
  onReset: () => void;
  productName: string;
  onVerifyCert: () => void;
}

const ReportView: React.FC<ReportViewProps> = ({ report, onReset, productName, onVerifyCert }) => {
  const [showMoreInfo, setShowMoreInfo] = useState(false);

  const formatProductName = (name: string) => {
    return name
      .split(' ')
      .map(word => {
        if (!word) return '';
        const firstChar = word.charAt(0).toLocaleUpperCase('tr-TR');
        const rest = word.slice(1).toLocaleLowerCase('tr-TR');
        return firstChar + rest;
      })
      .join(' ');
  };

  const formattedName = formatProductName(productName);

  const handleDownloadPDF = () => {
    const originalTitle = document.title;
    document.title = `Rapor_${formattedName.replace(/\s+/g, '_')}`;
    window.print();
    document.title = originalTitle;
  };

  const Section = ({ title, icon, children, accent = "indigo", extra }: any) => (
    <div className="bg-white/90 p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 bg-${accent}-50 text-${accent}-600 rounded-2xl flex items-center justify-center no-print`}>
            {icon}
          </div>
          <h3 className="font-bold text-slate-800 text-lg md:text-xl border-none">{title}</h3>
        </div>
        {extra && <div className="no-print">{extra}</div>}
      </div>
      <div className="text-slate-600 text-[15px] leading-relaxed whitespace-pre-line">
        {children}
      </div>
    </div>
  );

  return (
    <div className="animate-content pb-20">
      {/* Rapor Başlığı */}
      <div className="mb-12 text-center">
        <span className="bg-indigo-600 text-white text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full shadow-lg no-print">Resmi Analiz Çıktısı</span>
        <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 mt-6 tracking-tight">{formattedName}</h2>
        <p className="text-slate-500 mt-3 max-w-lg mx-auto leading-relaxed">7223 sayılı kanun uyarınca hazırlanan teknik uyumluluk raporu.</p>
      </div>

      <div className="grid gap-6">
        <Section title="Tabi Olduğu Yönetmelikler" accent="indigo" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}>
          {report.regulations}
        </Section>

        <Section title="Zorunlu Testler" accent="blue" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>}>
          {report.tests}
        </Section>

        <Section title="Sertifikasyon ve CE" accent="violet" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a.75.75 0 001.034 1.034 11.95 11.95 0 013.131 3.131.75.75 0 001.034-1.034 13.45 13.45 0 00-4.165-4.165z" /></svg>}>
          {report.certification}
        </Section>

        <div className="bg-rose-50/70 p-8 rounded-[2.5rem] border border-rose-100">
          <h3 className="font-bold text-rose-900 text-lg md:text-xl mb-4 border-none">Kritik Mevzuat Uyarıları</h3>
          <p className="text-rose-800 text-[15px] leading-relaxed whitespace-pre-line">{report.warnings}</p>
        </div>

        {/* Display grounding sources if Google Search was used for information verification. */}
        {report.sources && report.sources.length > 0 && (
          <Section title="Mevzuat Kaynakları ve Dayanaklar" accent="slate" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>}>
            <div className="flex flex-wrap gap-2">
              {report.sources.map((source, idx) => (
                <a 
                  key={idx} 
                  href={source.uri} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center px-4 py-2 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-all no-print"
                >
                  {source.title}
                </a>
              ))}
            </div>
            <div className="hidden print:block text-[10px] space-y-1">
              {report.sources.map((s, idx) => <div key={idx}><span className="font-bold">{s.title}:</span> {s.uri}</div>)}
            </div>
          </Section>
        )}
      </div>

      {/* Seçenekler Paneli */}
      <div className="mt-12 p-8 bg-slate-900 rounded-[2.5rem] shadow-2xl no-print">
        <h4 className="text-white font-bold text-xl mb-6 flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
          Doküman İşlemleri
        </h4>
        <div className="grid sm:grid-cols-3 gap-4">
          <button onClick={handleDownloadPDF} className="flex flex-col items-center justify-center p-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[2rem] transition-all group">
            <svg className="w-8 h-8 mb-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
            <span className="font-bold">PDF Olarak İndir</span>
          </button>
          
          <button onClick={onVerifyCert} className="flex flex-col items-center justify-center p-6 bg-slate-800 hover:bg-slate-700 text-white rounded-[2rem] transition-all group">
            <svg className="w-8 h-8 mb-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            <span className="font-bold">Sertifika Sorgula</span>
          </button>

          <button onClick={onReset} className="flex flex-col items-center justify-center p-6 bg-slate-700 hover:bg-slate-600 text-white rounded-[2rem] transition-all group">
            <svg className="w-8 h-8 mb-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            <span className="font-bold">Yeni Analiz</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportView;
