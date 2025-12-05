import React, { useState } from 'react';
import { Sale, Expense, Material } from '../types';
import { GeminiService } from '../services/geminiService';
import { Sparkles, Send, Bot, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AIAssistantProps {
  sales: Sale[];
  expenses: Expense[];
  materials: Material[];
}

interface Message {
  role: 'user' | 'ai';
  content: string;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ sales, expenses, materials }) => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: 'Olá! Sou sua consultora virtual. Posso analisar suas vendas, custos e estoque. Como posso ajudar hoje?' }
  ]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!query.trim()) return;

    const userMsg = query;
    setQuery('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const response = await GeminiService.analyzeBusiness(sales, expenses, materials, userMsg);
      setMessages(prev => [...prev, { role: 'ai', content: response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'ai', content: 'Desculpe, tive um problema técnico.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-primary-600 to-primary-700 text-white flex items-center gap-3">
        <Sparkles size={20} className="text-yellow-300" />
        <h2 className="font-semibold">Consultora de Negócios IA</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-slate-700' : 'bg-primary-100'}`}>
                {msg.role === 'user' ? <User size={14} className="text-white" /> : <Bot size={16} className="text-primary-600" />}
              </div>
              <div className={`p-4 rounded-2xl shadow-sm text-sm ${msg.role === 'user' ? 'bg-slate-800 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'}`}>
                {msg.role === 'ai' ? (
                  <div className="prose prose-sm max-w-none prose-pink">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  msg.content
                )}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-gray-100 flex items-center gap-2 ml-11">
              <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-100"></span>
              <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-200"></span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-gray-100">
        <div className="flex gap-2 relative">
          <input
            type="text"
            className="flex-1 border border-gray-200 rounded-full py-3 px-5 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
            placeholder="Pergunte sobre lucros, estoque ou tendências..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !query.trim()}
            className="bg-primary-600 hover:bg-primary-700 text-white rounded-full w-12 h-12 flex items-center justify-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            <Send size={18} />
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-2">
          A IA utiliza dados reais do seu painel para gerar insights.
        </p>
      </div>
    </div>
  );
};

export default AIAssistant;