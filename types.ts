
export interface Sale {
  id: string;
  customerName: string;
  modelName: string;
  quantity: number;
  totalPrice: number;
  date: string; // ISO string
  status: 'Pendente' | 'Em Produção' | 'Entregue' | 'Cancelado';
}

export interface Expense {
  id: string;
  description: string;
  category: 'Material' | 'Mão de Obra' | 'Marketing' | 'Outros';
  amount: number;
  date: string; // ISO string
}

export interface Material {
  id: string;
  name: string;
  quantity: number;
  unit: string; // e.g., 'm²', 'kg', 'unidades'
  minStock: number;
  costPerUnit: number;
}

export interface ModelComposition {
  materialId: string;
  quantityUsed: number; // The amount used per pair
}

export interface ShoeModel {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  composition: ModelComposition[];
  totalCost: number; // Auto-calculated based on materials
  suggestedPrice: number;
}

export interface BrandLogo {
  id: string;
  name: string;
  imageData: string; // Base64 png
}

export enum Tab {
  DASHBOARD = 'Painel Geral',
  MODELS = 'Modelos',
  INVENTORY = 'Materiais',
  AI_ASSISTANT = 'Consultora IA',
  LOGO_CREATOR = 'Criador de Logo',
  DESIGN_STUDIO = 'Estúdio de Design',
}

export interface AIAnalysisResult {
  summary: string;
  recommendations: string[];
  sentiment: 'Positivo' | 'Neutro' | 'Negativo';
}
