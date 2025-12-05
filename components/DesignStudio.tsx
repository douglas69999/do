
import React, { useState, useRef, useEffect } from 'react';
import { BrandLogo } from '../types';
import { GeminiService } from '../services/geminiService';
import { Image as ImageIcon, Wand2, Download, Eraser, Layers, Upload, Trash2, Copy, Move, RotateCw, Scaling, Droplet } from 'lucide-react';

interface DesignStudioProps {
  savedLogos: BrandLogo[];
}

interface PlacedLogo {
  instanceId: string;
  logoId: string;
  x: number; // percentage 0-100 relative to image container
  y: number; // percentage 0-100 relative to image container
  scale: number;
  rotation: number;
  customImageData?: string; // Processed image (e.g., transparent bg)
  blendMode: 'multiply' | 'normal';
}

const DesignStudio: React.FC<DesignStudioProps> = ({ savedLogos }) => {
  // Image State
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Logos State
  const [placedLogos, setPlacedLogos] = useState<PlacedLogo[]>([]);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);

  // Interaction State
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragState, setDragState] = useState<{
    type: 'MOVE' | 'ROTATE' | 'SCALE' | null;
    startX: number;
    startY: number;
    initialVal: { x: number; y: number; rotation: number; scale: number };
    wasAlreadySelected?: boolean;
  } | null>(null);

  // -------------------------------------------------------------------------
  // Utility: Remove White Background Client-Side
  // -------------------------------------------------------------------------
  const removeWhiteBackground = (base64Image: string): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = base64Image;
        img.crossOrigin = "anonymous";
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                resolve(base64Image);
                return;
            }
            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            
            // Iterate through pixels
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                // If pixel is close to white (tolerance 200/255)
                if (r > 200 && g > 200 && b > 200) {
                    data[i + 3] = 0; // Set Alpha to 0 (Transparent)
                }
            }
            ctx.putImageData(imageData, 0, 0);
            resolve(canvas.toDataURL());
        };
        img.onerror = () => resolve(base64Image);
    });
  };

  // -------------------------------------------------------------------------
  // Handlers: Image Upload & AI Edit
  // -------------------------------------------------------------------------

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result as string);
        setCurrentImage(reader.result as string);
        setPlacedLogos([]); // Clear logos on new image
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerUpload = () => fileInputRef.current?.click();

  const handleAIEdit = async (customPrompt?: string) => {
    if (!currentImage) return;
    setIsProcessing(true);
    
    const finalPrompt = customPrompt || prompt;
    try {
      const result = await GeminiService.editImage(currentImage, finalPrompt);
      if (result) setCurrentImage(result);
      else alert("Não foi possível processar a imagem.");
    } catch (e) {
      alert("Erro na comunicação com a IA.");
    } finally {
      setIsProcessing(false);
    }
  };

  // -------------------------------------------------------------------------
  // Handlers: Logo Management (Add, Delete, Duplicate, RemoveBG)
  // -------------------------------------------------------------------------

  const addLogoToCanvas = async (logoId: string) => {
    if (!currentImage) return;
    
    // Find original logo data to process
    const logoData = savedLogos.find(l => l.id === logoId);
    let processedImage: string | undefined = undefined;
    let initialBlendMode: 'multiply' | 'normal' = 'multiply';

    if (logoData) {
        // Auto-remove background by default for better UX
        try {
            processedImage = await removeWhiteBackground(logoData.imageData);
            initialBlendMode = 'normal'; // Use normal blend mode for transparent images
        } catch (e) {
            console.error("Failed to auto-remove background", e);
        }
    }

    const newLogo: PlacedLogo = {
      instanceId: Date.now().toString(),
      logoId,
      x: 50, // Center
      y: 50, // Center
      scale: 1,
      rotation: 0,
      customImageData: processedImage,
      blendMode: initialBlendMode
    };
    setPlacedLogos([...placedLogos, newLogo]);
    setSelectedInstanceId(newLogo.instanceId);
  };

  const removeLogo = (instanceId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setPlacedLogos(placedLogos.filter(l => l.instanceId !== instanceId));
    if (selectedInstanceId === instanceId) setSelectedInstanceId(null);
  };

  const duplicateLogo = (instanceId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const original = placedLogos.find(l => l.instanceId === instanceId);
    if (original) {
      const newLogo = {
        ...original,
        instanceId: Date.now().toString(),
        x: original.x + 5, // Offset slightly
        y: original.y + 5
      };
      setPlacedLogos([...placedLogos, newLogo]);
      setSelectedInstanceId(newLogo.instanceId);
    }
  };

  const toggleBackgroundRemoval = async (instanceId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const index = placedLogos.findIndex(l => l.instanceId === instanceId);
    if (index === -1) return;
    
    const logo = placedLogos[index];
    const newLogos = [...placedLogos];
    
    // If already processed, revert to original (remove custom data)
    if (logo.customImageData) {
        newLogos[index] = { ...logo, customImageData: undefined, blendMode: 'multiply' };
        setPlacedLogos(newLogos);
    } else {
        // Process to remove white
        const logoData = savedLogos.find(sl => sl.id === logo.logoId);
        if (logoData) {
            const transparentImg = await removeWhiteBackground(logoData.imageData);
            newLogos[index] = { 
                ...logo, 
                customImageData: transparentImg, 
                blendMode: 'normal' // Switch to normal so colors pop without white box
            };
            setPlacedLogos(newLogos);
        }
    }
  };

  // -------------------------------------------------------------------------
  // Handlers: Direct Manipulation (Move, Rotate, Scale)
  // -------------------------------------------------------------------------

  const handlePointerDown = (e: React.PointerEvent, instanceId: string, type: 'MOVE' | 'ROTATE' | 'SCALE') => {
    e.preventDefault();
    e.stopPropagation();
    const logo = placedLogos.find(l => l.instanceId === instanceId);
    if (!logo) return;

    // Check if it was already selected
    const alreadySelected = selectedInstanceId === instanceId;

    setSelectedInstanceId(instanceId);
    setDragState({
      type,
      startX: e.clientX,
      startY: e.clientY,
      initialVal: { ...logo },
      wasAlreadySelected: alreadySelected
    });
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!dragState || !selectedInstanceId || !containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const logoIndex = placedLogos.findIndex(l => l.instanceId === selectedInstanceId);
      if (logoIndex === -1) return;

      const newLogos = [...placedLogos];
      const logo = newLogos[logoIndex];

      if (dragState.type === 'MOVE') {
        // Calculate delta in percentages
        const deltaXPixels = e.clientX - dragState.startX;
        const deltaYPixels = e.clientY - dragState.startY;
        
        const deltaXPercent = (deltaXPixels / containerRect.width) * 100;
        const deltaYPercent = (deltaYPixels / containerRect.height) * 100;

        logo.x = dragState.initialVal.x + deltaXPercent;
        logo.y = dragState.initialVal.y + deltaYPercent;

      } else if (dragState.type === 'ROTATE') {
        // Calculate angle relative to center
        const logoCenterX = containerRect.left + (logo.x / 100) * containerRect.width;
        const logoCenterY = containerRect.top + (logo.y / 100) * containerRect.height;
        
        const angleBefore = Math.atan2(dragState.startY - logoCenterY, dragState.startX - logoCenterX);
        const angleAfter = Math.atan2(e.clientY - logoCenterY, e.clientX - logoCenterX);
        
        const rotationDelta = (angleAfter - angleBefore) * (180 / Math.PI);
        logo.rotation = dragState.initialVal.rotation + rotationDelta;

      } else if (dragState.type === 'SCALE') {
        // Calculate distance from center to determine scale factor
        const logoCenterX = containerRect.left + (logo.x / 100) * containerRect.width;
        const logoCenterY = containerRect.top + (logo.y / 100) * containerRect.height;

        const distStart = Math.hypot(dragState.startX - logoCenterX, dragState.startY - logoCenterY);
        const distNow = Math.hypot(e.clientX - logoCenterX, e.clientY - logoCenterY);
        
        const scaleFactor = distNow / distStart;
        logo.scale = Math.max(0.1, dragState.initialVal.scale * scaleFactor);
      }

      setPlacedLogos(newLogos);
    };

    const handlePointerUp = (e: PointerEvent) => {
      // Toggle logic: If dragging stopped (is just a click) AND it was already selected, deselect it.
      if (dragState && dragState.type === 'MOVE' && dragState.wasAlreadySelected) {
          const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
          // If moved less than 5px, consider it a click
          if (dist < 5) {
              setSelectedInstanceId(null);
          }
      }
      setDragState(null);
    };

    if (dragState) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    }
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [dragState, placedLogos, selectedInstanceId]);


  // -------------------------------------------------------------------------
  // Handlers: Download
  // -------------------------------------------------------------------------

  const handleDownload = () => {
    if (!currentImage) return;
    
    const tempCanvas = document.createElement('canvas');
    const ctx = tempCanvas.getContext('2d');
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = currentImage;
    
    img.onload = () => {
        tempCanvas.width = img.width;
        tempCanvas.height = img.height;
        
        if(ctx) {
            // 1. Draw Shoe Base
            ctx.drawImage(img, 0, 0);

            // 2. Draw All Logos
            let loadedCount = 0;
            
            if (placedLogos.length === 0) {
                 triggerDownload(tempCanvas);
                 return;
            }

            placedLogos.forEach(pl => {
                const logoData = savedLogos.find(sl => sl.id === pl.logoId);
                const srcToUse = pl.customImageData || logoData?.imageData;

                if (srcToUse) {
                    const lImg = new Image();
                    lImg.src = srcToUse;
                    lImg.onload = () => {
                        ctx.save();
                        
                        const x = (pl.x / 100) * tempCanvas.width;
                        const y = (pl.y / 100) * tempCanvas.height;
                        
                        ctx.translate(x, y);
                        ctx.rotate((pl.rotation * Math.PI) / 180);
                        ctx.scale(pl.scale, pl.scale);
                        
                        ctx.globalAlpha = 0.95;
                        ctx.globalCompositeOperation = pl.blendMode === 'multiply' ? 'multiply' : 'source-over'; 
                        
                        ctx.drawImage(lImg, -lImg.width/2, -lImg.height/2);
                        ctx.restore();

                        loadedCount++;
                        if (loadedCount === placedLogos.length) {
                            triggerDownload(tempCanvas);
                        }
                    };
                } else {
                    loadedCount++;
                }
            });
        }
    };
  };

  const triggerDownload = (canvas: HTMLCanvasElement) => {
    const link = document.createElement('a');
    link.download = 'design-sapato-personalizado.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };


  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-auto lg:h-[calc(100vh-140px)]">
      
      {/* --- Left Panel: Controls --- */}
      <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:overflow-y-auto space-y-6 order-2 lg:order-1">
         
         {/* Upload */}
         <div>
            <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2"><ImageIcon size={18}/> 1. Foto do Calçado</h3>
            <div 
                onClick={triggerUpload}
                className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-blue-50 hover:border-blue-300 transition-all group"
            >
                <div className="flex flex-col items-center justify-center pt-2 pb-3 pointer-events-none">
                    <Upload className="text-gray-400 mb-2 group-hover:text-blue-500" size={24} />
                    <p className="text-xs text-gray-500 font-medium group-hover:text-blue-600">Carregar Foto</p>
                </div>
                <input 
                    ref={fileInputRef}
                    type="file" 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleImageUpload}
                    onClick={(e) => (e.currentTarget.value = '')} 
                />
            </div>
         </div>

         {/* AI Edit */}
         <div className="border-t border-gray-100 pt-4">
            <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2"><Wand2 size={18} className="text-purple-600"/> 2. Edição IA</h3>
            <p className="text-xs text-gray-500 mb-2">Mude cor, material ou fundo.</p>
            <textarea 
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="Ex: Mudar para camurça vermelha"
                className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none mb-2"
                rows={2}
            />
            <div className="flex gap-2">
                <button 
                    onClick={() => handleAIEdit()} 
                    disabled={!currentImage || isProcessing || !prompt}
                    className="flex-1 bg-purple-600 text-white py-2 rounded-lg text-xs font-bold hover:bg-purple-700 disabled:opacity-50 transition-colors"
                >
                    {isProcessing ? 'Processando...' : 'Editar'}
                </button>
                <button 
                    onClick={() => handleAIEdit("Remova o fundo da imagem deixando branco puro.")} 
                    disabled={!currentImage || isProcessing}
                    className="px-2 bg-gray-100 text-gray-600 border border-gray-200 rounded-lg text-xs hover:bg-gray-200"
                    title="Remover Fundo"
                >
                    <Eraser size={16}/>
                </button>
            </div>
            {originalImage && currentImage !== originalImage && (
                <button 
                    onClick={() => setCurrentImage(originalImage)}
                    className="mt-2 text-xs text-red-500 underline w-full text-center"
                >
                    Restaurar original
                </button>
            )}
         </div>

         {/* Logo Selection */}
         <div className="border-t border-gray-100 pt-4">
            <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2"><Layers size={18} className="text-blue-600"/> 3. Adicionar Logo</h3>
            <p className="text-xs text-gray-500 mb-2">Clique para adicionar à imagem.</p>
            <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                {savedLogos.length === 0 && <p className="col-span-3 text-xs text-gray-400 italic">Crie logos na aba 'Criador de Logo'</p>}
                {savedLogos.map(logo => (
                    <div 
                        key={logo.id}
                        onClick={() => addLogoToCanvas(logo.id)}
                        className="aspect-square border border-gray-200 rounded cursor-pointer p-1 hover:border-blue-500 hover:bg-blue-50 transition-colors"
                    >
                        <img src={logo.imageData} className="w-full h-full object-contain pointer-events-none" />
                    </div>
                ))}
            </div>
         </div>
         
         <div className="mt-auto pt-4">
             <button 
                onClick={handleDownload}
                disabled={!currentImage}
                className="w-full py-3 bg-green-600 text-white rounded-lg font-bold shadow-md hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
             >
                <Download size={18} /> Baixar Resultado
             </button>
         </div>
      </div>

      {/* --- Right Panel: Workspace --- */}
      <div className="lg:col-span-9 flex flex-col order-1 lg:order-2">
         <div 
            className="flex-1 bg-gray-200 rounded-xl border border-gray-300 relative overflow-hidden flex items-center justify-center select-none"
            style={{
                backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)',
                backgroundSize: '20px 20px',
                minHeight: '400px'
            }}
            onClick={() => {
                if(!currentImage) triggerUpload();
                else setSelectedInstanceId(null);
            }}
         >
             {!currentImage ? (
                 <div className="text-center text-gray-500 pointer-events-none">
                     <ImageIcon size={48} className="mx-auto mb-2 opacity-50"/>
                     <p className="font-medium text-lg text-gray-600">Carregar Foto</p>
                 </div>
             ) : (
                 <div ref={containerRef} className="relative max-w-full max-h-full inline-block shadow-2xl">
                     {/* Base Image */}
                     <img 
                        src={currentImage} 
                        className="max-w-full max-h-[75vh] object-contain block pointer-events-none" 
                        alt="Base"
                     />

                     {/* Placed Logos Overlay */}
                     {placedLogos.map(pl => {
                         const logoData = savedLogos.find(l => l.id === pl.logoId);
                         if (!logoData) return null;
                         const isSelected = selectedInstanceId === pl.instanceId;
                         
                         // Use custom (transparent) image if available
                         const imgSrc = pl.customImageData || logoData.imageData;
                         const blendMode = pl.blendMode;

                         return (
                             <div
                                key={pl.instanceId}
                                className={`absolute group cursor-move ${isSelected ? 'z-50' : 'z-10'}`}
                                style={{
                                    left: `${pl.x}%`,
                                    top: `${pl.y}%`,
                                    width: '150px', // Base width
                                    transform: `translate(-50%, -50%) rotate(${pl.rotation}deg) scale(${pl.scale})`,
                                    transformOrigin: 'center center',
                                    touchAction: 'none'
                                }}
                                onPointerDown={(e) => handlePointerDown(e, pl.instanceId, 'MOVE')}
                             >
                                 {/* The Image */}
                                 <img 
                                    src={imgSrc} 
                                    className="w-full h-auto pointer-events-none"
                                    style={{ 
                                        mixBlendMode: blendMode, 
                                        opacity: 0.95 
                                    }} 
                                 />

                                 {/* Controls Overlay (Only when selected) */}
                                 {isSelected && (
                                     <div className="absolute inset-0 border-2 border-blue-500 border-dashed rounded-sm pointer-events-none">
                                         
                                         {/* Rotate Handle (Top Center) */}
                                         <div 
                                            className="absolute -top-8 left-1/2 -translate-x-1/2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white cursor-ew-resize pointer-events-auto shadow-md"
                                            onPointerDown={(e) => handlePointerDown(e, pl.instanceId, 'ROTATE')}
                                         >
                                             <RotateCw size={12} />
                                         </div>
                                         <div className="absolute -top-8 left-1/2 -translate-x-1/2 h-8 w-0.5 bg-blue-500 pointer-events-none"></div>

                                         {/* Scale Handle (Bottom Right) */}
                                         <div 
                                            className="absolute -bottom-3 -right-3 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white cursor-nwse-resize pointer-events-auto shadow-md"
                                            onPointerDown={(e) => handlePointerDown(e, pl.instanceId, 'SCALE')}
                                         >
                                             <Scaling size={12} />
                                         </div>

                                         {/* Actions (Top Corners) */}
                                         <button 
                                            className="absolute -top-3 -right-3 bg-red-500 text-white p-1 rounded-full shadow hover:bg-red-600 pointer-events-auto transform hover:scale-110 transition-transform"
                                            onClick={(e) => removeLogo(pl.instanceId, e)}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            title="Remover"
                                         >
                                             <Trash2 size={12} />
                                         </button>
                                         <button 
                                            className="absolute -top-3 -left-3 bg-gray-700 text-white p-1 rounded-full shadow hover:bg-black pointer-events-auto transform hover:scale-110 transition-transform"
                                            onClick={(e) => duplicateLogo(pl.instanceId, e)}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            title="Duplicar"
                                         >
                                             <Copy size={12} />
                                         </button>

                                          {/* BG Removal Toggle (Center Bottom) */}
                                         <button 
                                            className={`absolute -bottom-8 left-1/2 -translate-x-1/2 p-1.5 rounded-full shadow pointer-events-auto flex items-center gap-1 text-[10px] font-bold transition-all ${pl.customImageData ? 'bg-green-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
                                            onClick={(e) => toggleBackgroundRemoval(pl.instanceId, e)}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            title="Restaurar Fundo / Remover Fundo"
                                         >
                                             <Droplet size={12} />
                                             {pl.customImageData ? 'Sem Fundo' : 'Fundo Branco'}
                                         </button>
                                     </div>
                                 )}
                             </div>
                         );
                     })}

                     {isProcessing && (
                        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white backdrop-blur-sm z-50">
                            <Wand2 size={40} className="animate-spin mb-2"/>
                            <p className="font-bold">Processando imagem...</p>
                        </div>
                    )}
                 </div>
             )}
         </div>
         
         <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between text-xs text-gray-500 lg:hidden">
            <span className="flex items-center gap-1"><Move size={12}/> Mover</span>
            <span className="flex items-center gap-1"><RotateCw size={12}/> Girar</span>
            <span className="flex items-center gap-1"><Scaling size={12}/> Escalar</span>
         </div>
      </div>

    </div>
  );
};

export default DesignStudio;
