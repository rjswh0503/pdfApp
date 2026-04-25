import { useState, useCallback, useEffect } from 'react'
import { PDFDocument, rgb } from 'pdf-lib'
import mammoth from 'mammoth'
import FileUploader from './components/FileUploader'
import FileList from './components/FileList'
import AdPlaceholder from './components/AdPlaceholder'
import LoadingOverlay from './components/LoadingOverlay'

// GA4 Event Tracking Helper
const trackEvent = (eventName: string, params?: object) => {
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', eventName, params);
  }
};

interface FileItem {
  id: string;
  file: File;
  previewUrl: string | null;
}

type Language = 'ko' | 'en';

const translations = {
  ko: {
    title: 'All-in-One PDF',
    subtitle: '여러 파일을 모아서 하나의 PDF로 합치세요',
    securityBanner: '개인정보 보호: 모든 파일은 서버로 전송되지 않고 브라우저에서 즉시 처리됩니다.',
    dropzoneTitle: '변환할 파일들을 선택하거나 드래그하세요',
    dropzoneSub: '이미지, PDF, Word(docx), 텍스트 파일을 지원합니다',
    selectBtn: '파일 선택하기',
    addedFiles: '추가된 파일',
    saveBtn: 'PDF로 저장하기',
    saving: '변환 및 합치는 중...',
    trust1Title: '100% 보안 보장',
    trust1Sub: '파일이 서버를 거치지 않아 유출 걱정이 없습니다.',
    trust2Title: '빠른 변환 속도',
    trust2Sub: '기기 성능을 활용하여 즉각적으로 PDF를 생성합니다.',
    trust3Title: '완전 무료 이용',
    trust3Sub: '횟수 제한 없이 모든 기능을 무료로 이용하세요.',
    faqTitle: '자주 묻는 질문 (FAQ)',
    guideTitle: 'PDF 변환 및 합치기 가이드',
    footerNote: '업로드하신 파일은 서버로 전송되지 않으며, 브라우저 내에서만 안전하게 처리됩니다.',
    terms: '이용약관',
    privacy: '개인정보처리방침',
    contact: '문의하기',
    cookieNote: '이 사이트는 서비스 개선을 위해 쿠키를 사용합니다.',
    cookieBtn: '동의함'
  },
  en: {
    title: 'All-in-One PDF',
    subtitle: 'Merge multiple files into a single PDF document',
    securityBanner: 'Privacy: All files are processed locally in your browser and never sent to a server.',
    dropzoneTitle: 'Select or drag files to convert',
    dropzoneSub: 'Supports Images, PDF, Word(docx), and Text files',
    selectBtn: 'Select Files',
    addedFiles: 'Added Files',
    saveBtn: 'Save to PDF',
    saving: 'Converting & Merging...',
    trust1Title: '100% Secure',
    trust1Sub: 'Files never leave your device, ensuring total privacy.',
    trust2Title: 'Lightning Fast',
    trust2Sub: 'Instant conversion using your device\'s local power.',
    trust3Title: 'Totally Free',
    trust3Sub: 'Unlimited usage of all features at no cost.',
    faqTitle: 'Frequently Asked Questions',
    guideTitle: 'How to Convert & Merge PDF',
    footerNote: 'Your files are processed securely in your browser and are never uploaded to our servers.',
    terms: 'Terms of Use',
    privacy: 'Privacy Policy',
    contact: 'Contact Us',
    cookieNote: 'This site uses cookies to improve your experience.',
    cookieBtn: 'Accept'
  }
};

const faqData = {
  ko: [
    { q: "내 파일이 서버에 저장되나요?", a: "아니요. 모든 변환 과정은 당신의 브라우저에서 100% 로컬로 진행됩니다. 파일은 어디에도 전송되지 않습니다." },
    { q: "변환 가능한 파일 형식은 무엇인가요?", a: "JPG, PNG, PDF, Word(.docx), TXT 파일을 지원하며 하나의 PDF로 합칠 수 있습니다." },
    { q: "사용 횟수 제한이 있나요?", a: "전혀 없습니다. 완전 무료이며 무제한으로 사용 가능합니다." }
  ],
  en: [
    { q: "Are my files stored on a server?", a: "No. All conversion processes happen 100% locally in your browser. Your files are never uploaded or sent anywhere." },
    { q: "Which file formats are supported?", a: "We support JPG, PNG, PDF, Word (.docx), and TXT files. You can merge them all into a single PDF." },
    { q: "Is there a limit on usage?", a: "None at all. It is completely free and you can use it as many times as you want." }
  ]
};

function App() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lang, setLang] = useState<Language>('ko');
  const [showCookie, setShowCookie] = useState(true);
  const [activeTab, setActiveTab] = useState<'tool' | 'terms' | 'privacy'>('tool');
  const [isDark, setIsDark] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [lang, isDark]);

  const handleFilesSelected = useCallback((newFiles: File[]) => {
    trackEvent('file_upload', { count: newFiles.length });
    const fileItems = newFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
    }));
    setFiles(prev => [...prev, ...fileItems]);
  }, []);

  const handleRemove = useCallback((id: string) => {
    setFiles(prev => {
      const item = prev.find(f => f.id === id);
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return prev.filter(f => f.id !== id);
    });
  }, []);

  const handleMove = useCallback((id: string, direction: 'up' | 'down') => {
    setFiles(prev => {
      const index = prev.findIndex(f => f.id === id);
      if (index === -1) return prev;
      
      const newFiles = [...prev];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      
      if (targetIndex >= 0 && targetIndex < newFiles.length) {
        [newFiles[index], newFiles[targetIndex]] = [newFiles[targetIndex], newFiles[index]];
      }
      return newFiles;
    });
  }, []);

  const convertToPDF = async () => {
    if (files.length === 0) return;
    setIsGenerating(true);
    trackEvent('generate_pdf', { file_count: files.length });
    try {
      const mergedPdf = await PDFDocument.create();
      for (const fileItem of files) {
        const file = fileItem.file;
        const extension = file.name.split('.').pop()?.toLowerCase();
        if (file.type === 'application/pdf') {
          const pdfBytes = await file.arrayBuffer();
          const pdfDoc = await PDFDocument.load(pdfBytes);
          const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
          copiedPages.forEach((page) => mergedPdf.addPage(page));
        } else if (file.type.startsWith('image/')) {
          const imgBytes = await file.arrayBuffer();
          let image;
          if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
            image = await mergedPdf.embedJpg(imgBytes);
          } else {
            image = await mergedPdf.embedPng(imgBytes);
          }
          const page = mergedPdf.addPage();
          const { width, height } = image.scaleToFit(page.getWidth() - 40, page.getHeight() - 40);
          page.drawImage(image, { x: (page.getWidth() - width) / 2, y: (page.getHeight() - height) / 2, width, height });
        } else if (extension === 'docx') {
          const arrayBuffer = await file.arrayBuffer();
          const result = await mammoth.extractRawText({ arrayBuffer });
          const text = result.value;
          const page = mergedPdf.addPage();
          page.drawText(text.slice(0, 2000), { x: 50, y: page.getHeight() - 50, size: 10, color: rgb(0, 0, 0) });
        } else if (file.type === 'text/plain' || extension === 'txt') {
          const text = await file.text();
          const page = mergedPdf.addPage();
          page.drawText(text.slice(0, 2000), { x: 50, y: page.getHeight() - 50, size: 10, color: rgb(0, 0, 0) });
        }
      }
      const pdfBytes = await mergedPdf.save();
      const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'all-in-one.pdf';
      link.click();
    } catch (error) {
      console.error('Conversion failed:', error);
      alert('Error occurred.');
    } finally {
      setIsGenerating(false);
    }
  };

  const changeLang = (l: Language) => {
    setLang(l);
    trackEvent('change_language', { lang: l });
  };

  const toggleTab = (tab: 'tool' | 'terms' | 'privacy') => {
    setActiveTab(tab);
    trackEvent('navigate_tab', { tab });
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-[#f8fafc] text-slate-900'} py-8 px-4 flex flex-col items-center font-sans relative`}>
      {/* Loading Overlay */}
      {isGenerating && <LoadingOverlay message={t.saving} isDark={isDark} />}

      {/* Navbar */}
      <nav className="w-full max-w-5xl flex justify-between items-center mb-6">
        <div className="flex gap-4 items-center">
          <button onClick={() => toggleTab('tool')} className="flex items-center gap-2 group">
            <img src="/logo.svg" alt="logo" className="h-10 w-10 group-hover:rotate-6 transition-transform" />
            <span className={`font-black text-xl tracking-tighter hidden sm:block ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>All-in-One PDF</span>
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => {
              setIsDark(!isDark);
              trackEvent('toggle_dark_mode', { is_dark: !isDark });
            }}
            className={`p-2 rounded-xl border ${isDark ? 'bg-slate-800 border-slate-700 text-yellow-400' : 'bg-white border-slate-200 text-slate-500'} shadow-sm transition-all`}
          >
            {isDark ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" /></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" /></svg>
            )}
          </button>
          <div className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} p-1 rounded-xl shadow-sm border flex gap-1`}>
            <button onClick={() => changeLang('ko')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${lang === 'ko' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>KO</button>
            <button onClick={() => changeLang('en')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${lang === 'en' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>EN</button>
          </div>
        </div>
      </nav>

      {activeTab === 'tool' ? (
        <>
          <AdPlaceholder className="w-full max-w-4xl mb-8 h-24" />
          <div className="w-full max-w-2xl mb-6">
            <div className={`${isDark ? 'bg-emerald-950/30 border-emerald-900/50' : 'bg-emerald-50 border-emerald-100'} border rounded-2xl p-4 flex items-center gap-3 shadow-sm`}>
              <div className="bg-emerald-500 p-1.5 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944a11.954 11.954 0 007.834 3.055 1.15 1.15 0 01.833 1.111v3.222c0 9.007-10.034 11.458-10.034 11.458a.5.5 0 01-.266 0s-10.034-2.451-10.034-11.458V6.11a1.15 1.15 0 01.833-1.111zM10 4.333a9.912 9.912 0 01-7 2.722v2.122c0 7.333 7.822 9.5 7 9.5s7-2.167 7-9.5V7.055a9.912 9.912 0 01-7-2.722z" clipRule="evenodd" /></svg></div>
              <p className={`${isDark ? 'text-emerald-400' : 'text-emerald-700'} text-xs sm:text-sm font-bold`}>{t.securityBanner}</p>
            </div>
          </div>

          <div className={`w-full max-w-2xl ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} rounded-[2rem] shadow-2xl p-8 sm:p-12 border relative overflow-hidden transition-colors`}>
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
            <header className="text-center mb-12">
              <div className="flex justify-center mb-6">
                <img src="/logo.svg" alt="logo large" className="h-20 w-20 shadow-xl rounded-3xl" />
              </div>
              <h1 className={`text-5xl font-black bg-clip-text text-transparent ${isDark ? 'bg-gradient-to-br from-white to-slate-400' : 'bg-gradient-to-br from-slate-900 to-slate-600'} tracking-tighter mb-4`}>{t.title}</h1>
              <p className="text-slate-400 font-medium text-lg leading-relaxed">{t.subtitle}</p>
            </header>
            <main>
              <FileUploader onFilesSelected={handleFilesSelected} translations={{ title: t.dropzoneTitle, sub: t.dropzoneSub, btn: t.selectBtn }} isDark={isDark} />
              <FileList files={files} onRemove={handleRemove} onMove={handleMove} title={`${t.addedFiles} (${files.length})`} isDark={isDark} />
              {files.length > 0 && (
                <div className="mt-12 flex flex-col items-center gap-6">
                  <button onClick={convertToPDF} disabled={isGenerating} className={`group relative w-full h-16 ${isDark ? 'bg-indigo-600 hover:bg-indigo-500' : 'bg-slate-900 hover:bg-black'} text-white font-black rounded-2xl text-xl shadow-xl transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3 overflow-hidden`}>
                    <div className="absolute inset-0 w-1/4 h-full bg-white/10 skew-x-[-20deg] group-hover:translate-x-[400%] transition-transform duration-700" />
                    <span>{t.saveBtn}</span>
                  </button>
                </div>
              )}
            </main>
          </div>

          <section className="w-full max-w-4xl mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[t.trust1Title, t.trust2Title, t.trust3Title].map((title, i) => (
              <div key={i} className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} p-8 rounded-[2rem] shadow-sm border transition-all hover:shadow-md hover:-translate-y-1`}>
                <h3 className={`font-black text-xl ${isDark ? 'text-white' : 'text-slate-900'} mb-3 tracking-tight`}>{title}</h3>
                <p className="text-slate-400 text-sm font-medium leading-relaxed">{[t.trust1Sub, t.trust2Sub, t.trust3Sub][i]}</p>
              </div>
            ))}
          </section>

          <section className={`w-full max-w-4xl mt-20 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} rounded-[2rem] p-10 border shadow-sm`}>
            <h2 className={`text-3xl font-black ${isDark ? 'text-white' : 'text-slate-900'} mb-8 tracking-tight`}>{t.faqTitle}</h2>
            <div className="space-y-8">
              {faqData[lang].map((faq, i) => (
                <div key={i} className="space-y-2">
                  <h4 className={`font-bold text-lg ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>Q. {faq.q}</h4>
                  <p className="text-slate-400 font-medium leading-relaxed">A. {faq.a}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="w-full max-w-4xl mt-12 mb-20 px-6">
            <h2 className={`text-2xl font-black ${isDark ? 'text-slate-200' : 'text-slate-800'} mb-6`}>{t.guideTitle}</h2>
            <div className="space-y-4 text-slate-400 font-medium">
              <p>1. {lang === 'ko' ? '위 영역에 변환하고자 하는 이미지나 문서를 선택하여 올립니다.' : '1. Select and upload files in the area above.'}</p>
              <p>2. {lang === 'ko' ? '업로드된 파일의 순서를 확인하고 조정합니다.' : '2. Check and adjust the file order.'}</p>
              <p>3. {lang === 'ko' ? '"PDF로 저장하기" 버튼을 눌러 다운로드합니다.' : '3. Click "Save to PDF" to download.'}</p>
            </div>
          </section>
        </>
      ) : (
        <div className={`w-full max-w-3xl ${isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-white border-slate-100 text-slate-500'} p-12 rounded-[2rem] shadow-sm my-10 border`}>
          <h2 className={`text-3xl font-black mb-6 tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>{activeTab === 'terms' ? t.terms : t.privacy}</h2>
          <div className="leading-relaxed font-medium">
            {activeTab === 'terms' ? (
              <p>본 서비스는 무료로 제공되며, 사용자가 입력한 파일은 어떠한 경우에도 서버에 저장되거나 전송되지 않습니다. 모든 권리와 책임은 사용자에게 있습니다.</p>
            ) : (
              <>
                <p>우리는 어떠한 개인정보도 수집하지 않습니다. 파일 처리는 전적으로 클라이언트(브라우저) 측에서 발생합니다.</p>
                <p className="mt-4 font-bold text-indigo-400 text-lg">Contact: rjswh1234@gmail.com</p>
              </>
            )}
            <button onClick={() => toggleTab('tool')} className={`mt-8 ${isDark ? 'bg-indigo-600 hover:bg-indigo-500' : 'bg-slate-900 hover:bg-black'} text-white px-6 py-2 rounded-xl font-bold transition-colors`}>Back to Tool</button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-auto w-full max-w-4xl flex flex-col items-center gap-10">
        <AdPlaceholder className="w-full h-24" />
        <div className="flex flex-col items-center gap-6 text-center mb-12">
          <div className="flex gap-8 text-sm font-bold text-slate-400">
            <button onClick={() => toggleTab('terms')} className="hover:text-indigo-400 transition-colors">{t.terms}</button>
            <button onClick={() => toggleTab('privacy')} className="hover:text-indigo-400 transition-colors">{t.privacy}</button>
          </div>
          <p className="text-slate-500 text-xs leading-relaxed font-medium">{t.footerNote}</p>
          <p className="text-slate-600 text-[10px] font-bold tracking-widest uppercase">© 2026 ALL-IN-ONE PDF TOOL</p>
        </div>
      </footer>

      {showCookie && (
        <div className={`fixed bottom-6 right-6 left-6 sm:left-auto sm:w-80 ${isDark ? 'bg-slate-800 border border-slate-700' : 'bg-slate-900'} text-white p-5 rounded-2xl shadow-2xl flex flex-col gap-4 z-50 animate-in fade-in slide-in-from-bottom-4`}>
          <p className="text-xs font-medium opacity-90 leading-relaxed">{t.cookieNote}</p>
          <button onClick={() => {
            setShowCookie(false);
            trackEvent('accept_cookies');
          }} className="bg-indigo-500 hover:bg-indigo-600 text-white py-2 rounded-xl text-xs font-black transition-all">{t.cookieBtn}</button>
        </div>
      )}
    </div>
  )
}

export default App
