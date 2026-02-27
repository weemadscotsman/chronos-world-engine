
import React from 'react';

interface KeySelectionOverlayProps {
  onKeySelected: () => void;
}

const KeySelectionOverlay: React.FC<KeySelectionOverlayProps> = ({ onKeySelected }) => {
  const handleOpenKeySelection = async () => {
    // @ts-ignore
    if (typeof window.aistudio !== 'undefined') {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      // Assume success as per guidelines to avoid race conditions
      onKeySelected();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl">
      <div className="max-w-md w-full p-8 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl text-center">
        <div className="w-20 h-20 bg-blue-600/20 rounded-2xl flex items-center justify-center mx-auto mb-8 text-blue-500">
          <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
        </div>
        
        <h2 className="text-3xl font-bold mb-4 tracking-tight">Key Required</h2>
        <p className="text-gray-400 mb-8 leading-relaxed">
          Chronos Engine requires a paid Google Cloud Project API key to generate video worlds using Veo 3.1.
        </p>
        
        <div className="space-y-4">
          <button 
            onClick={handleOpenKeySelection}
            className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98]"
          >
            SELECT API KEY
          </button>
          
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="block text-sm text-gray-500 hover:text-blue-400 underline underline-offset-4 transition-colors"
          >
            Learn more about billing
          </a>
        </div>
      </div>
    </div>
  );
};

export default KeySelectionOverlay;
