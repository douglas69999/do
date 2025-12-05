
import React, { useState, useMemo } from 'react';
import { Sale, Expense, Material, ShoeModel } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Cell } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Package, AlertTriangle, Calendar, Filter, Plus, Search, CheckCircle, Truck, XCircle, Clock, ArrowUpCircle, ArrowDownCircle, Wallet, Eye, EyeOff, Calculator, Percent, Target } from 'lucide-react';

interface DashboardProps {
  sales: Sale[];
  expenses: Expense[];
  materials: Material[];
  models: ShoeModel[];
  onAddSale: (sale: Omit<Sale, 'id'>) => void;
  onUpdateStatus: (id: string, status: Sale['status']) => void;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
}

type DateFilter = 'today' | 'yesterday' | 'last7' | 'month' | 'lastMonth' | 'custom';
type TransactionType = 'ALL' | 'SALE' | 'EXPENSE';

const Dashboard: React.FC<DashboardProps> = ({ sales, expenses, materials, models, onAddSale, onUpdateStatus, onAddExpense }) => {
  // Filter State
  const [filterType, setFilterType] = useState<DateFilter>('month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [transactionFilter, setTransactionFilter] = useState<TransactionType>('ALL');
  
  // Toggle to hide inventory purchases from calculations
  const [hideStockPurchases, setHideStockPurchases] = useState(false);

  // Forms State
  const [activeForm, setActiveForm] = useState<'NONE' | 'SALE' | 'EXPENSE'>('NONE');
  
  // Sale Form State
  const [customerName, setCustomerName] = useState('');
  const [modelName, setModelName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [totalPrice, setTotalPrice] = useState(0);
  
  // Expense Form State
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseCategory, setExpenseCategory] = useState<Expense['category']>('Outros');
  const [expenseAmount, setExpenseAmount] = useState(0);

  const [listSearch, setListSearch] = useState('');

  // --- Filtering Logic ---
  const getDateRange = () => {
    const now = new Date();
    const start = new Date(now);
    const end = new Date(now);

    switch (filterType) {
        case 'today':
            start.setHours(0,0,0,0);
            end.setHours(23,59,59,999);
            break;
        case 'yesterday':
            start.setDate(now.getDate() - 1);
            start.setHours(0,0,0,0);
            end.setDate(now.getDate() - 1);
            end.setHours(23,59,59,999);
            break;
        case 'last7':
            start.setDate(now.getDate() - 7);
            start.setHours(0,0,0,0);
            break;
        case 'month': // This Month
            start.setDate(1);
            start.setHours(0,0,0,0);
            break;
        case 'lastMonth':
            start.setMonth(now.getMonth() - 1);
            start.setDate(1);
            start.setHours(0,0,0,0);
            end.setDate(0); // Last day of previous month
            end.setHours(23,59,59,999);
            break;
        case 'custom':
            if (customStart) {
                const s = new Date(customStart);
                s.setHours(0,0,0,0);
                start.setTime(s.getTime());
            }
            if (customEnd) {
                const e = new Date(customEnd);
                e.setHours(23,59,59,999);
                end.setTime(e.getTime());
            }
            break;
    }
    return { start, end };
  };

  const { start: dateStart, end: dateEnd } = getDateRange();

  const isWithinRange = (dateStr: string) => {
    const d = new Date(dateStr);
    return d >= dateStart && d <= dateEnd;
  };

  const filteredSales = useMemo(() => sales.filter(s => isWithinRange(s.date)), [sales, filterType, customStart, customEnd]);
  
  // Filter Expenses: Time range + Optional Hide Stock Purchases
  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
        const inTime = isWithinRange(e.date);
        const notStock = hideStockPurchases ? e.category !== 'Material' : true;
        return inTime && notStock;
    });
  }, [expenses, filterType, customStart, customEnd, hideStockPurchases]);
  
  // Unified Transaction List
  const transactions = useMemo(() => {
    const sList = filteredSales.map(s => ({
        id: s.id,
        date: s.date,
        type: 'SALE',
        desc: s.customerName,
        detail: s.modelName,
        amount: s.totalPrice,
        status: s.status,
        raw: s
    }));
    const eList = filteredExpenses.map(e => ({
        id: e.id,
        date: e.date,
        type: 'EXPENSE',
        desc: e.description,
        detail: e.category,
        amount: e.amount,
        status: 'Concluído',
        raw: e
    }));

    const combined = [...sList, ...eList];
    return combined.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [filteredSales, filteredExpenses]);

  // Search and Type Filtering
  const displayTransactions = useMemo(() => 
    transactions.filter(t => {
        const matchesSearch = t.desc.toLowerCase().includes(listSearch.toLowerCase()) || 
                              t.detail.toLowerCase().includes(listSearch.toLowerCase());
        const matchesType = transactionFilter === 'ALL' || t.type === transactionFilter;
        return matchesSearch && matchesType;
    }), [transactions, listSearch, transactionFilter]);

  // --- KPI Calculations ---
  
  // 1. Cash Flow
  const totalRevenue = filteredSales.reduce((acc, sale) => acc + sale.totalPrice, 0);
  const totalExpenses = filteredExpenses.reduce((acc, exp) => acc + exp.amount, 0);
  const netProfit = totalRevenue - totalExpenses; // Cash Profit
  
  // 2. Theoretical Margin (CMV Calculation)
  // How much did it cost to produce the shoes sold in this period?
  const theoreticalCostOfGoodsSold = filteredSales.reduce((acc, sale) => {
      const model = models.find(m => m.name === sale.modelName);
      // Use model total cost if available, otherwise 0
      const unitCost = model ? model.totalCost : 0;
      return acc + (unitCost * sale.quantity);
  }, 0);

  const grossMargin = totalRevenue - theoreticalCostOfGoodsSold; // Revenue - Production Cost
  const grossMarginPercent = totalRevenue > 0 ? (grossMargin / totalRevenue) * 100 : 0;

  const lowStockCount = materials.filter(m => m.quantity <= m.minStock).length;

  // --- Chart Data Preparation ---
  const dailyData = useMemo(() => {
    const map = new Map<string, { name: string, receita: number, despesas: number }>();
    
    filteredSales.forEach(s => {
        const day = new Date(s.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        if (!map.has(day)) map.set(day, { name: day, receita: 0, despesas: 0 });
        map.get(day)!.receita += s.totalPrice;
    });

    filteredExpenses.forEach(e => {
        const day = new Date(e.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        if (!map.has(day)) map.set(day, { name: day, receita: 0, despesas: 0 });
        map.get(day)!.despesas += e.amount;
    });

    return Array.from(map.values()).sort((a,b) => {
       const [d1, m1] = a.name.split('/').map(Number);
       const [d2, m2] = b.name.split('/').map(Number);
       return (m1 * 31 + d1) - (m2 * 31 + d2);
    });
  }, [filteredSales, filteredExpenses]);

  // --- Manufacturer Insights: Profit Margin per Model ---
  const modelMargins = useMemo(() => {
    return models.map(m => {
        const margin = m.suggestedPrice - m.totalCost;
        const marginPercent = m.suggestedPrice > 0 ? (margin / m.suggestedPrice) * 100 : 0;
        return {
            name: m.name,
            margin,
            marginPercent,
            price: m.suggestedPrice,
            cost: m.totalCost
        };
    })
    .sort((a,b) => b.marginPercent - a.marginPercent)
    .slice(0, 6); // Top 6
  }, [models]);

  // --- Handlers ---
  const handleModelChange = (selectedName: string) => {
    setModelName(selectedName);
    const model = models.find(m => m.name === selectedName);
    if (model) {
        setTotalPrice(model.suggestedPrice * quantity);
    }
  };

  const handleQuantityChange = (newQty: number) => {
    setQuantity(newQty);
    const model = models.find(m => m.name === modelName);
    if (model) {
        setTotalPrice(model.suggestedPrice * newQty);
    }
  };

  const handleSaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddSale({
      customerName,
      modelName,
      quantity,
      totalPrice,
      date: new Date().toISOString(),
      status: 'Pendente'
    });
    setActiveForm('NONE');
    setCustomerName('');
    setModelName('');
    setQuantity(1);
    setTotalPrice(0);
  };

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddExpense({
        description: expenseDesc,
        category: expenseCategory,
        amount: expenseAmount,
        date: new Date().toISOString()
    });
    setActiveForm('NONE');
    setExpenseDesc('');
    setExpenseAmount(0);
    setExpenseCategory('Outros');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* --- Filter Bar --- */}
      <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
         
         <div className="flex flex-col md:flex-row gap-3 w-full xl:w-auto">
             <div className="flex items-center gap-2 px-2 shrink-0">
                <Filter size={20} className="text-gray-400" />
                <span className="text-sm font-semibold text-gray-600">Filtros:</span>
             </div>
             <div className="flex gap-2 p-1 overflow-x-auto w-full no-scrollbar">
                {[
                    { id: 'today', label: 'Hoje' },
                    { id: 'yesterday', label: 'Ontem' },
                    { id: 'last7', label: '7 Dias' },
                    { id: 'month', label: 'Mês Atual' },
                    { id: 'custom', label: 'Personalizado' },
                ].map(f => (
                    <button
                        key={f.id}
                        onClick={() => setFilterType(f.id as DateFilter)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                            filterType === f.id 
                            ? 'bg-slate-800 text-white shadow-md' 
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        {f.label}
                    </button>
                ))}
             </div>
         </div>

         <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto justify-between xl:justify-end">
             {filterType === 'custom' && (
                <div className="flex items-center gap-2 text-sm animate-in fade-in bg-gray-50 px-3 py-1 rounded-lg border border-gray-200">
                    <input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} className="bg-transparent outline-none text-gray-600"/>
                    <span className="text-gray-400">até</span>
                    <input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} className="bg-transparent outline-none text-gray-600"/>
                </div>
             )}

             <button 
                onClick={() => setHideStockPurchases(!hideStockPurchases)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                    hideStockPurchases 
                    ? 'bg-purple-100 text-purple-700 border-purple-200' 
                    : 'bg-white text-gray-400 border-gray-200 hover:border-gray-300'
                }`}
             >
                {hideStockPurchases ? <EyeOff size={14}/> : <Eye size={14}/>}
                {hideStockPurchases ? 'Ignorando Compras de Estoque' : 'Mostrar Compras de Estoque'}
             </button>
         </div>
      </div>

      {lowStockCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg flex items-center gap-3 text-sm animate-pulse">
            <AlertTriangle size={18} />
            <span className="font-medium">Atenção:</span> Existem {lowStockCount} materiais com estoque abaixo do mínimo. Verifique a aba Materiais.
        </div>
      )}

      {/* --- KPIs THEMATIC CARDS --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        
        {/* Card 1: Revenue (GREEN) */}
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 p-5 rounded-xl shadow-lg text-white relative overflow-hidden group">
          <div className="relative z-10">
             <div className="flex justify-between items-start mb-2">
                <p className="text-xs font-bold text-emerald-100 uppercase tracking-wider flex items-center gap-1">
                   Receita Total
                </p>
             </div>
             <p className="text-2xl font-bold">R$ {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
             <p className="text-[10px] text-emerald-100 mt-2 opacity-80">
                Vendas registradas no período
             </p>
          </div>
          <div className="absolute -bottom-4 -right-4 text-emerald-800/20 transform group-hover:scale-110 transition-transform">
             <TrendingUp size={80} />
          </div>
        </div>

        {/* Card 2: Total Expenses (RED) */}
        <div className="bg-gradient-to-br from-rose-500 to-rose-700 p-5 rounded-xl shadow-lg text-white relative overflow-hidden group">
          <div className="relative z-10">
             <div className="flex justify-between items-start mb-2">
                <p className="text-xs font-bold text-rose-100 uppercase tracking-wider flex items-center gap-1">
                   Saídas Totais
                </p>
             </div>
             <p className="text-2xl font-bold">R$ {totalExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
             <p className="text-[10px] text-rose-100 mt-2 opacity-80">
                {hideStockPurchases ? '(Excluindo compras de estoque)' : 'Custos fixos, variáveis e compras'}
             </p>
          </div>
          <div className="absolute -bottom-4 -right-4 text-rose-800/20 transform group-hover:scale-110 transition-transform">
             <ArrowDownCircle size={80} />
          </div>
        </div>

        {/* Card 3: Net Profit (BLUE) */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-700 p-5 rounded-xl shadow-lg text-white relative overflow-hidden group">
           <div className="relative z-10">
             <div className="flex justify-between items-start mb-2">
                <p className="text-xs font-bold text-blue-100 uppercase tracking-wider flex items-center gap-1">
                   Lucro Líquido (Caixa)
                </p>
             </div>
             <p className="text-2xl font-bold">
                 R$ {netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
             </p>
             <div className="flex items-center gap-2 mt-2">
                {netProfit >= 0 ? (
                    <span className="text-xs bg-blue-400/30 px-2 py-0.5 rounded text-blue-50 border border-blue-300/30 flex items-center gap-1">
                        <TrendingUp size={10} /> Saldo Positivo
                    </span>
                ) : (
                    <span className="text-xs bg-red-400/30 px-2 py-0.5 rounded text-red-50 border border-red-300/30 flex items-center gap-1">
                        <AlertTriangle size={10} /> Saldo Negativo
                    </span>
                )}
             </div>
          </div>
          <div className="absolute -bottom-4 -right-4 text-blue-900/20 transform group-hover:scale-110 transition-transform">
             <Wallet size={80} />
          </div>
        </div>

        {/* Card 4: Gross Margin (INDIGO - Original Style) */}
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 p-5 rounded-xl shadow-lg text-white relative overflow-hidden group">
           <div className="relative z-10">
              <div className="flex justify-between items-start mb-2">
                 <p className="text-xs font-bold text-indigo-200 uppercase tracking-wider flex items-center gap-1">
                    Margem de Contribuição
                 </p>
              </div>
              <p className="text-2xl font-bold">R$ {grossMargin.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              <div className="flex items-center gap-2 mt-2">
                 <span className="text-xs bg-indigo-400/30 px-2 py-0.5 rounded text-indigo-100 border border-indigo-300/30 flex items-center gap-1">
                    <Percent size={10} /> {grossMarginPercent.toFixed(0)}% de margem
                 </span>
              </div>
              <p className="text-[10px] text-indigo-300 mt-2 opacity-80">
                (Lucro técnico por produto)
              </p>
           </div>
           <div className="absolute -bottom-4 -right-4 text-indigo-900/20 transform group-hover:scale-110 transition-transform">
              <Calculator size={80} />
           </div>
        </div>
      </div>

      {/* --- Charts Row: Flow & Profitability --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Main Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Fluxo Financeiro Diário</h3>
                {hideStockPurchases && <span className="text-xs text-purple-600 font-medium bg-purple-50 px-2 py-1 rounded">Sem Estoque</span>}
              </div>
              <ResponsiveContainer width="100%" height="85%">
                <AreaChart data={dailyData} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorReceita" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorDespesas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#94a3b8" tick={{fontSize: 12}} />
                  <YAxis stroke="#94a3b8" tick={{fontSize: 12}} />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <Tooltip formatter={(value: number) => `R$ ${value.toLocaleString('pt-BR')}`} />
                  <Area type="monotone" dataKey="receita" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorReceita)" name="Receita" />
                  <Area type="monotone" dataKey="despesas" stroke="#f43f5e" strokeWidth={2} fillOpacity={1} fill="url(#colorDespesas)" name="Despesas" />
                </AreaChart>
              </ResponsiveContainer>
          </div>

          {/* Model Profitability Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80 flex flex-col">
              <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
                 <Target size={20} className="text-blue-600"/> Rentabilidade por Modelo
              </h3>
              <p className="text-xs text-gray-500 mb-4">Top modelos com melhor margem de lucro (Preço - Custo)</p>
              <div className="flex-1 min-h-0">
                  {models.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={modelMargins} layout="vertical" margin={{top: 5, right: 30, left: 10, bottom: 5}}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 11, fill: '#64748b'}} interval={0} />
                        <Tooltip 
                            cursor={{fill: '#f8fafc'}}
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    const data = payload[0].payload;
                                    return (
                                    <div className="bg-white p-3 shadow-xl rounded-lg border border-gray-100">
                                        <p className="font-bold text-sm mb-1">{data.name}</p>
                                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                                            <span className="text-gray-500">Venda:</span>
                                            <span className="font-medium">R$ {data.price.toFixed(2)}</span>
                                            <span className="text-gray-500">Custo:</span>
                                            <span className="font-medium text-red-500">R$ {data.cost.toFixed(2)}</span>
                                            <span className="text-gray-800 font-bold pt-1">Margem:</span>
                                            <span className={`font-bold pt-1 ${data.marginPercent > 40 ? 'text-emerald-600' : 'text-blue-600'}`}>
                                                {data.marginPercent.toFixed(1)}%
                                            </span>
                                        </div>
                                    </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Bar dataKey="marginPercent" radius={[0, 4, 4, 0]} barSize={20}>
                            {modelMargins.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.marginPercent > 50 ? '#10b981' : entry.marginPercent > 30 ? '#3b82f6' : '#f59e0b'} />
                            ))}
                        </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                  ) : (
                      <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm">
                          <p>Nenhum modelo cadastrado.</p>
                      </div>
                  )}
              </div>
          </div>
      </div>

      {/* --- Transactions Section (Sales & Expenses) --- */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-4">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                Movimentações
            </h2>
            <div className="flex gap-2 w-full sm:w-auto">
                <button 
                  onClick={() => setActiveForm(activeForm === 'SALE' ? 'NONE' : 'SALE')}
                  className={`flex-1 sm:flex-none px-4 py-2 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-colors text-sm font-medium ${activeForm === 'SALE' ? 'bg-emerald-700 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}`}
                >
                    <Plus size={16} /> Registrar Venda
                </button>
                <button 
                  onClick={() => setActiveForm(activeForm === 'EXPENSE' ? 'NONE' : 'EXPENSE')}
                  className={`flex-1 sm:flex-none px-4 py-2 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-colors text-sm font-medium ${activeForm === 'EXPENSE' ? 'bg-rose-700 text-white' : 'bg-rose-600 hover:bg-rose-700 text-white'}`}
                >
                    <ArrowDownCircle size={16} /> Registrar Despesa
                </button>
            </div>
        </div>

        {/* Forms */}
        {activeForm === 'SALE' && (
            <div className="bg-emerald-50 p-6 rounded-xl shadow-inner border border-emerald-100 animate-in fade-in slide-in-from-top-4">
            <h3 className="text-lg font-bold mb-4 text-emerald-800 flex items-center gap-2"><ArrowUpCircle size={20}/> Nova Venda</h3>
            <form onSubmit={handleSaleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-emerald-700 mb-1">Cliente</label>
                  <input required type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full p-2 border border-emerald-200 rounded-md focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Nome do cliente" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-emerald-700 mb-1">Modelo</label>
                  {models.length > 0 ? (
                      <select 
                        required 
                        value={modelName} 
                        onChange={e => handleModelChange(e.target.value)}
                        className="w-full p-2 border border-emerald-200 rounded-md focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                      >
                          <option value="">Selecione um modelo...</option>
                          {models.map(m => (
                              <option key={m.id} value={m.name}>{m.name} (Sugerido: R$ {m.suggestedPrice})</option>
                          ))}
                      </select>
                  ) : (
                      <input 
                        required 
                        type="text" 
                        value={modelName} 
                        onChange={e => handleModelChange(e.target.value)} 
                        className="w-full p-2 border border-emerald-200 rounded-md focus:ring-2 focus:ring-emerald-500 outline-none" 
                        placeholder="Ex: Scarpin" 
                      />
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-emerald-700 mb-1">Qtd (Pares)</label>
                  <input required type="number" min="1" value={quantity} onChange={e => handleQuantityChange(Number(e.target.value))} className="w-full p-2 border border-emerald-200 rounded-md focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-emerald-700 mb-1">Valor Total (R$)</label>
                  <input required type="number" min="0" step="0.01" value={totalPrice} onChange={e => setTotalPrice(Number(e.target.value))} className="w-full p-2 border border-emerald-200 rounded-md focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <div className="md:col-span-2 flex justify-end gap-3 mt-2">
                  <button type="button" onClick={() => setActiveForm('NONE')} className="px-4 py-2 text-gray-600 hover:bg-emerald-100 rounded-lg">Cancelar</button>
                  <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium">Salvar Venda</button>
                </div>
            </form>
            </div>
        )}

        {activeForm === 'EXPENSE' && (
            <div className="bg-rose-50 p-6 rounded-xl shadow-inner border border-rose-100 animate-in fade-in slide-in-from-top-4">
            <h3 className="text-lg font-bold mb-4 text-rose-800 flex items-center gap-2"><ArrowDownCircle size={20}/> Nova Despesa</h3>
            <form onSubmit={handleExpenseSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                <label className="block text-sm font-medium text-rose-700 mb-1">Descrição</label>
                <input required type="text" value={expenseDesc} onChange={e => setExpenseDesc(e.target.value)} className="w-full p-2 border border-rose-200 rounded-md focus:ring-2 focus:ring-rose-500 outline-none" placeholder="Ex: Conta de Luz..." />
                </div>
                <div>
                <label className="block text-sm font-medium text-rose-700 mb-1">Categoria</label>
                <select 
                    value={expenseCategory} 
                    onChange={e => setExpenseCategory(e.target.value as any)} 
                    className="w-full p-2 border border-rose-200 rounded-md focus:ring-2 focus:ring-rose-500 outline-none bg-white"
                >
                    <option value="Material">Material (Estoque)</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Mão de Obra">Mão de Obra</option>
                    <option value="Outros">Outros</option>
                </select>
                </div>
                <div className="md:col-span-2">
                <label className="block text-sm font-medium text-rose-700 mb-1">Valor Total (R$)</label>
                <input required type="number" min="0" step="0.01" value={expenseAmount} onChange={e => setExpenseAmount(Number(e.target.value))} className="w-full p-2 border border-rose-200 rounded-md focus:ring-2 focus:ring-rose-500 outline-none font-bold text-rose-800" />
                </div>
                <div className="md:col-span-2 flex justify-end gap-3 mt-2">
                <button type="button" onClick={() => setActiveForm('NONE')} className="px-4 py-2 text-gray-600 hover:bg-rose-100 rounded-lg">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 font-medium">Lançar Despesa</button>
                </div>
            </form>
            </div>
        )}

        {/* Transactions Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-3 border-b border-gray-100 flex flex-col sm:flex-row items-center gap-3">
                <div className="flex bg-gray-100 rounded-lg p-1">
                    <button 
                        onClick={() => setTransactionFilter('ALL')} 
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${transactionFilter === 'ALL' ? 'bg-white shadow text-slate-800' : 'text-gray-500'}`}
                    >
                        Tudo
                    </button>
                    <button 
                        onClick={() => setTransactionFilter('SALE')} 
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${transactionFilter === 'SALE' ? 'bg-emerald-500 shadow text-white' : 'text-gray-500'}`}
                    >
                        Entradas
                    </button>
                    <button 
                        onClick={() => setTransactionFilter('EXPENSE')} 
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${transactionFilter === 'EXPENSE' ? 'bg-rose-500 shadow text-white' : 'text-gray-500'}`}
                    >
                        Saídas
                    </button>
                </div>
                <div className="relative flex-1 w-full">
                    <Search size={16} className="absolute left-2.5 top-2.5 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Buscar transações..." 
                        value={listSearch}
                        onChange={(e) => setListSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg outline-none text-sm focus:border-slate-400"
                    />
                </div>
            </div>
            <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-gray-900 font-semibold border-b border-gray-100">
                <tr>
                    <th className="p-4">Data</th>
                    <th className="p-4 text-center">Tipo</th>
                    <th className="p-4">Descrição</th>
                    <th className="p-4">Detalhe</th>
                    <th className="p-4 text-right">Valor</th>
                    <th className="p-4 text-center">Status</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                {displayTransactions.map((t, idx) => (
                    <tr key={`${t.type}-${t.id}-${idx}`} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 whitespace-nowrap text-gray-500">{new Date(t.date).toLocaleDateString('pt-BR')}</td>
                    <td className="p-4 text-center">
                        <span className={`inline-flex p-1.5 rounded-full ${t.type === 'SALE' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                            {t.type === 'SALE' ? <ArrowUpCircle size={16} /> : <ArrowDownCircle size={16} />}
                        </span>
                    </td>
                    <td className="p-4 font-medium text-gray-900">{t.desc}</td>
                    <td className="p-4">
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded-full text-gray-600 border border-gray-200">
                            {t.detail}
                        </span>
                    </td>
                    <td className={`p-4 text-right font-bold whitespace-nowrap ${t.type === 'SALE' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {t.type === 'SALE' ? '+ ' : '- '}
                        R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-4 text-center">
                        {t.type === 'SALE' ? (
                             <select 
                                value={t.status}
                                onChange={(e) => onUpdateStatus(t.id, e.target.value as Sale['status'])}
                                className={`text-[10px] uppercase font-bold border-none bg-transparent outline-none cursor-pointer ${
                                    t.status === 'Entregue' ? 'text-emerald-600' :
                                    t.status === 'Em Produção' ? 'text-blue-600' :
                                    t.status === 'Cancelado' ? 'text-red-600' : 'text-amber-600'
                                }`}
                             >
                                <option value="Pendente">Pendente</option>
                                <option value="Em Produção">Produção</option>
                                <option value="Entregue">Entregue</option>
                                <option value="Cancelado">Cancelado</option>
                             </select>
                        ) : (
                            <span className="text-[10px] uppercase font-bold text-gray-400">Concluído</span>
                        )}
                    </td>
                    </tr>
                ))}
                {displayTransactions.length === 0 && (
                    <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400">
                        Nenhuma movimentação encontrada neste período.
                    </td>
                    </tr>
                )}
                </tbody>
            </table>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
