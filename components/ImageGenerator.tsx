
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { User, UserRole } from '../types';

interface ImageGeneratorProps {
  user: User;
}

const ImageGenerator: React.FC<ImageGeneratorProps> = ({ user }) => {
  // Hard guard for safety
  if (user.role !== UserRole.SUPER_ADMIN) {
    return (
      <div className="p-16 text-center bg-white rounded-[3rem] shadow-sm border border-slate-100 animate-fade-in">
        <div className="w-20 h-20 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mx-auto mb-6">
          <i className="fas fa-lock text-3xl"></i>
        </div>
        <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Restricted Access</h2>
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-2 px-12 leading-loose">
          The Art Studio requires Super Admin privileges. Please contact the system administrator to elevate your credentials.
        </p>
      </div>
    );
  }

  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const aspectRatios = ['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio as any,
            imageSize: "1K"
          }
        },
      });

      let foundImage = false;
      if (response.candidates && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            const base64Data = part.inlineData.data;
            setGeneratedImage(`data:image/png;base64,${base64Data}`);
            foundImage = true;
            break;
          }
        }
      }

      if (!foundImage) {
        setError("AI output did not contain image data. Please verify prompt logic.");
      }
    } catch (err: any) {
      console.error(err);
      setError("Authorization Failure: Check project billing status or API key permissions.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `ark-creative-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-slate-900 p-8 rounded-[3rem] shadow-2xl border border-white/5 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-indigo-600 rounded-[1.2rem] flex items-center justify-center text-white shadow-xl shadow-indigo-900/50">
              <i className="fas fa-wand-magic-sparkles text-xl"></i>
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-tight">AI Art Studio</h2>
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Master Engine: Gemini Vision 3.0</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Vision Description</label>
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="High-definition 3D render of a glass office building, sunset cinematic lighting, 8k professional finance photography style..."
                className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl font-bold text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none h-40 resize-none placeholder:text-slate-600"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Geometric Ratio</label>
                <span className="text-[10px] text-indigo-400 font-black">{aspectRatio}</span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {aspectRatios.map(ratio => (
                  <button 
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`py-2.5 rounded-xl text-[10px] font-black transition-all ${aspectRatio === ratio ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl transition-all flex items-center justify-center gap-3 ${isGenerating || !prompt.trim() ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-white text-slate-900 hover:bg-indigo-50 active:scale-95'}`}
            >
              {isGenerating ? (
                <><i className="fas fa-circle-notch fa-spin"></i> Processing Neural Paths...</>
              ) : (
                <><i className="fas fa-play"></i> Initiate Generation</>
              )}
            </button>
          </div>
        </div>
        
        {/* Decorative background element */}
        <i className="fas fa-palette absolute -right-16 -bottom-16 text-[20rem] text-white/5 rotate-12 pointer-events-none"></i>
      </div>

      {error && (
        <div className="p-5 bg-red-900/20 border border-red-500/20 rounded-3xl text-red-400 text-xs font-black text-center shadow-lg">
          <i className="fas fa-triangle-exclamation mr-2"></i> {error}
        </div>
      )}

      {generatedImage && (
        <div className="bg-white p-6 rounded-[3rem] shadow-2xl border border-slate-100 animate-fade-in flex flex-col items-center">
          <div className="relative group w-full overflow-hidden rounded-2xl shadow-xl">
            <img 
              src={generatedImage} 
              alt="AI Output" 
              className="w-full object-contain max-h-[70vh]" 
            />
            <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button 
                onClick={downloadImage}
                className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-indigo-600 text-xl hover:scale-110 transition-transform shadow-2xl"
              >
                <i className="fas fa-download"></i>
              </button>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Precision Art Finalized • {aspectRatio}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageGenerator;
