
import React, { useState } from 'react';
import { BrandLogo } from '../types';
import { GeminiService } from '../services/geminiService';
import { Trash2, Save, Wand2, RefreshCw, LayoutTemplate, Type, Gem, PenTool, Hash } from 'lucide-react';

interface LogoCreatorProps {
  onSaveLogo: (logo: BrandLogo) => void;
  savedLogos: BrandLogo[];
  onDeleteLogo: (id: string) => void;
}

const STYLES = [
  { id: 'minimalist', label: 'Minimalista & Moderno', desc: 'Linhas finas, limpo, sans-serif.', icon: LayoutTemplate },
  { id: 'luxury_gold', label: 'Luxo Dourado', desc: 'Serifa elegante, tons de ouro e preto.', icon: Gem },
  { id: 'vintage', label: 'Brasão Vintage', desc: 'Estilo clássico, molduras, tradicional.', icon: Hash },
  { id: 'signature', label: 'Assinatura Manual', desc: 'Estilo caligrafia, pessoal e exclusivo.', icon: PenTool },
  { id: 'iconic', label: 'Ícone Forte', desc: 'Símbolo marcante com texto em negrito.', icon: Type },
];

const LogoCreator: React.FC<LogoCreatorProps> = ({ onSaveLogo, savedLogos, onDeleteLogo }) => {
  // Input State
  const [brandName, setBrandName] = useState('LUXURY');
  const [tagline, setTagline] = useState('');
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0]);
  
  // Generation State
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!brandName) return;
    setIsGenerating(true);
    setGeneratedImage(null); // Clear previous

    // Map style object to descriptive prompt
    let stylePrompt = "";
    switch(selectedStyle.id) {
        case 'minimalist': stylePrompt = "Minimalist, clean black lines, modern sans-serif font, geometric symbol"; break;
        case 'luxury_gold': stylePrompt = "Luxury fashion brand, gold metallic texture effect, elegant serif font, prestigious look"; break;
        case 'vintage': stylePrompt = "Vintage emblem style, detailed linework, crest shape, classic typography"; break;
        case 'signature': stylePrompt = "Handwritten calligraphy signature style, feminine, sophisticated, elegant curves"; break;
        case 'iconic': stylePrompt = "Bold iconic symbol of a high heel or abstract fashion shape, strong bold typography"; break;
    }

    const result = await GeminiService.generateLogo(brandName, tagline, stylePrompt);
    
    if (result) {
        setGeneratedImage(result);
    } else {
        alert("Não foi possível gerar o logo. Verifique sua chave de API ou tente novamente.");
    }
    setIsGenerating(false);
  };

  const handleSave = () => {
    if (!generatedImage) return;
    
    onSaveLogo({
      id: Date.now().toString(),
      name: brandName,
      imageData: generatedImage
    });
    // Optional: clear after save or keep for reference
    alert("Logo salvo na biblioteca!");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-auto lg:h-[calc(100vh-140px)]">
      
      {/* Left Panel: Inputs */}
      <div className="lg:col-span-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-6 order-2 lg:order-1 lg:overflow-y-auto">
        
        <div>
           <h3 className="font-bold text-gray-800 text-lg mb-1">Identidade da Marca</h3>
           <p className="text-sm text-gray-500 mb-4">Defina os textos que aparecerão no logo.</p>
           
           <div className="space-y-4">
              <div>
                  <label className="text-xs font-bold text-gray-700 uppercase mb-1 block">Nome da Marca</label>
                  <input 
                    type="text" 
                    value={brandName} 
                    onChange={e => setBrandName(e.target.value)}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none font-medium"
                    placeholder="Ex: VELVET"
                  />
              </div>
              <div>
                  <label className="text-xs font-bold text-gray-700 uppercase mb-1 block">Slogan (Opcional)</label>
                  <input 
                    type="text" 
                    value={tagline} 
                    onChange={e => setTagline(e.target.value)}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                    placeholder="Ex: Shoes & Co."
                  />
              </div>
           </div>
        </div>

        <div className="border-t border-gray-100 pt-6">
           <h3 className="font-bold text-gray-800 text-lg mb-4">Estilo Visual</h3>
           <div className="space-y-2">
              {STYLES.map(style => (
                  <button
                    key={style.id}
                    onClick={() => setSelectedStyle(style)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all text-left ${
                        selectedStyle.id === style.id 
                        ? 'bg-purple-50 border-purple-500 ring-1 ring-purple-500' 
                        : 'bg-white border-gray-200 hover:border-purple-200'
                    }`}
                  >
                      <div className={`p-2 rounded-full ${selectedStyle.id === style.id ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-500'}`}>
                          <style.icon size={18} />
                      </div>
                      <div>
                          <p className={`text-sm font-bold ${selectedStyle.id === style.id ? 'text-purple-900' : 'text-gray-700'}`}>{style.label}</p>
                          <p className="text-xs text-gray-500">{style.desc}</p>
                      </div>
                  </button>
              ))}
           </div>
        </div>

        <button 
          onClick={handleGenerate}
          disabled={isGenerating || !brandName}
          className="mt-auto w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
                <RefreshCw size={20} className="animate-spin" />
                Criando Logo...
            </>
          ) : (
            <>
                <Wand2 size={20} />
                Gerar Logo com IA
            </>
          )}
        </button>
      </div>

      {/* Right Panel: Result & Library */}
      <div className="lg:col-span-8 flex flex-col gap-6 order-1 lg:order-2">
        
        {/* Preview Area */}
        <div className="bg-gray-100 rounded-xl border border-gray-200 flex items-center justify-center p-6 relative flex-1 min-h-[400px]"
             style={{
               backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
               backgroundSize: '20px 20px'
             }}>
           
           {!generatedImage && !isGenerating && (
               <div className="text-center text-gray-400">
                   <div className="bg-white p-4 rounded-full inline-block mb-3 shadow-sm">
                        <Wand2 size={32} className="text-purple-300" />
                   </div>
                   <h3 className="text-lg font-medium text-gray-600">Pronto para criar</h3>
                   <p className="text-sm mt-1">Configure o estilo ao lado e clique em Gerar.</p>
               </div>
           )}

           {isGenerating && (
               <div className="text-center">
                   <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
                   <p className="text-purple-700 font-bold animate-pulse">A Inteligência Artificial está desenhando...</p>
                   <p className="text-xs text-gray-500 mt-2">Isso pode levar alguns segundos.</p>
               </div>
           )}

           {generatedImage && !isGenerating && (
               <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-500">
                   <div className="bg-white p-2 rounded shadow-2xl">
                       <img src={generatedImage} alt="Logo Gerado" className="max-w-full max-h-[400px] object-contain rounded" />
                   </div>
                   <div className="flex gap-3">
                       <button 
                         onClick={handleSave}
                         className="px-6 py-2 bg-green-600 text-white rounded-lg font-bold shadow hover:bg-green-700 flex items-center gap-2"
                       >
                           <Save size={18} /> Salvar na Biblioteca
                       </button>
                       <button 
                         onClick={handleGenerate}
                         className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 flex items-center gap-2"
                       >
                           <RefreshCw size={18} /> Tentar Outro
                       </button>
                   </div>
               </div>
           )}
        </div>

        {/* Library Strip */}
        <div className="bg-white p-4 rounded-xl border border-gray-100 flex flex-col shrink-0">
            <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                <LayoutTemplate size={16} /> Biblioteca de Logos
            </h3>
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
                {savedLogos.length === 0 && <p className="text-sm text-gray-400 italic py-2 pl-1">Seus logos salvos aparecerão aqui.</p>}
                {savedLogos.map(logo => (
                    <div key={logo.id} className="relative group shrink-0 w-24 h-24 bg-white border border-gray-200 rounded-lg flex items-center justify-center p-2 shadow-sm hover:shadow-md transition-shadow">
                        <img src={logo.imageData} alt={logo.name} className="max-w-full max-h-full object-contain" />
                        <button 
                            onClick={() => onDeleteLogo(logo.id)}
                            className="absolute -top-2 -right-2 bg-white p-1 rounded-full text-red-500 shadow border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                            title="Excluir"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                ))}
            </div>
        </div>

      </div>
    </div>
  );
};

export default LogoCreator;
