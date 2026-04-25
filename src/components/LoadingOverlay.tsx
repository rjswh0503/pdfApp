import React from 'react';

interface LoadingOverlayProps {
  message: string;
  isDark: boolean;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ message, isDark }) => {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 transition-all duration-500 bg-black/20 backdrop-blur-md">
      <div className={`${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'} p-12 rounded-[3rem] shadow-2xl border flex flex-col items-center gap-8 max-w-sm w-full animate-in zoom-in-95 duration-300`}>
        
        {/* Animated Icon Container */}
        <div className="relative w-24 h-24">
          {/* Main Document Icon */}
          <div className="absolute inset-0 bg-indigo-500 rounded-2xl shadow-lg flex items-center justify-center animate-bounce-slow">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          
          {/* Flying Particles */}
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-purple-400 rounded-lg shadow-md animate-fly-in-1 opacity-0 flex items-center justify-center">
            <div className="w-4 h-0.5 bg-white rounded-full"></div>
          </div>
          <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-pink-400 rounded-lg shadow-md animate-fly-in-2 opacity-0 delay-300 flex items-center justify-center text-[10px] text-white font-bold">
            +
          </div>
        </div>

        {/* Text Area */}
        <div className="text-center space-y-3">
          <h3 className={`text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {message}
          </h3>
          <div className="flex justify-center gap-1.5">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes fly-in {
          0% { transform: translate(40px, 40px) rotate(45deg); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translate(0, 0) rotate(0deg); opacity: 0; }
        }
        .animate-bounce-slow {
          animation: bounce-slow 2s infinite ease-in-out;
        }
        .animate-fly-in-1 {
          animation: fly-in 1.5s infinite ease-out;
        }
        .animate-fly-in-2 {
          animation: fly-in 1.8s infinite ease-out 0.4s;
        }
      `}</style>
    </div>
  );
};

export default LoadingOverlay;
