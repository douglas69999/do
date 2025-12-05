
import { Sale, Expense, Material, ShoeModel, BrandLogo } from '../types';

const STORAGE_KEYS = {
  SALES: 'shoe_app_sales',
  EXPENSES: 'shoe_app_expenses',
  MATERIALS: 'shoe_app_materials',
  MODELS: 'shoe_app_models',
  LOGOS: 'shoe_app_logos',
};

// Initial Mock Data to populate the app if empty
const MOCK_SALES: Sale[] = [
  { id: '1', customerName: 'Boutique Elegância', modelName: 'Scarpin Clássico Preto', quantity: 10, totalPrice: 1500, date: new Date(Date.now() - 86400000 * 2).toISOString(), status: 'Entregue' },
  { id: '2', customerName: 'Claudia Calçados', modelName: 'Sandália Verão Rosa', quantity: 25, totalPrice: 2250, date: new Date(Date.now() - 86400000 * 5).toISOString(), status: 'Em Produção' },
  { id: '3', customerName: 'Venda Direta - Joana', modelName: 'Bota Cano Curto', quantity: 1, totalPrice: 180, date: new Date().toISOString(), status: 'Pendente' },
];

const MOCK_EXPENSES: Expense[] = [
  { id: '1', description: 'Compra de Couro Bovino', category: 'Material', amount: 800, date: new Date(Date.now() - 86400000 * 10).toISOString() },
  { id: '2', description: 'Cola de Sapateiro (Lata)', category: 'Material', amount: 120, date: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: '3', description: 'Anúncio Instagram', category: 'Marketing', amount: 150, date: new Date().toISOString() },
];

const MOCK_MATERIALS: Material[] = [
  { id: '1', name: 'Couro Preto Liso', quantity: 15.5, unit: 'm²', minStock: 5, costPerUnit: 80 },
  { id: '2', name: 'Solado Borracha 35-39', quantity: 40, unit: 'pares', minStock: 20, costPerUnit: 15 },
  { id: '3', name: 'Fivela Dourada Pequena', quantity: 8, unit: 'unidades', minStock: 50, costPerUnit: 2.5 }, 
  { id: '4', name: 'Palmilha Conforto', quantity: 100, unit: 'pares', minStock: 30, costPerUnit: 5.0 },
];

const MOCK_MODELS: ShoeModel[] = [
  {
    id: '1',
    name: 'Scarpin Clássico Preto',
    description: 'Scarpin salto 10cm, bico fino, ideal para eventos formais.',
    imageUrl: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&q=80&w=400',
    suggestedPrice: 150.00,
    totalCost: 32.50,
    composition: [
      { materialId: '1', quantityUsed: 0.2 }, // 0.2 m2 of leather
      { materialId: '2', quantityUsed: 1 },   // 1 pair of sole
      { materialId: '4', quantityUsed: 1 },   // 1 pair of insole
    ]
  }
];

export const StorageService = {
  getSales: (): Sale[] => {
    const data = localStorage.getItem(STORAGE_KEYS.SALES);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(MOCK_SALES));
      return MOCK_SALES;
    }
    return JSON.parse(data);
  },
  saveSales: (sales: Sale[]) => localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales)),

  getExpenses: (): Expense[] => {
    const data = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(MOCK_EXPENSES));
      return MOCK_EXPENSES;
    }
    return JSON.parse(data);
  },
  saveExpenses: (expenses: Expense[]) => localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses)),

  getMaterials: (): Material[] => {
    const data = localStorage.getItem(STORAGE_KEYS.MATERIALS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(MOCK_MATERIALS));
      return MOCK_MATERIALS;
    }
    return JSON.parse(data);
  },
  saveMaterials: (materials: Material[]) => localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(materials)),

  getModels: (): ShoeModel[] => {
    const data = localStorage.getItem(STORAGE_KEYS.MODELS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.MODELS, JSON.stringify(MOCK_MODELS));
      return MOCK_MODELS;
    }
    return JSON.parse(data);
  },
  saveModels: (models: ShoeModel[]) => localStorage.setItem(STORAGE_KEYS.MODELS, JSON.stringify(models)),

  getLogos: (): BrandLogo[] => {
    const data = localStorage.getItem(STORAGE_KEYS.LOGOS);
    if (!data) return [];
    return JSON.parse(data);
  },
  saveLogos: (logos: BrandLogo[]) => localStorage.setItem(STORAGE_KEYS.LOGOS, JSON.stringify(logos)),
};
