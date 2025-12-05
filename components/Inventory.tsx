
import React, { useState } from 'react';
import { Material } from '../types';
import { Package, AlertTriangle, Plus, Edit2, Trash2, Search, ChevronDown, ChevronUp, DollarSign } from 'lucide-react';

interface InventoryProps {
  materials: Material[];
  onUpdateMaterial: (material: Material) => void;
  onAddMaterial: (material: Omit<Material, 'id'>) => void;
  onDeleteMaterial: (id: string) => void;
}

const Inventory: React.FC<InventoryProps> = ({ materials, onUpdateMaterial, onAddMaterial, onDeleteMaterial }) => {
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Material>>({});
  const [isAdding, setIsAdding] = useState(false);
  const [newMaterial, setNewMaterial] = useState<Partial<Material>>({
    name: '', quantity: 0, unit: 'm', minStock: 5, costPerUnit: 0
  });
  const [searchTerm, setSearchTerm] = useState('');

  const handleEdit = (material: Material) => {
    if (isEditing === material.id) {
        setIsEditing(null); // Toggle off
    } else {
        setIsEditing(material.id);
        setEditForm({ ...material });
    }
  };

  const saveEdit = () => {
    if (isEditing && editForm.id) {
      onUpdateMaterial(editForm as Material);
      setIsEditing(null);
    }
  };

  const handleAdd = () => {
    if (newMaterial.name) {
      onAddMaterial(newMaterial as Omit<Material, 'id'>);
      setIsAdding(false);
      setNewMaterial({ name: '', quantity: 0, unit: 'm', minStock: 5, costPerUnit: 0 });
    }
  };

  const filteredMaterials = materials.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalStockValue = materials.reduce((acc, m) => acc + (m.quantity * m.costPerUnit), 0);

  return (
    <div className="space-y-4 md:space-y-6">
      
      {/* Value Card */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-5 text-white shadow-lg flex justify-between items-center">
         <div>
            <p className="text-blue-100 text-xs font-bold uppercase tracking-wide">Valor Total em Estoque</p>
            <h3 className="text-2xl font-bold flex items-center gap-2">
               <DollarSign size={24} className="opacity-80"/>
               R$ {totalStockValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </h3>
         </div>
         <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm">
             <Package size={24} className="text-white"/>
         </div>
      </div>

      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h2 className="text-xl md:text-2xl font-bold text-gray-800">Materiais</h2>
        <div className="flex gap-2 w-full sm:w-auto">
             <div className="relative flex-1 sm:flex-none">
                <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
                <input 
                    type="text" 
                    placeholder="Buscar..." 
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="pl-9 pr-4 py-2 w-full sm:w-48 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                />
            </div>
            <button 
            onClick={() => setIsAdding(true)}
            className="bg-primary-600 hover:bg-primary-700 text-white px-3 py-2 rounded-lg flex items-center gap-1 shadow-sm text-sm font-medium whitespace-nowrap"
            >
            <Plus size={16} /> <span className="hidden sm:inline">Novo Material</span><span className="sm:hidden">Novo</span>
            </button>
        </div>
      </div>

      {/* Add Form */}
      {isAdding && (
        <div className="bg-white p-4 rounded-xl shadow-md border border-gray-100 animate-in fade-in slide-in-from-top-2">
           <div className="flex justify-between items-center mb-3">
             <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Novo Item</h3>
             <button onClick={() => setIsAdding(false)} className="text-gray-400 hover:text-gray-600">✕</button>
           </div>
           
           <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
              <div className="col-span-2 md:col-span-2">
                <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Nome</label>
                <input type="text" className="w-full border border-gray-300 p-2 rounded text-sm focus:ring-1 focus:ring-primary-500 outline-none" placeholder="Ex: Couro" value={newMaterial.name} onChange={e => setNewMaterial({...newMaterial, name: e.target.value})} />
              </div>
              <div>
                <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Qtd</label>
                <input type="number" step="0.01" className="w-full border border-gray-300 p-2 rounded text-sm focus:ring-1 focus:ring-primary-500 outline-none" value={newMaterial.quantity} onChange={e => setNewMaterial({...newMaterial, quantity: Number(e.target.value)})} />
              </div>
              <div>
                <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Unidade</label>
                <select className="w-full border border-gray-300 p-2 rounded text-sm bg-white focus:ring-1 focus:ring-primary-500 outline-none" value={newMaterial.unit} onChange={e => setNewMaterial({...newMaterial, unit: e.target.value})}>
                  <option value="m">m</option>
                  <option value="m²">m²</option>
                  <option value="cm">cm</option>
                  <option value="kg">kg</option>
                  <option value="unidades">und</option>
                  <option value="pares">par</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Custo (R$)</label>
                <input type="number" step="0.01" className="w-full border border-gray-300 p-2 rounded text-sm focus:ring-1 focus:ring-primary-500 outline-none" placeholder="0.00" value={newMaterial.costPerUnit} onChange={e => setNewMaterial({...newMaterial, costPerUnit: Number(e.target.value)})} />
              </div>
              <div>
                <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Mínimo</label>
                <input type="number" className="w-full border border-gray-300 p-2 rounded text-sm focus:ring-1 focus:ring-primary-500 outline-none" value={newMaterial.minStock} onChange={e => setNewMaterial({...newMaterial, minStock: Number(e.target.value)})} />
              </div>
           </div>
           <div className="flex justify-end mt-4 gap-2">
             <button onClick={() => setIsAdding(false)} className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 rounded border border-gray-200">Cancelar</button>
             <button onClick={handleAdd} className="px-3 py-1.5 text-xs bg-primary-600 text-white rounded hover:bg-primary-700 font-medium">Salvar</button>
           </div>
        </div>
      )}

      {/* Compact List View */}
      <div className="flex flex-col gap-2">
        {filteredMaterials.map(material => {
            const isLowStock = material.quantity <= material.minStock;
            const editingThis = isEditing === material.id;
            
            return (
                <div key={material.id} className={`bg-white rounded-lg border shadow-sm transition-all ${isLowStock ? 'border-l-4 border-l-red-500 border-y-red-100 border-r-red-100 bg-red-50/10' : 'border-gray-200 hover:border-blue-300'}`}>
                    {/* Compact Row */}
                    <div className="p-3 flex items-center justify-between gap-2" onClick={() => !editingThis && handleEdit(material)}>
                        <div className="flex items-center gap-3 overflow-hidden">
                             <div className={`p-2 rounded-full flex-shrink-0 ${isLowStock ? 'bg-red-100 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                                <Package size={18} />
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-sm font-semibold text-gray-800 truncate">{material.name}</h3>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <span className={isLowStock ? 'text-red-600 font-bold' : ''}>
                                        {material.quantity} {material.unit}
                                    </span>
                                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                    <span>R$ {material.costPerUnit?.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                            {isLowStock && (
                                <AlertTriangle size={16} className="text-red-500" />
                            )}
                            <button 
                                onClick={(e) => { e.stopPropagation(); handleEdit(material); }}
                                className={`p-1.5 rounded-full transition-colors ${editingThis ? 'bg-gray-200 text-gray-700' : 'text-gray-400 hover:bg-gray-100'}`}
                            >
                                {editingThis ? <ChevronUp size={16}/> : <Edit2 size={16} />}
                            </button>
                        </div>
                    </div>

                    {/* Inline Edit Form (Expandable) */}
                    {editingThis && (
                        <div className="px-3 pb-3 pt-0 border-t border-gray-100 mt-2 bg-gray-50/50 rounded-b-lg">
                            <div className="grid grid-cols-2 gap-3 pt-3">
                                <div className="col-span-2">
                                    <label className="text-[10px] text-gray-400 uppercase font-bold">Nome</label>
                                    <input className="w-full border border-gray-300 p-1.5 rounded text-sm bg-white" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} />
                                </div>
                                <div>
                                    <label className="text-[10px] text-gray-400 uppercase font-bold">Quantidade</label>
                                    <input className="w-full border border-gray-300 p-1.5 rounded text-sm bg-white" type="number" step="0.01" value={editForm.quantity} onChange={e => setEditForm({...editForm, quantity: Number(e.target.value)})} />
                                </div>
                                <div>
                                    <label className="text-[10px] text-gray-400 uppercase font-bold">Unidade</label>
                                    <select className="w-full border border-gray-300 p-1.5 rounded text-sm bg-white" value={editForm.unit} onChange={e => setEditForm({...editForm, unit: e.target.value})}>
                                        <option value="m">m</option>
                                        <option value="m²">m²</option>
                                        <option value="cm">cm</option>
                                        <option value="unidades">und</option>
                                        <option value="pares">par</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] text-gray-400 uppercase font-bold">Custo Unit. (R$)</label>
                                    <input className="w-full border border-gray-300 p-1.5 rounded text-sm bg-white" type="number" step="0.01" value={editForm.costPerUnit} onChange={e => setEditForm({...editForm, costPerUnit: Number(e.target.value)})} />
                                </div>
                                <div>
                                    <label className="text-[10px] text-gray-400 uppercase font-bold">Mínimo</label>
                                    <input className="w-full border border-gray-300 p-1.5 rounded text-sm bg-white" type="number" value={editForm.minStock} onChange={e => setEditForm({...editForm, minStock: Number(e.target.value)})} />
                                </div>
                            </div>
                            <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-200">
                                <button onClick={() => onDeleteMaterial(material.id)} className="text-red-500 text-xs hover:text-red-700 flex items-center gap-1 px-2 py-1">
                                    <Trash2 size={14} /> Excluir
                                </button>
                                <div className="flex gap-2">
                                    <button onClick={() => setIsEditing(null)} className="px-3 py-1.5 text-xs text-gray-600 bg-white border border-gray-200 rounded hover:bg-gray-50">Cancelar</button>
                                    <button onClick={saveEdit} className="px-3 py-1.5 text-xs bg-green-600 text-white rounded hover:bg-green-700 font-medium">Salvar</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            );
        })}
        
        {filteredMaterials.length === 0 && (
            <div className="text-center py-10 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                <p className="text-sm">Nenhum material encontrado.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Inventory;
