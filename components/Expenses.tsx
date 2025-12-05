
import React, { useState } from 'react';
import { Expense, Material } from '../types';
import { Plus, DollarSign, PieChart as PieChartIcon, ArrowDownCircle, ShoppingBag, PackagePlus, CheckSquare, Square } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';

interface ExpensesProps {
  expenses: Expense[];
  materials: Material[];
  onAddExpense: (
    expense: Omit<Expense, 'id'>, 
    inventoryUpdate?: { materialId: string, quantityAdded: number }
  ) => void;
}

const Expenses: React.FC<ExpensesProps> = ({ expenses, materials, onAddExpense }) => {
  const [showForm, setShowForm] = useState(false);
  
  // Basic Form State
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Expense['category']>('Material');
  const [amount, setAmount] = useState(0);

  // Inventory Integration State
  const [selectedMaterialId, setSelectedMaterialId] = useState('');
  const [purchasedQuantity, setPurchasedQuantity] = useState(0);
  const [updateStock, setUpdateStock] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let inventoryUpdateData = undefined;

    // Logic for Material Purchase
    if (category === 'Material' && selectedMaterialId && updateStock) {
        inventoryUpdateData = {
            materialId: selectedMaterialId,
            quantityAdded: purchasedQuantity
        };
    }

    onAddExpense({
      description,
      category,
      amount,
      date: new Date().toISOString()
    }, inventoryUpdateData);

    // Reset Form
    setShowForm(false);
    setDescription('');
    setCategory('Material');
    setAmount(0);
    setSelectedMaterialId('');
    setPurchasedQuantity(0);
    setUpdateStock(true);
  };

  // Helper: When a material is selected, auto-fill description if empty
  const handleMaterialSelect = (matId: string) => {
    setSelectedMaterialId(matId);
    if (!description && matId) {
        const mat = materials.find(m => m.id === matId);
        if (mat) setDescription(`Compra de ${mat.name}`);
    }
  };

  // Prepare Pie Chart Data
  const categoryTotals = expenses.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.keys(categoryTotals).map(key => ({
    name: key,
    value: categoryTotals[key]
  }));

  const COLORS = ['#db2777', '#9333ea', '#2563eb', '#f59e0b', '#10b981'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Controle de Custos</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors w-full sm:w-auto justify-center"
        >
          <Plus size={18} /> Nova Despesa
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Form and List */}
        <div className="lg:col-span-2 space-y-6">
          {showForm && (
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 animate-in fade-in slide-in-from-top-4">
              <h3 className="text-lg font-bold mb-4 text-gray-800 border-b border-gray-100 pb-2">Registrar Saída de Caixa</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Category Selection */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Tipo de Despesa</label>
                    <select 
                        value={category} 
                        onChange={e => setCategory(e.target.value as any)} 
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-500 outline-none bg-white"
                    >
                      <option value="Material">Compra de Material (Estoque)</option>
                      <option value="Marketing">Marketing & Vendas</option>
                      <option value="Mão de Obra">Mão de Obra / Salários</option>
                      <option value="Outros">Despesas Operacionais / Outros</option>
                    </select>
                  </div>

                  {/* Dynamic Fields for Material Purchase */}
                  {category === 'Material' && (
                    <div className="md:col-span-2 bg-blue-50 p-4 rounded-lg border border-blue-100 space-y-3">
                        <div className="flex items-center gap-2 text-blue-800 font-semibold text-sm mb-1">
                            <PackagePlus size={18} />
                            Integração com Estoque
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-blue-700 uppercase mb-1">Selecionar Material</label>
                                <select 
                                    value={selectedMaterialId} 
                                    onChange={e => handleMaterialSelect(e.target.value)} 
                                    className="w-full p-2 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                                >
                                    <option value="">-- Selecione (Opcional) --</option>
                                    {materials.map(m => (
                                        <option key={m.id} value={m.id}>{m.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-blue-700 uppercase mb-1">Qtd Comprada</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="number" 
                                        step="0.01"
                                        value={purchasedQuantity} 
                                        onChange={e => setPurchasedQuantity(Number(e.target.value))} 
                                        className="w-full p-2 border border-blue-200 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                                        placeholder="0.00"
                                        disabled={!selectedMaterialId}
                                    />
                                    {selectedMaterialId && (
                                        <span className="flex items-center text-xs text-blue-600 font-medium whitespace-nowrap">
                                            {materials.find(m => m.id === selectedMaterialId)?.unit}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div 
                            className={`flex items-center gap-2 text-sm cursor-pointer select-none ${!selectedMaterialId ? 'opacity-50' : ''}`}
                            onClick={() => selectedMaterialId && setUpdateStock(!updateStock)}
                        >
                            {updateStock ? <CheckSquare size={18} className="text-blue-600" /> : <Square size={18} className="text-gray-400" />}
                            <span className={updateStock ? "text-blue-800 font-medium" : "text-gray-500"}>Adicionar quantidade ao estoque automaticamente</span>
                        </div>
                    </div>
                  )}

                  {/* Standard Fields */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Descrição</label>
                    <input 
                        required 
                        type="text" 
                        value={description} 
                        onChange={e => setDescription(e.target.value)} 
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-500 outline-none" 
                        placeholder="Ex: Pagamento Fornecedor X" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Valor Total (R$)</label>
                    <input 
                        required 
                        type="number" 
                        min="0" 
                        step="0.01" 
                        value={amount} 
                        onChange={e => setAmount(Number(e.target.value))} 
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-500 outline-none font-medium" 
                    />
                  </div>
                  <div>
                     <label className="block text-sm font-semibold text-gray-700 mb-1">&nbsp;</label>
                     <div className="p-2.5 text-sm text-gray-500 flex items-center gap-1">
                        <ShoppingBag size={16}/> 
                        {category === 'Material' ? 'Compra de Insumos' : category === 'Marketing' ? 'Vendas/Ads' : 'Custo Geral'}
                     </div>
                  </div>

                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                   <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancelar</button>
                   <button type="submit" className="px-6 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 shadow-md transform active:scale-95 transition-all">Salvar Despesa</button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <span className="font-semibold text-gray-700 text-sm uppercase">Histórico Recente</span>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-white text-gray-400 font-medium text-xs uppercase tracking-wider border-b border-gray-100">
                    <tr>
                    <th className="p-4 font-semibold">Data</th>
                    <th className="p-4 font-semibold">Descrição</th>
                    <th className="p-4 font-semibold">Categoria</th>
                    <th className="p-4 text-right font-semibold">Valor</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {expenses.slice().reverse().map((exp) => (
                    <tr key={exp.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-4 whitespace-nowrap">{new Date(exp.date).toLocaleDateString('pt-BR')}</td>
                        <td className="p-4 font-medium text-gray-800">{exp.description}</td>
                        <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                            exp.category === 'Material' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                            exp.category === 'Marketing' ? 'bg-pink-50 text-pink-700 border-pink-100' :
                            'bg-gray-100 text-gray-600 border-gray-200'
                        }`}>
                            {exp.category}
                        </span>
                        </td>
                        <td className="p-4 text-right text-red-600 font-bold whitespace-nowrap">
                        - R$ {exp.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                    </tr>
                    ))}
                    {expenses.length === 0 && (
                        <tr>
                            <td colSpan={4} className="p-8 text-center text-gray-400">Nenhuma despesa registrada.</td>
                        </tr>
                    )}
                </tbody>
                </table>
            </div>
          </div>
        </div>

        {/* Right Column: Analytics */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80 flex flex-col">
            <h3 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
              <PieChartIcon size={20} className="text-primary-500" />
              Gastos por Categoria
            </h3>
            <div className="flex-1 min-h-0">
               <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(value: number) => `R$ ${value.toLocaleString('pt-BR')}`} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-xl text-white shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 transform translate-x-2 -translate-y-2 group-hover:scale-110 transition-transform">
                <DollarSign size={100} />
            </div>
            <div className="flex items-center gap-3 mb-4 opacity-90 relative z-10">
              <ArrowDownCircle size={24} className="text-red-400"/>
              <span className="font-medium text-lg">Total Saídas</span>
            </div>
            <p className="text-4xl font-bold relative z-10 tracking-tight">
              R$ {expenses.reduce((acc, e) => acc + e.amount, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-sm mt-3 opacity-60 relative z-10 border-t border-slate-700 pt-3">
              Mantenha os custos sob controle para maximizar o lucro operacional.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Expenses;
