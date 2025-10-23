import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit, Trash2, Package, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

const Estoque = () => {
  const [estoque, setEstoque] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [newItem, setNewItem] = useState({
    nome: '',
    tipo: 'hcg',
    quantidade: 0,
    lote: '',
    validade: '',
    fornecedor: ''
  });

  const tipoLabels = useMemo(() => ({
    hcg: 'HCG',
    dengue: 'Dengue NS1',
    covid: 'COVID-19',
    hiv_triagem: 'HIV (Triagem)',
    hiv_confirmatorio: 'HIV (Confirmatório)',
    sifilis: 'Sífilis',
    hepatite_b: 'Hepatite B',
    hepatite_c: 'Hepatite C',
  }), []);

  const getTipoLabel = (tipo) => tipoLabels[tipo] || tipo.toUpperCase().replace(/_/g, ' ');

  const loadEstoque = async () => {
    const { data, error } = await supabase.from('estoque').select('*').order('created_at', { ascending: false });
    if (error) {
      toast({ title: "Erro ao carregar estoque", description: error.message, variant: "destructive" });
    } else {
      setEstoque(data);
    }
  };

  useEffect(() => {
    loadEstoque();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewItem(prev => ({ ...prev, [name]: value.toUpperCase() }));
  };

  const handleAddItem = async () => {
    if (!newItem.nome || !newItem.quantidade) {
      toast({ title: "Erro", description: "Preencha os campos obrigatórios", variant: "destructive" });
      return;
    }
    const { data, error } = await supabase.from('estoque').insert([{ ...newItem, quantidade: parseInt(newItem.quantidade) }]).select();
    if (error) {
      toast({ title: "Erro ao adicionar item", description: error.message, variant: "destructive" });
    } else {
      setEstoque(prev => [data[0], ...prev]);
      setNewItem({ nome: '', tipo: 'hcg', quantidade: 0, lote: '', validade: '', fornecedor: '' });
      setShowAddModal(false);
      toast({ title: "Sucesso!", description: "Item adicionado ao estoque!" });
    }
  };

  const handleEditItem = (item) => {
    setEditingItem({ ...item });
  };

  const handleSaveEdit = async () => {
    const { id, created_at, ...updateData } = editingItem;
    const { data, error } = await supabase.from('estoque').update(updateData).eq('id', id).select();
    if (error) {
      toast({ title: "Erro ao atualizar item", description: error.message, variant: "destructive" });
    } else {
      setEstoque(estoque.map(item => item.id === id ? data[0] : item));
      setEditingItem(null);
      toast({ title: "Sucesso!", description: "Item atualizado com sucesso!" });
    }
  };

  const handleDeleteItem = async (id) => {
    const { error } = await supabase.from('estoque').delete().eq('id', id);
    if (error) {
      toast({ title: "Erro ao remover item", description: error.message, variant: "destructive" });
    } else {
      setEstoque(estoque.filter(item => item.id !== id));
      toast({ title: "Sucesso!", description: "Item removido do estoque!" });
    }
  };

  const getStatusColor = (quantidade) => {
    if (quantidade === 0) return 'text-red-400';
    if (quantidade <= 10) return 'text-yellow-400';
    return 'text-green-400';
  };

  const isExpiringSoon = (validade) => {
    if (!validade) return false;
    const today = new Date();
    const expDate = new Date(validade);
    const diffTime = expDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30;
  };

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">Estoque</h1>
        <p className="text-gray-400">Gerencie o estoque de testes e materiais</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total de Itens', value: estoque.length, color: 'from-purple-500 to-pink-500' },
          { label: 'Estoque Baixo', value: estoque.filter(item => item.quantidade <= 10).length, color: 'from-yellow-500 to-orange-500' },
          { label: 'Sem Estoque', value: estoque.filter(item => item.quantidade === 0).length, color: 'from-red-500 to-pink-500' },
          { label: 'Vencendo', value: estoque.filter(item => isExpiringSoon(item.validade)).length, color: 'from-cyan-500 to-blue-500' }
        ].map((stat, index) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="relative group">
            <div className={`absolute inset-0 bg-gradient-to-r ${stat.color.replace('500', '500/20')} rounded-xl blur-xl`} />
            <div className="relative bg-black/40 backdrop-blur-xl border border-purple-400/30 rounded-xl p-6">
              <h3 className="text-gray-400 text-sm mb-1">{stat.label}</h3>
              <p className="text-3xl font-bold text-white">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
        <Button onClick={() => setShowAddModal(true)} className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700">
          <Plus className="w-5 h-5 mr-2" />
          Adicionar Item
        </Button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl blur-xl" />
        <div className="relative bg-black/40 backdrop-blur-xl border border-purple-400/30 rounded-xl overflow-hidden">
          {estoque.length === 0 ? (
            <div className="p-8 text-center">
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">Nenhum item no estoque</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-purple-600/20">
                  <tr>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Item</th>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Tipo</th>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Quantidade</th>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Lote</th>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Validade</th>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Fornecedor</th>
                    <th className="px-6 py-4 text-center text-cyan-400 font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {estoque.map((item, index) => (
                    <motion.tr key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="border-b border-purple-400/20 hover:bg-purple-600/10 transition-all duration-300">
                      <td className="px-6 py-4 text-white">{item.nome}</td>
                      <td className="px-6 py-4"><span className="px-3 py-1 bg-gradient-to-r from-purple-600 to-cyan-600 text-white text-xs rounded-full">{getTipoLabel(item.tipo)}</span></td>
                      <td className="px-6 py-4"><span className={`font-medium ${getStatusColor(item.quantidade)}`}>{item.quantidade}{item.quantidade <= 10 && (<AlertTriangle className="w-4 h-4 inline ml-1" />)}</span></td>
                      <td className="px-6 py-4 text-gray-300">{item.lote}</td>
                      <td className="px-6 py-4"><span className={isExpiringSoon(item.validade) ? 'text-yellow-400' : 'text-gray-300'}>{item.validade ? new Date(item.validade).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '-'}{isExpiringSoon(item.validade) && (<AlertTriangle className="w-4 h-4 inline ml-1" />)}</span></td>
                      <td className="px-6 py-4 text-gray-300">{item.fornecedor}</td>
                      <td className="px-6 py-4"><div className="flex justify-center space-x-2"><Button size="sm" variant="ghost" onClick={() => handleEditItem(item)} className="text-cyan-400 hover:bg-cyan-600/20"><Edit className="w-4 h-4" /></Button><Button size="sm" variant="ghost" onClick={() => handleDeleteItem(item.id)} className="text-red-400 hover:bg-red-600/20"><Trash2 className="w-4 h-4" /></Button></div></td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {showAddModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-black/80 backdrop-blur-xl border border-purple-400/30 rounded-xl p-6 w-full max-w-md">
              <h3 className="text-xl font-semibold text-cyan-400 mb-4">Adicionar Item</h3>
              <div className="space-y-4">
                <div><label className="block text-cyan-400 text-sm font-medium mb-2">Nome do Item</label><input type="text" name="nome" value={newItem.nome} onChange={handleInputChange} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white focus:border-cyan-400 focus:outline-none transition-all duration-300" placeholder="NOME DO TESTE" /></div>
                <div><label className="block text-cyan-400 text-sm font-medium mb-2">Tipo</label><select name="tipo" value={newItem.tipo} onChange={handleInputChange} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white focus:border-cyan-400 focus:outline-none transition-all duration-300">{Object.entries(tipoLabels).map(([key, label]) => (<option key={key} value={key}>{label}</option>))}</select></div>
                <div><label className="block text-cyan-400 text-sm font-medium mb-2">Quantidade</label><input type="number" name="quantidade" value={newItem.quantidade} onChange={(e) => setNewItem(prev => ({ ...prev, quantidade: e.target.value }))} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white focus:border-cyan-400 focus:outline-none transition-all duration-300" placeholder="0" /></div>
                <div><label className="block text-cyan-400 text-sm font-medium mb-2">Lote</label><input type="text" name="lote" value={newItem.lote} onChange={handleInputChange} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white focus:border-cyan-400 focus:outline-none transition-all duration-300" placeholder="NÚMERO DO LOTE" /></div>
                <div><label className="block text-cyan-400 text-sm font-medium mb-2">Validade</label><input type="date" name="validade" value={newItem.validade} onChange={(e) => setNewItem(prev => ({ ...prev, validade: e.target.value }))} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white focus:border-cyan-400 focus:outline-none transition-all duration-300" /></div>
                <div><label className="block text-cyan-400 text-sm font-medium mb-2">Fornecedor</label><input type="text" name="fornecedor" value={newItem.fornecedor} onChange={handleInputChange} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white focus:border-cyan-400 focus:outline-none transition-all duration-300" placeholder="NOME DO FORNECEDOR" /></div>
              </div>
              <div className="flex gap-4 mt-6"><Button onClick={handleAddItem} className="flex-1 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700">Adicionar</Button><Button onClick={() => setShowAddModal(false)} variant="outline" className="flex-1 border-purple-400/50 text-purple-400 hover:bg-purple-600/20">Cancelar</Button></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editingItem && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-black/80 backdrop-blur-xl border border-purple-400/30 rounded-xl p-6 w-full max-w-md">
              <h3 className="text-xl font-semibold text-cyan-400 mb-4">Editar Item</h3>
              <div className="space-y-4">
                <div><label className="block text-cyan-400 text-sm font-medium mb-2">Nome do Item</label><input type="text" value={editingItem.nome} onChange={(e) => setEditingItem({...editingItem, nome: e.target.value.toUpperCase()})} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white focus:border-cyan-400 focus:outline-none transition-all duration-300" /></div>
                <div><label className="block text-cyan-400 text-sm font-medium mb-2">Quantidade</label><input type="number" value={editingItem.quantidade} onChange={(e) => setEditingItem({...editingItem, quantidade: parseInt(e.target.value)})} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white focus:border-cyan-400 focus:outline-none transition-all duration-300" /></div>
                <div><label className="block text-cyan-400 text-sm font-medium mb-2">Lote</label><input type="text" value={editingItem.lote} onChange={(e) => setEditingItem({...editingItem, lote: e.target.value.toUpperCase()})} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white focus:border-cyan-400 focus:outline-none transition-all duration-300" /></div>
                <div><label className="block text-cyan-400 text-sm font-medium mb-2">Validade</label><input type="date" value={editingItem.validade} onChange={(e) => setEditingItem({...editingItem, validade: e.target.value})} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white focus:border-cyan-400 focus:outline-none transition-all duration-300" /></div>
                <div><label className="block text-cyan-400 text-sm font-medium mb-2">Fornecedor</label><input type="text" value={editingItem.fornecedor} onChange={(e) => setEditingItem({...editingItem, fornecedor: e.target.value.toUpperCase()})} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white focus:border-cyan-400 focus:outline-none transition-all duration-300" /></div>
              </div>
              <div className="flex gap-4 mt-6"><Button onClick={handleSaveEdit} className="flex-1 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700">Salvar</Button><Button onClick={() => setEditingItem(null)} variant="outline" className="flex-1 border-purple-400/50 text-purple-400 hover:bg-purple-600/20">Cancelar</Button></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Estoque;