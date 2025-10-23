import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search, Edit, Trash2, Download, Filter, ChevronDown, ChevronUp, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import LaudoPreview from '@/components/LaudoPreview';
import LaudoForm from '@/components/LaudoForm';
import { supabase } from '@/lib/customSupabaseClient';

const Relatorios = () => {
  const [laudos, setLaudos] = useState([]);
  const [filteredLaudos, setFilteredLaudos] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('todos');
  const [editingLaudo, setEditingLaudo] = useState(null);
  const [laudoParaPdf, setLaudoParaPdf] = useState(null);
  const [expandedRow, setExpandedRow] = useState(null);
  const previewRef = useRef();

  const loadLaudos = async () => {
    const { data, error } = await supabase.from('laudos').select('*').order('created_at', { ascending: false });
    if (error) {
      toast({ title: "Erro ao carregar laudos", description: error.message, variant: "destructive" });
    } else {
      setLaudos(data);
    }
  };

  useEffect(() => {
    loadLaudos();
  }, []);

  useEffect(() => {
    let filtered = laudos;
    if (filterType !== 'todos') {
      filtered = filtered.filter(laudo => laudo.tipo === filterType);
    }
    if (searchTerm) {
      const lowerSearchTerm = searchTerm.toLowerCase();
      filtered = filtered.filter(laudo =>
        (laudo.nome || '').toLowerCase().includes(lowerSearchTerm) ||
        (laudo.identidade && laudo.identidade.toLowerCase().includes(lowerSearchTerm))
      );
    }
    setFilteredLaudos(filtered);
  }, [laudos, searchTerm, filterType]);

  const handleSaveEditComplete = () => {
    setEditingLaudo(null);
    loadLaudos();
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from('laudos').delete().eq('id', id);
    if (error) {
      toast({ title: "Erro ao excluir laudo", description: error.message, variant: "destructive" });
    } else {
      setLaudos(laudos.filter(laudo => laudo.id !== id));
      toast({
        title: "Sucesso!",
        description: "Laudo excluído com sucesso!",
        variant: "destructive"
      });
    }
  };

  const handleDownload = async (laudo) => {
    setLaudoParaPdf(laudo);
    toast({
      title: "Gerando PDF...",
      description: "Por favor, aguarde um momento.",
    });

    setTimeout(async () => {
      const input = previewRef.current;
      if (input) {
        try {
          const canvas = await html2canvas(input, { scale: 3, useCORS: true, backgroundColor: '#ffffff' });
          const imgData = canvas.toDataURL('image/png');
          const pdf = new jsPDF('p', 'mm', 'a4');
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
          pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
          pdf.save(`laudo_${(laudo.nome || '').replace(/ /g, '_')}_${laudo.id}.pdf`);
          setLaudoParaPdf(null);
          toast({
            title: "PDF Gerado!",
            description: "O download do seu laudo foi iniciado.",
            className: "bg-green-600 text-white"
          });
        } catch (error) {
          console.error("Erro ao gerar PDF:", error);
          toast({
            title: "Erro ao gerar PDF",
            description: "Ocorreu um problema. Tente novamente.",
            variant: "destructive"
          });
          setLaudoParaPdf(null);
        }
      }
    }, 500);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const userTimezoneOffset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() + userTimezoneOffset).toLocaleDateString('pt-BR');
  };

  const getTipoLabel = (tipo) => {
    const tipos = { hcg: 'HCG', testes_rapidos: 'Testes Rápidos', dengue: 'Dengue NS1', covid: 'COVID-19' };
    return tipos[tipo] || tipo.toUpperCase();
  };

  const toggleRow = (id) => {
    setExpandedRow(expandedRow === id ? null : id);
  };

  const renderLaudoDetails = (laudo) => {
    if (laudo.tipo === 'testes_rapidos') {
      return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 text-sm">
          <p><strong>HIV:</strong> {laudo.hivinterpretacaofinal?.replace(/_/g, ' ')}</p>
          <p><strong>Sífilis:</strong> {laudo.sifilisresultado?.replace(/_/g, ' ')}</p>
          <p><strong>Hep. B:</strong> {laudo.hepatitebresultado?.replace(/_/g, ' ')}</p>
          <p><strong>Hep. C:</strong> {laudo.hepatitecresultado?.replace(/_/g, ' ')}</p>
          <p><strong>Liberado por:</strong> {laudo.liberadopor}</p>
        </div>
      );
    }
    return (
      <div className="p-4 text-sm">
        <p><strong>Resultado:</strong> {laudo.resultado}</p>
        <p><strong>Observações:</strong> {laudo.observacoes}</p>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
          Relatórios
        </h1>
        <p className="text-gray-400">Gerencie todos os laudos salvos no sistema</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative group card-3d">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 rounded-xl blur opacity-50 group-hover:opacity-75 transition duration-1000 animate-tilt" />
        <div className="relative bg-black/60 backdrop-blur-xl border border-purple-400/30 rounded-xl p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input type="text" placeholder="Buscar por nome ou identidade..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none transition-all duration-300" />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="text-cyan-400 w-5 h-5" />
              <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-4 py-3 bg-black/40 border border-purple-400/30 rounded-lg text-white focus:border-cyan-400 focus:outline-none transition-all duration-300">
                <option value="todos">Todos os tipos</option>
                <option value="testes_rapidos">Testes Rápidos</option>
                <option value="hcg">HCG</option>
                <option value="dengue">Dengue NS1</option>
                <option value="covid">COVID-19</option>
              </select>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="relative group card-3d">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl blur opacity-50 group-hover:opacity-75 transition duration-1000 animate-tilt" />
        <div className="relative bg-black/60 backdrop-blur-xl border border-purple-400/30 rounded-xl overflow-hidden">
          {filteredLaudos.length === 0 ? (
            <div className="p-8 text-center"><p className="text-gray-400 text-lg">Nenhum laudo encontrado</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-purple-600/20">
                  <tr>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Paciente</th>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Tipo</th>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Data Exame</th>
                    <th className="px-6 py-4 text-left text-cyan-400 font-medium">Identidade</th>
                    <th className="px-6 py-4 text-center text-cyan-400 font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLaudos.map((laudo, index) => (
                    <React.Fragment key={laudo.id}>
                      <motion.tr 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.05 }} 
                        className="border-b border-purple-400/20 hover:bg-purple-600/10 transition-all duration-300 cursor-pointer"
                        onClick={() => toggleRow(laudo.id)}
                      >
                        <td className="px-6 py-4 text-white">{laudo.nome}</td>
                        <td className="px-6 py-4"><span className="px-3 py-1 bg-gradient-to-r from-purple-600 to-cyan-600 text-white text-xs rounded-full">{getTipoLabel(laudo.tipo)}</span></td>
                        <td className="px-6 py-4 text-gray-300">{formatDate(laudo.dataexame)}</td>
                        <td className="px-6 py-4 text-gray-300">{laudo.identidade || '-'}</td>
                        <td className="px-6 py-4">
                          <div className="flex justify-center items-center space-x-2">
                            <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setEditingLaudo(laudo); }} className="text-cyan-400 hover:bg-cyan-600/20"><Edit className="w-4 h-4" /></Button>
                            <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); handleDownload(laudo); }} className="text-green-400 hover:bg-green-600/20"><Download className="w-4 h-4" /></Button>
                            <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); handleDelete(laudo.id); }} className="text-red-400 hover:bg-red-600/20"><Trash2 className="w-4 h-4" /></Button>
                            <Button size="sm" variant="ghost" className="text-gray-400">
                              {expandedRow === laudo.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                      {expandedRow === laudo.id && (
                        <tr className="bg-purple-900/20">
                          <td colSpan="5" className="p-0">
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                              {renderLaudoDetails(laudo)}
                            </motion.div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>

      {editingLaudo && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-black/80 backdrop-blur-xl border border-purple-400/30 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-black/80 backdrop-blur-sm p-6 z-10 flex justify-between items-center">
              <h3 className="text-2xl font-semibold text-cyan-400">Editar Laudo</h3>
              <Button onClick={() => setEditingLaudo(null)} variant="ghost" size="icon" className="text-red-400 hover:bg-red-600/20">
                <X className="w-6 h-6" />
              </Button>
            </div>
            <div className="p-6">
              <LaudoForm laudoToEdit={editingLaudo} onSaveComplete={handleSaveEditComplete} />
            </div>
          </motion.div>
        </motion.div>
      )}
      
      {laudoParaPdf && (
        <div className="fixed -top-[9999px] -left-[9999px]">
          <div ref={previewRef}>
            <LaudoPreview laudo={laudoParaPdf} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Relatorios;