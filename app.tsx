
import React, { useState, useEffect } from 'react';
import { HashRouter } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Models from './components/Models';
import AIAssistant from './components/AIAssistant';
import LogoCreator from './components/LogoCreator';
import DesignStudio from './components/DesignStudio';
import { Tab, Sale, Expense, Material, ShoeModel, BrandLogo } from './types';
import { StorageService } from './services/storageService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  
  // App State
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [models, setModels] = useState<ShoeModel[]>([]);
  const [logos, setLogos] = useState<BrandLogo[]>([]);
  const [loading, setLoading] = useState(true);

  // Load Data on Mount
  useEffect(() => {
    setSales(StorageService.getSales());
    setExpenses(StorageService.getExpenses());
    setMaterials(StorageService.getMaterials());
    setModels(StorageService.getModels());
    setLogos(StorageService.getLogos());
    setLoading(false);
  }, []);

  // Handlers for Data Updates
  const handleAddSale = (newSale: Omit<Sale, 'id'>) => {
    const saleWithId: Sale = { ...newSale, id: Date.now().toString() };
    const updatedSales = [saleWithId, ...sales];
    setSales(updatedSales);
    StorageService.saveSales(updatedSales);
  };

  const handleUpdateSaleStatus = (id: string, status: Sale['status']) => {
    const updatedSales = sales.map(s => s.id === id ? { ...s, status } : s);
    setSales(updatedSales);
    StorageService.saveSales(updatedSales);
  };

  const handleAddExpense = (
    newExpense: Omit<Expense, 'id'>, 
    inventoryUpdate?: { materialId: string, quantityAdded: number }
  ) => {
    // 1. Add Expense
    const expenseWithId: Expense = { ...newExpense, id: Date.now().toString() };
    const updatedExpenses = [...expenses, expenseWithId];
    setExpenses(updatedExpenses);
    StorageService.saveExpenses(updatedExpenses);

    // 2. Update Inventory if requested
    if (inventoryUpdate) {
      const updatedMaterials = materials.map(m => {
        if (m.id === inventoryUpdate.materialId) {
          // Update quantity and potentially the cost if needed, 
          // but for now we just add quantity. 
          // In a complex app we might calculate weighted average cost.
          return { ...m, quantity: m.quantity + inventoryUpdate.quantityAdded };
        }
        return m;
      });
      setMaterials(updatedMaterials);
      StorageService.saveMaterials(updatedMaterials);
    }
  };

  const handleAddMaterial = (newMat: Omit<Material, 'id'>) => {
    const matWithId: Material = { ...newMat, id: Date.now().toString() };
    const updatedMaterials = [...materials, matWithId];
    setMaterials(updatedMaterials);
    StorageService.saveMaterials(updatedMaterials);
  };

  const handleUpdateMaterial = (updatedMat: Material) => {
    const updatedMaterials = materials.map(m => m.id === updatedMat.id ? updatedMat : m);
    setMaterials(updatedMaterials);
    StorageService.saveMaterials(updatedMaterials);
  };

  const handleDeleteMaterial = (id: string) => {
    const updatedMaterials = materials.filter(m => m.id !== id);
    setMaterials(updatedMaterials);
    StorageService.saveMaterials(updatedMaterials);
  };

  const handleAddModel = (newModel: Omit<ShoeModel, 'id'>) => {
    const modelWithId: ShoeModel = { ...newModel, id: Date.now().toString() };
    const updatedModels = [...models, modelWithId];
    setModels(updatedModels);
    StorageService.saveModels(updatedModels);
  };

  const handleDeleteModel = (id: string) => {
    const updatedModels = models.filter(m => m.id !== id);
    setModels(updatedModels);
    StorageService.saveModels(updatedModels);
  };

  const handleSaveLogo = (newLogo: BrandLogo) => {
    const updatedLogos = [...logos, newLogo];
    setLogos(updatedLogos);
    StorageService.saveLogos(updatedLogos);
  };

  const handleDeleteLogo = (id: string) => {
    const updatedLogos = logos.filter(l => l.id !== id);
    setLogos(updatedLogos);
    StorageService.saveLogos(updatedLogos);
  };

  if (loading) {
    return <div className="h-screen flex items-center justify-center bg-gray-50 text-primary-600">Carregando...</div>;
  }

  const renderContent = () => {
    switch (activeTab) {
      case Tab.DASHBOARD:
        return (
            <Dashboard 
                sales={sales} 
                expenses={expenses} 
                materials={materials}
                models={models}
                onAddSale={handleAddSale}
                onUpdateStatus={handleUpdateSaleStatus}
                onAddExpense={handleAddExpense}
            />
        );
      case Tab.MODELS:
        return <Models models={models} materials={materials} onAddModel={handleAddModel} onDeleteModel={handleDeleteModel} />;
      case Tab.INVENTORY:
        return <Inventory materials={materials} onAddMaterial={handleAddMaterial} onUpdateMaterial={handleUpdateMaterial} onDeleteMaterial={handleDeleteMaterial} />;
      case Tab.AI_ASSISTANT:
        return <AIAssistant sales={sales} expenses={expenses} materials={materials} />;
      case Tab.LOGO_CREATOR:
        return <LogoCreator onSaveLogo={handleSaveLogo} savedLogos={logos} onDeleteLogo={handleDeleteLogo} />;
      case Tab.DESIGN_STUDIO:
        return <DesignStudio savedLogos={logos} />;
      default:
        return (
            <Dashboard 
                sales={sales} 
                expenses={expenses} 
                materials={materials}
                models={models}
                onAddSale={handleAddSale}
                onUpdateStatus={handleUpdateSaleStatus}
                onAddExpense={handleAddExpense}
            />
        );
    }
  };

  return (
    <HashRouter>
      <Layout activeTab={activeTab} onTabChange={setActiveTab}>
        {renderContent()}
      </Layout>
    </HashRouter>
  );
};

export default App;
