import React from 'react';

interface FileItem {
  id: string;
  file: File;
  previewUrl: string | null;
}

interface FileListProps {
  files: FileItem[];
  onRemove: (id: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  title: string;
  isDark?: boolean;
}

const FileList: React.FC<FileListProps> = ({ files, onRemove, onMove, title, isDark }) => {
  if (files.length === 0) return null;

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${isDark ? 'text-indigo-400' : 'text-indigo-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    }
    if (file.type === 'application/pdf') {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      );
    }
    return (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    );
  };

  return (
    <div className="w-full mt-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-6">
        <h3 className={`text-xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>{title}</h3>
      </div>
      <div className="grid gap-3">
        {files.map((item, index) => (
          <div key={item.id} className={`group flex items-center gap-4 p-3 pr-4 rounded-2xl border transition-all duration-200 ${
            isDark 
            ? 'bg-slate-800/40 hover:bg-slate-800 border-transparent hover:border-slate-700' 
            : 'bg-slate-50/50 hover:bg-white border-transparent hover:border-slate-200 hover:shadow-sm'
          }`}>
            <div className="flex flex-col items-center justify-center gap-1">
              <button 
                onClick={() => onMove(item.id, 'up')}
                disabled={index === 0}
                className={`p-1 rounded-md transition-all ${isDark ? 'hover:bg-slate-700 disabled:opacity-0' : 'hover:bg-slate-200 disabled:opacity-0'}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                </svg>
              </button>
              <span className={`font-black text-xs transition-colors ${isDark ? 'text-slate-600 group-hover:text-indigo-400' : 'text-slate-300 group-hover:text-indigo-400'}`}>{index + 1}</span>
              <button 
                onClick={() => onMove(item.id, 'down')}
                disabled={index === files.length - 1}
                className={`p-1 rounded-md transition-all ${isDark ? 'hover:bg-slate-700 disabled:opacity-0' : 'hover:bg-slate-200 disabled:opacity-0'}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            <div className={`w-14 h-14 rounded-xl overflow-hidden border flex items-center justify-center flex-shrink-0 shadow-sm ${
              isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white'
            }`}>
              {item.previewUrl ? (
                <img src={item.previewUrl} alt="preview" className="w-full h-full object-cover" />
              ) : (
                getFileIcon(item.file)
              )}
            </div>

            <div className="flex-grow overflow-hidden text-left">
              <p className={`text-sm font-bold truncate mb-0.5 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{item.file.name}</p>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded-md tracking-wider ${
                  isDark ? 'bg-slate-700 text-slate-400' : 'bg-slate-200 text-slate-500'
                }`}>
                  {item.file.name.split('.').pop()}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {(item.file.size / 1024).toFixed(1)} KB
                </span>
              </div>
            </div>

            <button 
              onClick={() => onRemove(item.id)}
              className={`p-2.5 rounded-xl transition-all ${isDark ? 'text-slate-600 hover:text-rose-400 hover:bg-rose-500/10' : 'text-slate-300 hover:text-rose-500 hover:bg-rose-50'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FileList;
