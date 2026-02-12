
import React from 'react';
import { CertificateAnalysis } from '../types';

interface CertificateVerifierProps {
  loading: boolean;
  analysis: CertificateAnalysis | null;
  onUpload: () => void;
  onBack: () => void;
}

const CertificateVerifier: React.FC<CertificateVerifierProps> = ({ loading, analysis, onUpload, onBack }) => {
  return (
    <div className="bg-white/90 p-8 rounded-[2.5rem] shadow-xl border border-white">
      <div className="flex items-center space-x-4 mb-8">
        <button onClick={onBack} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-2xl font-bold text-slate-800">Sertifika Doğrulama</h2>
      </div>

      {!analysis && !loading && (
        <div className="text-center py-12 animate-bubble">
          <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
          </div>
          <p className="text-slate-500 mb-8 max-w-sm mx-auto">Sertifikanızın fotoğrafını veya PDF dosyasını yükleyin.</p>
          <button onClick={onUpload} className="px-10 py-5 bg-indigo-600 text-white rounded-[2rem] font-bold shadow-xl shadow-indigo-100 hover:scale-105 transition-all">Dosya Seçin</button>
        </div>
      )}

      {loading && (
        <div className="py-20 text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-bold text-slate-700">Belge Analiz Ediliyor...</p>
        </div>
      )}

      {analysis && !loading && (
        <div className="space-y-6 animate-bubble">
          <div className={`p-6 rounded-3xl flex items-center space-x-4 ${
            analysis.status === 'valid' ? 'bg-emerald-50 border border-emerald-100' :
            analysis.status === 'warning' ? 'bg-amber-50 border border-amber-100' : 'bg-rose-50 border border-rose-100'
          }`}>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              analysis.status === 'valid' ? 'bg-emerald-500 text-white' :
              analysis.status === 'warning' ? 'bg-amber-500 text-white' : 'bg-rose-500 text-white'
            }`}>
              {analysis.status === 'valid' ? <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg> : <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
            </div>
            <div>
              <h4 className="font-black text-lg">{analysis.status === 'valid' ? 'BELGE UYUMLU' : 'DİKKAT: ŞÜPHELİ BELGE'}</h4>
              <p className="text-sm opacity-80">{analysis.summary}</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Kuruluş</p>
              <p className="font-bold text-slate-800">{analysis.issuer}</p>
            </div>
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Tarih</p>
              <p className="font-bold text-slate-800">{analysis.expiryDate || 'N/A'}</p>
            </div>
          </div>

          <div className="p-6 bg-indigo-50/50 rounded-2xl border border-indigo-100">
            <h5 className="font-bold text-indigo-900 text-sm mb-1">Önerimiz:</h5>
            <p className="text-sm text-indigo-800 leading-relaxed">{analysis.recommendations}</p>
          </div>

          <button onClick={onUpload} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg">Başka Belge Tara</button>
        </div>
      )}
    </div>
  );
};

export default CertificateVerifier;
