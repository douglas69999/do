import React, { useState } from 'react';
import { Sale } from '../types';
import { Plus, Search, CheckCircle, Clock, XCircle, Truck } from 'lucide-react';

interface SalesProps {
  sales: Sale[];
  onAddSale: (sale: Omit<Sale, 'id'>) => void;
  onUpdateStatus: (id: string, status: Sale['status']) => void;
}

const Sales: React.FC<SalesProps> = ({ sales, onAddSale, onUpdateStatus }) => {
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form State
  const [customerName, setCustomerName] = useState('');
  const [modelName, setModelName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [totalPrice, setTotalPrice] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddSale({
      customerName,
      modelName,
      quantity,
      totalPrice,
      date: new Date().toISOString(),
      status: 'Pendente'
    });
    setShowForm(false);
    // Reset
    setCustomerName('');
    setModelName('');
    setQuantity(1);
    setTotalPrice(0);
  };

  const filteredSales = sales.filter(s => 
    s.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.modelName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Entregue': return 'bg-green-100 text-green-700';
      case 'Em Produção': return 'bg-blue-100 text-blue-700';
      case 'Cancelado': return 'bg-red-100 text-red-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'Entregue': return <CheckCircle size={16} className="mr-1" />;
      case 'Em Produção': return <Truck size={16} className="mr-1" />;
      case 'Cancelado': return <XCircle size={16} className="mr-1" />;
      default: return <Clock size={16} className="mr-1" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Gestão de Vendas</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
        >
          <Plus size={18} /> Nova Venda
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 animate-in fade-in slide-in-from-top-4">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">Registrar Venda</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
              <input required type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="Nome do cliente ou loja" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Modelo do Calçado</label>
              <input required type="text" value={modelName} onChange={e => setModelName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none" placeholder="Ex: Scarpin Vermelho" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade (Pares)</label>
              <input required type="number" min="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Valor Total (R$)</label>
              <input required type="number" min="0" step="0.01" value={totalPrice} onChange={e => setTotalPrice(Number(e.target.value))} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none" />
            </div>
            <div className="md:col-span-2 flex justify-end gap-3 mt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
              <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">Salvar Venda</button>
            </div>
          </form>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={18} className="text-gray-400" />
        </div>
        <input 
          type="text" 
          placeholder="Buscar vendas por cliente ou modelo..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-900 font-semibold border-b border-gray-100">
              <tr>
                <th className="p-4">Data</th>
                <th className="p-4">Cliente</th>
                <th className="p-4">Modelo</th>
                <th className="p-4">Qtd</th>
                <th className="p-4">Valor</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4">{new Date(sale.date).toLocaleDateString('pt-BR')}</td>
                  <td className="p-4 font-medium text-gray-900">{sale.customerName}</td>
                  <td className="p-4">{sale.modelName}</td>
                  <td className="p-4">{sale.quantity}</td>
                  <td className="p-4">R$ {sale.totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(sale.status)}`}>
                      {getStatusIcon(sale.status)}
                      {sale.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <select 
                      value={sale.status}
                      onChange={(e) => onUpdateStatus(sale.id, e.target.value as Sale['status'])}
                      className="text-xs border border-gray-200 rounded p-1 focus:border-primary-500 outline-none bg-white"
                    >
                      <option value="Pendente">Pendente</option>
                      <option value="Em Produção">Em Produção</option>
                      <option value="Entregue">Entregue</option>
                      <option value="Cancelado">Cancelado</option>
                    </select>
                  </td>
                </tr>
              ))}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">
                    Nenhuma venda encontrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Sales;