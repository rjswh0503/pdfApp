import React, { useRef } from 'react';

interface FileUploaderProps {
  onFilesSelected: (files: File[]) => void;
  translations: {
    title: string;
    sub: string;
    btn: string;
  };
  isDark?: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFilesSelected, translations, isDark }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      onFilesSelected(Array.from(e.target.files));
      e.target.value = '';
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full group">
      <div 
        onClick={handleClick}
        className={`relative border-[3px] border-dashed rounded-[2rem] p-12 text-center cursor-pointer transition-all duration-300 ${
          isDark 
          ? 'border-slate-700 bg-slate-800/50 hover:border-indigo-500 hover:bg-slate-800' 
          : 'border-slate-200 bg-slate-50/50 hover:border-indigo-400 hover:bg-indigo-50/30'
        }`}
      >
        <input 
          type="file" 
          multiple 
          accept="image/*, .pdf, .docx, .txt" 
          className="hidden" 
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        <div className="flex flex-col items-center gap-6">
          <div className={`w-20 h-20 rounded-3xl shadow-sm flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${
            isDark ? 'bg-slate-700 text-indigo-400' : 'bg-white text-indigo-500'
          }`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <p className={`text-2xl font-black tracking-tight mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>{translations.title}</p>
            <p className="text-slate-400 font-medium">{translations.sub}</p>
          </div>
          <button className={`px-8 py-3 rounded-2xl font-bold transition-all shadow-sm border ${
            isDark 
            ? 'bg-slate-700 text-white border-slate-600 hover:bg-white hover:text-slate-900 hover:border-white' 
            : 'bg-white text-slate-900 border-slate-200 hover:bg-slate-900 hover:text-white hover:border-slate-900'
          }`}>
            {translations.btn}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FileUploader;
