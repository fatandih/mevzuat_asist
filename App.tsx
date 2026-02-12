
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Step, ProductData, RegulatoryReport, CertificateAnalysis } from './types';
import { analyzeProductImage, generateRegulatoryReport, verifyCertificate } from './geminiService';
import ChatBubble from './components/ChatBubble';
import ReportView from './components/ReportView';
import CertificateVerifier from './components/CertificateVerifier';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<Step>(Step.PRODUCT_NAME);
  const [productData, setProductData] = useState<ProductData>({
    name: '',
    voltage: '',
    hasWireless: false,
    purpose: '',
    environment: ''
  });
  const [report, setReport] = useState<RegulatoryReport | null>(null);
  const [certAnalysis, setCertAnalysis] = useState<CertificateAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isFirstVisit, setIsFirstVisit] = useState(true);
  const [messages, setMessages] = useState<{ role: 'bot' | 'user', content: string }[]>([
    { role: 'bot', content: 'Hoş geldiniz! Ben Teknik Mevzuat Uzmanıyım. Bugün ne yapmak istersiniz?' }
  ]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const certInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsFirstVisit(false);
    setLoading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setMessages(prev => [...prev, { role: 'user', content: 'Ürün fotoğrafı yüklendi.' }]);
      try {
        const productName = await analyzeProductImage(base64);
        setProductData(prev => ({ ...prev, name: productName, image: base64 }));
        setTimeout(() => {
          setMessages(prev => [...prev, { role: 'bot', content: `Analiz sonucuna göre bu bir "${productName}". Ürünün çalışma voltajı nedir? (Örn: 230V, Bataryalı vb.)` }]);
          setCurrentStep(Step.VOLTAGE);
          setLoading(false);
        }, 600);
      } catch (err) {
        setMessages(prev => [...prev, { role: 'bot', content: 'Üzgünüm, fotoğrafı işleyemedim. Lütfen ürün ismini yazarak devam edin.' }]);
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCertUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      try {
        const analysis = await verifyCertificate(base64, productData.name ? productData : { ...productData, name: 'İncelenen Belge' });
        setCertAnalysis(analysis);
      } catch (error) {
        alert("Belge analizi sırasında teknik bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleInputSubmit = async (text: string) => {
    setMessages(prev => [...prev, { role: 'user', content: text }]);
    switch (currentStep) {
      case Step.PRODUCT_NAME:
        setProductData(prev => ({ ...prev, name: text }));
        setTimeout(() => {
          setMessages(prev => [...prev, { role: 'bot', content: 'Ürünün çalışma voltajı nedir? (Örn: 230V, 12V, Bataryalı veya Manuel)' }]);
          setCurrentStep(Step.VOLTAGE);
        }, 300);
        break;
      case Step.VOLTAGE:
        setProductData(prev => ({ ...prev, voltage: text }));
        setTimeout(() => {
          setMessages(prev => [...prev, { role: 'bot', content: 'Üründe radyo frekansı yayan (Wi-Fi, Bluetooth) bir modül var mı?' }]);
          setCurrentStep(Step.WIRELESS);
        }, 300);
        break;
      case Step.WIRELESS:
        const hasWireless = text.toLowerCase().includes('evet') || text.toLowerCase().includes('var');
        setProductData(prev => ({ ...prev, hasWireless }));
        setTimeout(() => {
          setMessages(prev => [...prev, { role: 'bot', content: 'Ürünün kullanım amacı nedir? (Ev tipi, oyuncak, endüstriyel vb.)' }]);
          setCurrentStep(Step.PURPOSE);
        }, 300);
        break;
      case Step.PURPOSE:
        setProductData(prev => ({ ...prev, purpose: text }));
        setTimeout(() => {
          setMessages(prev => [...prev, { role: 'bot', content: 'Çalışma ortamı nasıl? (Su/toz teması veya dış mekan kullanımı var mı?)' }]);
          setCurrentStep(Step.ENVIRONMENT);
        }, 300);
        break;
      case Step.ENVIRONMENT:
        setProductData(prev => ({ ...prev, environment: text }));
        setLoading(true);
        try {
          const result = await generateRegulatoryReport({ ...productData, environment: text });
          setReport(result);
          setCurrentStep(Step.REPORT);
        } catch (error) {
          setMessages(prev => [...prev, { role: 'bot', content: 'Rapor oluşturulamadı. Lütfen bilgileri kontrol edip tekrar deneyin.' }]);
        } finally {
          setLoading(false);
        }
        break;
    }
  };

  const reset = () => {
    setCurrentStep(Step.PRODUCT_NAME);
    setProductData({ name: '', voltage: '', hasWireless: false, purpose: '', environment: '' });
    setReport(null);
    setCertAnalysis(null);
    setInputValue('');
    setIsFirstVisit(true);
    setMessages([{ role: 'bot', content: 'Hoş geldiniz! Ben Teknik Mevzuat Uzmanıyım. Bugün ne yapmak istersiniz?' }]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-indigo-100">
      <nav className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-xl border-b border-slate-200 no-print">
        <div className="max-w-3xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <span className="font-bold text-slate-800">MevzuatAsistanı</span>
          </div>
          <button onClick={reset} className="text-xs font-bold px-4 py-2 bg-slate-100 text-slate-600 rounded-full hover:bg-slate-200 transition-colors">Sıfırla</button>
        </div>
      </nav>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-6 md:py-8">
        {/* Görsel titremeyi önlemek için sadece değişen kısımlara key atandı */}
        <div key={currentStep === Step.REPORT || currentStep === Step.VERIFY_CERTIFICATE ? 'report' : 'chat'} className="animate-content">
          {currentStep === Step.REPORT || currentStep === Step.VERIFY_CERTIFICATE ? (
            <div className="space-y-8">
              {currentStep === Step.REPORT && report && (
                <ReportView 
                  report={report} 
                  onReset={reset} 
                  productName={productData.name} 
                  onVerifyCert={() => setCurrentStep(Step.VERIFY_CERTIFICATE)} 
                />
              )}
              {currentStep === Step.VERIFY_CERTIFICATE && (
                <CertificateVerifier 
                  loading={loading}
                  analysis={certAnalysis}
                  onUpload={() => certInputRef.current?.click()}
                  onBack={() => {
                    if (report) setCurrentStep(Step.REPORT);
                    else reset();
                    setCertAnalysis(null);
                  }}
                />
              )}
              <input type="file" ref={certInputRef} onChange={handleCertUpload} className="hidden" accept="image/*,application/pdf" />
            </div>
          ) : (
            <div className="h-[calc(100vh-12rem)] flex flex-col bg-white border border-slate-200 rounded-[2rem] shadow-xl overflow-hidden">
              <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6">
                {messages.map((msg, idx) => <ChatBubble key={idx} role={msg.role} content={msg.content} />)}
                {isFirstVisit && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 animate-bubble">
                    <button onClick={() => { setIsFirstVisit(false); setCurrentStep(Step.PRODUCT_NAME); }} className="p-6 bg-white border border-slate-200 rounded-3xl text-left hover:border-indigo-400 hover:shadow-lg transition-all group">
                      <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg></div>
                      <h4 className="font-bold text-slate-800">Mevzuat Analizi</h4>
                      <p className="text-xs text-slate-500 mt-1">Ürününüzün kurallarını saniyeler içinde belirleyin.</p>
                    </button>
                    <button onClick={() => { setIsFirstVisit(false); setCurrentStep(Step.VERIFY_CERTIFICATE); }} className="p-6 bg-indigo-600 border border-indigo-500 rounded-3xl text-left hover:shadow-lg transition-all group">
                      <div className="w-12 h-12 bg-white/20 text-white rounded-2xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg></div>
                      <h4 className="font-bold text-white">Sertifika Sorgula</h4>
                      <p className="text-xs text-indigo-100 mt-1">Elinizdeki test belgelerinin doğruluğunu denetleyin.</p>
                    </button>
                  </div>
                )}
                {loading && <div className="flex justify-start"><div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex space-x-2"><div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"></div><div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:-.15s]"></div><div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:-.3s]"></div></div></div>}
                <div ref={messagesEndRef} />
              </div>
              <div className="p-4 md:p-6 bg-slate-50 border-t border-slate-200 no-print">
                <form onSubmit={(e) => { e.preventDefault(); if(inputValue.trim()) { setIsFirstVisit(false); handleInputSubmit(inputValue.trim()); setInputValue(''); } }} className="relative flex items-center">
                  <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder="Cevabınızı buraya yazın..." className="w-full bg-white pl-5 pr-24 py-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all text-slate-700" disabled={loading} />
                  <div className="absolute right-2 flex items-center space-x-1">
                    <button onClick={() => fileInputRef.current?.click()} type="button" className="p-3 text-slate-400 hover:text-indigo-600 transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg></button>
                    <button type="submit" disabled={!inputValue.trim() || loading} className="p-3 bg-indigo-600 text-white rounded-xl shadow-lg hover:bg-indigo-700 transition-all"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14M12 5l7 7-7 7" /></svg></button>
                  </div>
                  <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                </form>
              </div>
            </div>
          )}
        </div>
      </main>
      <footer className="py-4 text-center no-print opacity-20 text-[10px] uppercase font-black tracking-widest">Compliance Engine v2.5 Stable</footer>
    </div>
  );
};

export default App;
