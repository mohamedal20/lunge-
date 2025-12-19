import React, { useState, useRef } from 'react';
import { editImageWithGemini } from '../services/geminiService';
import { Wand2, RefreshCw, Download, Camera, Loader2, AlertCircle, Share2 } from 'lucide-react';

const CreativeCorner: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setEditedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!selectedImage || !prompt.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const result = await editImageWithGemini(selectedImage, prompt);
      setEditedImage(result);
    } catch (err: any) {
      setError(err.message || 'Processing failed. System error.');
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setSelectedImage(null);
    setEditedImage(null);
    setPrompt('');
    setError(null);
  };

  return (
    <div className="h-full flex flex-col p-8 max-w-7xl mx-auto space-y-8 overflow-y-auto pb-24">
      <div className="flex items-end justify-between border-b border-gray-200 pb-6">
        <div>
          <h2 className="text-3xl font-light text-gray-900 tracking-tight">Regus Innovation Lab</h2>
          <p className="text-gray-400 text-sm mt-1 uppercase tracking-widest font-medium">Experimental AI Media Processing</p>
        </div>
        <div className="bg-[#002D72] text-white text-[10px] px-3 py-1 rounded font-bold uppercase tracking-widest">
          Powered by Gemini 2.5
        </div>
      </div>

      {!selectedImage ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 min-h-[450px] bg-white border border-gray-100 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-[#002D72]/50 hover:bg-[#F8F9FA] transition-all group shadow-sm"
        >
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Camera className="w-8 h-8 text-[#002D72]" />
          </div>
          <h3 className="text-lg font-medium text-gray-800">Upload Media Asset</h3>
          <p className="text-gray-400 text-xs mt-2 uppercase tracking-widest">Click to browse or drop files</p>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-12 h-full">
          {/* Image Display Area */}
          <div className="flex-1 space-y-6">
            <div className="relative aspect-video bg-[#1D1D1B] rounded-lg overflow-hidden shadow-2xl ring-1 ring-white/10 flex items-center justify-center">
               <img 
                 src={editedImage || selectedImage} 
                 alt="Visualization" 
                 className="w-full h-full object-contain"
               />
               {isLoading && (
                 <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-md">
                   <div className="w-16 h-16 relative">
                      <div className="absolute inset-0 border-2 border-white/20 rounded-full"></div>
                      <div className="absolute inset-0 border-t-2 border-[#009CDE] rounded-full animate-spin"></div>
                   </div>
                   <p className="text-white text-xs mt-6 font-bold uppercase tracking-[0.3em]">Processing Asset...</p>
                 </div>
               )}
            </div>
            
            <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-100">
              <button onClick={reset} className="text-gray-400 hover:text-red-600 flex items-center gap-2 text-xs font-bold uppercase tracking-widest transition-colors">
                <RefreshCw className="w-3 h-3" /> Clear Session
              </button>
              <div className="flex gap-4">
                {editedImage && (
                  <>
                    <button className="text-gray-400 hover:text-[#002D72] flex items-center gap-2 text-xs font-bold uppercase tracking-widest transition-colors">
                      <Share2 className="w-3 h-3" /> Share
                    </button>
                    <a 
                      href={editedImage} 
                      download="regus-innovation-lab.png"
                      className="bg-[#002D72] text-white px-6 py-2 rounded text-xs font-bold uppercase tracking-widest hover:bg-[#003d99] shadow-lg flex items-center gap-2"
                    >
                      <Download className="w-3 h-3" /> Export
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="lg:w-80 flex flex-col gap-6">
            <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                Modification Prompt
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe professional edits..."
                className="w-full h-40 p-4 rounded bg-gray-50 border-none focus:ring-1 focus:ring-[#002D72] text-sm resize-none"
              />
              
              <div className="mt-6 flex flex-wrap gap-2">
                 {['Minimalist Arch', 'Bauhaus Filter', 'Sketch Style', 'Modern Lighting'].map(s => (
                   <button 
                     key={s}
                     onClick={() => setPrompt(s)}
                     className="px-3 py-1.5 bg-gray-100 text-gray-500 text-[10px] font-bold uppercase tracking-widest rounded hover:bg-[#002D72] hover:text-white transition-all"
                   >
                     {s}
                   </button>
                 ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className={`
                w-full py-5 rounded font-bold uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 shadow-xl transition-all
                ${isLoading || !prompt.trim()
                  ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                  : 'bg-[#002D72] text-white hover:bg-[#003d99] hover:translate-y-[-2px]'
                }
              `}
            >
              <Wand2 className="w-4 h-4" />
              {isLoading ? 'Computing...' : 'Initialize Processing'}
            </button>
            
            {error && (
              <div className="bg-red-50 text-red-700 p-4 rounded border border-red-100 text-[10px] font-bold uppercase tracking-widest flex items-start gap-3">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CreativeCorner;