
import React, { useState, useEffect } from 'react';
import { ShoeModel, Material, ModelComposition } from '../types';
import { Plus, Image as ImageIcon, Trash2, Save, Calculator, DollarSign, Package, AlertCircle, Info } from 'lucide-react';

interface ModelsProps {
  models: ShoeModel[];
  materials: Material[];
  onAddModel: (model: Omit<ShoeModel, 'id'>) => void;
  onDeleteModel: (id: string) => void;
}

const Models: React.FC<ModelsProps> = ({ models, materials, onAddModel, onDeleteModel }) => {
  const [showForm, setShowForm] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [suggestedPrice, setSuggestedPrice] = useState(0);
  const [composition, setComposition] = useState<ModelComposition[]>([]);
  
  // Local state for adding a material to the composition
  const [selectedMatId, setSelectedMatId] = useState('');
  const [quantityInput, setQuantityInput] = useState(0);

  // Calculated Cost for current form
  const [currentCost, setCurrentCost] = useState(0);

  // Helper to get selected material details
  const selectedMaterial = materials.find(m => m.id === selectedMatId);
  const selectedMaterialUnit = selectedMaterial?.unit || '';
  const selectedMaterialCost = selectedMaterial?.costPerUnit || 0;

  // Real-time calculation of the item being added
  const previewItemCost = selectedMaterialCost * quantityInput;

  useEffect(() => {
    // Recalculate cost whenever composition changes
    const cost = composition.reduce((acc, item) => {
      const mat = materials.find(m => m.id === item.materialId);
      return acc + ((mat?.costPerUnit || 0) * item.quantityUsed);
    }, 0);
    setCurrentCost(cost);
  }, [composition, materials]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addMaterialToComposition = () => {
    if (!selectedMatId || quantityInput <= 0) return;
    
    // Check if already exists
    if (composition.some(c => c.materialId === selectedMatId)) {
      alert("Este material já foi adicionado à lista. Remova-o se quiser alterar a quantidade.");
      return;
    }

    setComposition([...composition, { materialId: selectedMatId, quantityUsed: quantityInput }]);
    setSelectedMatId('');
    setQuantityInput(0);
  };

  const removeMaterialFromComposition = (matId: string) => {
    setComposition(composition.filter(c => c.materialId !== matId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddModel({
      name,
      description,
      imageUrl,
      suggestedPrice,
      composition,
      totalCost: currentCost
    });
    
    // Reset Form
    setShowForm(false);
    setName('');
    setDescription('');
    setImageUrl('');
    setSuggestedPrice(0);
    setComposition([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Modelos & Ficha Técnica</h2>
          <p className="text-gray-500 text-sm">Gerencie seus calçados e calcule o custo exato de produção.</p>
        </div>
        {!showForm && (
          <button 
            onClick={() => setShowForm(true)}
            className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 shadow-lg transition-all transform hover:scale-105 font-medium"
          >
            <Plus size={20} /> Novo Modelo
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden animate-in fade-in slide-in-from-top-4">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Package className="text-primary-600" size={20}/>
              Cadastro de Novo Calçado
            </h3>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">Fechar</button>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Col: Basic Info (5 cols) */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Nome do Modelo</label>
                  <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" placeholder="Ex: Scarpin Verniz Vermelho" />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Descrição</label>
                  <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" rows={3} placeholder="Detalhes técnicos, salto, bico..." />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Preço de Venda Sugerido (R$)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-500">R$</span>
                    <input required type="number" step="0.01" value={suggestedPrice} onChange={e => setSuggestedPrice(Number(e.target.value))} className="w-full p-2.5 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none font-medium" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Foto do Modelo</label>
                  <div className="flex gap-4 items-start">
                    <div className="w-32 h-32 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center overflow-hidden relative group">
                      {imageUrl ? (
                        <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="text-gray-400 mb-1" />
                      )}
                    </div>
                    <label className="cursor-pointer bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2 px-4 rounded-lg shadow-sm transition-colors text-sm">
                      Carregar Foto
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Right Col: Materials Composition (7 cols) */}
              <div className="lg:col-span-7 bg-blue-50/50 p-6 rounded-xl border border-blue-100">
                <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2 pb-2 border-b border-blue-100">
                  <Calculator size={20} className="text-blue-600" />
                  Calculadora de Custos (Materiais)
                </h4>
                
                {/* Selector Area */}
                <div className="bg-white p-4 rounded-lg shadow-sm border border-blue-100 mb-4">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-12">
                      <label className="text-xs font-semibold text-gray-500 mb-1 block uppercase">1. Selecione o Material</label>
                      <select 
                        value={selectedMatId} 
                        onChange={e => setSelectedMatId(e.target.value)} 
                        className="w-full p-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        <option value="">-- Buscar no Estoque --</option>
                        {materials.map(m => (
                          <option key={m.id} value={m.id}>
                            {m.name} (R$ {m.costPerUnit.toFixed(2)} / {m.unit})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-5">
                      <label className="text-xs font-semibold text-gray-500 mb-1 block uppercase">
                        2. Qtd Usada {selectedMaterialUnit ? `(em ${selectedMaterialUnit})` : ''}
                      </label>
                      <div className="relative">
                         <input 
                            type="number" 
                            step="0.001" 
                            min="0"
                            placeholder="0.00"
                            value={quantityInput} 
                            onChange={e => setQuantityInput(Number(e.target.value))} 
                            className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                            disabled={!selectedMatId}
                          />
                          {selectedMaterialUnit && (
                              <span className="absolute right-3 top-2.5 text-xs text-gray-400 font-medium">{selectedMaterialUnit}</span>
                          )}
                      </div>
                    </div>
                    <div className="sm:col-span-4 flex items-center justify-center">
                        {selectedMatId && quantityInput > 0 ? (
                            <div className="text-center bg-green-50 px-3 py-1 rounded border border-green-100 w-full h-[42px] flex flex-col justify-center">
                                <span className="text-[10px] text-green-600 uppercase font-bold">Custo da Parte</span>
                                <span className="text-sm font-bold text-green-700">R$ {previewItemCost.toFixed(2)}</span>
                            </div>
                        ) : (
                            <div className="text-center h-[42px] flex items-center justify-center text-gray-400 text-xs w-full">
                                {quantityInput > 0 ? "..." : "Informe a qtd"}
                            </div>
                        )}
                    </div>
                    <div className="sm:col-span-3">
                      <button 
                        type="button" 
                        onClick={addMaterialToComposition}
                        disabled={!selectedMatId || quantityInput <= 0}
                        className="w-full h-[42px] bg-slate-700 text-white rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition-colors flex justify-center items-center gap-1"
                      >
                        <Plus size={16} /> Adicionar
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 text-[11px] text-blue-500 flex items-start gap-1">
                     <Info size={12} className="mt-0.5 flex-shrink-0"/>
                     <p>Exemplo: Se o material for couro (m) e você usou 15cm, digite 0.15 na quantidade.</p>
                  </div>
                </div>

                {/* List Table */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-4">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200">
                      <tr>
                        <th className="p-3">Material</th>
                        <th className="p-3">Qtd</th>
                        <th className="p-3 text-right">Custo Item</th>
                        <th className="p-3 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {composition.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-4 text-center text-gray-400 italic">
                            Nenhum material adicionado ainda.
                          </td>
                        </tr>
                      ) : (
                        composition.map((comp, idx) => {
                          const mat = materials.find(m => m.id === comp.materialId);
                          if (!mat) return null;
                          const itemCost = mat.costPerUnit * comp.quantityUsed;
                          return (
                            <tr key={idx} className="hover:bg-gray-50">
                              <td className="p-3 font-medium text-gray-800">
                                {mat.name} 
                                <span className="block text-[10px] text-gray-400">R$ {mat.costPerUnit}/un</span>
                              </td>
                              <td className="p-3 text-gray-600">{comp.quantityUsed} <span className="text-xs bg-gray-100 px-1 rounded border">{mat.unit}</span></td>
                              <td className="p-3 text-right text-gray-800 font-mono font-medium">R$ {itemCost.toFixed(2)}</td>
                              <td className="p-3 text-center">
                                <button type="button" onClick={() => removeMaterialFromComposition(comp.materialId)} className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors">
                                  <Trash2 size={16} />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                    {composition.length > 0 && (
                      <tfoot className="bg-blue-50 border-t border-blue-100">
                        <tr>
                          <td colSpan={2} className="p-3 font-bold text-blue-800 text-right">Custo Total de Produção:</td>
                          <td className="p-3 text-right font-bold text-blue-800 text-lg">R$ {currentCost.toFixed(2)}</td>
                          <td></td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-100">
               <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition-colors">Cancelar</button>
               <button 
                type="submit" 
                className="px-8 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 font-bold shadow-md transform active:scale-95 transition-all"
               >
                 <Save size={18} /> Salvar Modelo
               </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {models.map(model => (
          <div key={model.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:border-primary-100 transition-all flex flex-col group">
            <div className="h-56 bg-gray-100 relative overflow-hidden">
              {model.imageUrl ? (
                <img src={model.imageUrl} alt={model.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 bg-gray-50">
                  <ImageIcon size={48} />
                  <span className="text-xs mt-2">Sem foto</span>
                </div>
              )}
              <button 
                onClick={() => onDeleteModel(model.id)}
                className="absolute top-2 right-2 bg-white/90 p-2 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:text-red-600 hover:bg-white"
                title="Excluir Modelo"
              >
                <Trash2 size={16} />
              </button>
            </div>
            
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="text-lg font-bold text-gray-800 mb-1 truncate" title={model.name}>{model.name}</h3>
              <p className="text-sm text-gray-500 mb-4 line-clamp-2 h-10">{model.description || "Sem descrição definida."}</p>
              
              <div className="mt-auto space-y-3">
                <div className="flex justify-between items-center p-2.5 bg-gray-50 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 font-semibold uppercase">Custo</span>
                  <span className="text-sm font-bold text-gray-700">R$ {model.totalCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center p-2.5 bg-green-50 rounded-lg border border-green-100">
                  <span className="text-xs text-green-700 font-semibold uppercase flex items-center gap-1">
                    <DollarSign size={12} /> Venda
                  </span>
                  <span className="text-lg font-bold text-green-700">R$ {model.suggestedPrice.toFixed(2)}</span>
                </div>
                
                {/* Composition Summary */}
                <div className="pt-3 border-t border-gray-100">
                   <p className="text-[10px] text-gray-400 font-semibold uppercase mb-2">Materiais ({model.composition.length})</p>
                   <div className="flex flex-wrap gap-1.5">
                      {model.composition.length === 0 && <span className="text-xs text-gray-300 italic">Nenhum material cadastrado</span>}
                      {model.composition.slice(0, 3).map((comp, idx) => {
                         const matName = materials.find(m => m.id === comp.materialId)?.name;
                         return matName ? <span key={idx} className="text-[10px] bg-blue-50 text-blue-700 px-2 py-1 rounded border border-blue-100 truncate max-w-[100px]">{matName}</span> : null;
                      })}
                      {model.composition.length > 3 && <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-1 rounded border border-gray-200">+{model.composition.length - 3}</span>}
                   </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {models.length === 0 && !showForm && (
         <div className="text-center py-20 bg-white rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center">
           <div className="bg-primary-50 p-4 rounded-full mb-4">
             <Package size={32} className="text-primary-400" />
           </div>
           <h3 className="text-xl font-bold text-gray-800 mb-2">Seu catálogo está vazio</h3>
           <p className="text-gray-500 mb-6 max-w-md">Cadastre seus modelos de calçados, defina os materiais usados e o sistema calculará o custo automaticamente.</p>
           <button 
             onClick={() => setShowForm(true)} 
             className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium shadow-md transition-transform active:scale-95"
           >
             Cadastrar Primeiro Modelo
           </button>
         </div>
      )}
    </div>
  );
};

export default Models;
