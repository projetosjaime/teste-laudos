import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Edit, Trash2, HeartPulse } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

const initialFormState = {
  gmus: '',
  pressao: '',
  hgt: '',
  peso: '',
  estatura: '',
  profissional: '',
};

const Indicadores = () => {
  const [indicadores, setIndicadores] = useState([]);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);

  const loadIndicadores = async () => {
    const { data, error } = await supabase.from('indicadores').select('*').order('created_at', { ascending: false });
    if (error) {
      toast({ title: "Erro ao carregar indicadores", description: error.message, variant: "destructive" });
    } else {
      setIndicadores(data);
    }
  };

  useEffect(() => {
    loadIndicadores();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value.toUpperCase() }));
  };

  const handleSubmit = async () => {
    if (!formData.gmus || !formData.pressao || !formData.profissional) {
      toast({
        title: "Erro de Validação",
        description: "Preencha os campos G'mus, Pressão e Profissional.",
        variant: "destructive"
      });
      return;
    }

    if (editingId) {
      const { error } = await supabase.from('indicadores').update(formData).eq('id', editingId);
      if (error) {
        toast({ title: "Erro ao atualizar", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Sucesso!", description: "Indicador atualizado." });
        loadIndicadores();
      }
    } else {
      const { error } = await supabase.from('indicadores').insert([formData]);
      if (error) {
        toast({ title: "Erro ao salvar", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Sucesso!", description: "Indicador salvo." });
        loadIndicadores();
      }
    }

    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (item) => {
    setFormData({
      gmus: item.gmus,
      pressao: item.pressao,
      hgt: item.hgt || '',
      peso: item.peso || '',
      estatura: item.estatura || '',
      profissional: item.profissional,
    });
    setEditingId(item.id);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from('indicadores').delete().eq('id', id);
    if (error) {
      toast({ title: "Erro ao excluir", description: error.message, variant: "destructive" });
    } else {
      setIndicadores(indicadores.filter(item => item.id !== id));
      toast({ title: "Excluído!", description: "Indicador removido.", variant: "destructive" });
    }
  };

  const formatDateTime = (isoString) => {
    if (!isoString) return '-';
    return new Date(isoString).toLocaleString('pt-BR');
  };

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
          Indicadores de Saúde
        </h1>
        <p className="text-gray-400">Registre e acompanhe os sinais vitais dos pacientes</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative group card-3d">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 rounded-xl blur opacity-50 group-hover:opacity-75 transition duration-1000 animate-tilt" />
        <div className="relative bg-black/60 backdrop-blur-xl border border-purple-400/30 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-cyan-400 mb-4 flex items-center">
            <HeartPulse className="w-6 h-6 mr-3" />
            {editingId ? 'Editando Indicador' : 'Novo Registro de Indicador'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input type="text" name="gmus" value={formData.gmus} onChange={handleInputChange} placeholder="G'mus (Prontuário) *" className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" />
            <input type="text" name="pressao" value={formData.pressao} onChange={handleInputChange} placeholder="Pressão *" className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" />
            <input type="text" name="hgt" value={formData.hgt} onChange={handleInputChange} placeholder="HGT" className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" />
            <input type="text" name="peso" value={formData.peso} onChange={handleInputChange} placeholder="Peso (Kg)" className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" />
            <input type="text" name="estatura" value={formData.estatura} onChange={handleInputChange} placeholder="Estatura (Cm)" className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" />
            <input type="text" name="profissional" value={formData.profissional} onChange={handleInputChange} placeholder="Profissional *" className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" />
          </div>
          <div className="flex justify-end mt-6">
            <Button onClick={handleSubmit} className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700">
              <Save className="w-5 h-5 mr-2" />
              {editingId ? 'Atualizar' : 'Salvar'}
            </Button>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="relative group card-3d">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl blur opacity-50 group-hover:opacity-75 transition duration-1000 animate-tilt" />
        <div className="relative bg-black/60 backdrop-blur-xl border border-purple-400/30 rounded-xl overflow-hidden">
          <h3 className="text-xl font-semibold text-white p-6">Relatório de Indicadores</h3>
          {indicadores.length === 0 ? (
            <div className="p-8 text-center"><p className="text-gray-400 text-lg">Nenhum indicador registrado.</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-purple-600/20">
                  <tr>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Data/Hora</th>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">G'mus</th>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Pressão</th>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">HGT</th>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Peso/Estatura</th>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Profissional</th>
                    <th className="px-6 py-4 text-center text-cyan-400 font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {indicadores.map((item, index) => (
                    <motion.tr key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.05 }} className="border-b border-purple-400/20 hover:bg-purple-600/10">
                      <td className="px-6 py-4 text-gray-300">{formatDateTime(item.created_at)}</td>
                      <td className="px-6 py-4 text-white">{item.gmus}</td>
                      <td className="px-6 py-4 text-white">{item.pressao}</td>
                      <td className="px-6 py-4 text-white">{item.hgt || '-'}</td>
                      <td className="px-6 py-4 text-white">{item.peso || item.estatura ? `${item.peso || '-'} Kg / ${item.estatura || '-'} Cm` : '-'}</td>
                      <td className="px-6 py-4 text-white">{item.profissional}</td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center space-x-2">
                          <Button size="sm" variant="ghost" onClick={() => handleEdit(item)} className="text-cyan-400 hover:bg-cyan-600/20"><Edit className="w-4 h-4" /></Button>
                          <Button size="sm" variant="ghost" onClick={() => handleDelete(item.id)} className="text-red-400 hover:bg-red-600/20"><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Indicadores;