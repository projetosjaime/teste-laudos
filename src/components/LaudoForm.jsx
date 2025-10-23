import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Save, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import LaudoPreview from '@/components/LaudoPreview';
import { supabase } from '@/lib/customSupabaseClient';

const initialFormData = {
  nome: '',
  identidade: '',
  local: 'UBS SANTO AFONSO',
  sexo: 'F',
  datanascimento: '',
  dataexame: '',
  
  hivtriagemresultado: 'NAO_REALIZADO',
  hivtriagemlaboratorio: '',
  hivtriagemlote: '',
  hivtriagemvalidade: '',

  hivconfirmatorioresultado: 'NAO_REALIZADO',
  hivconfirmatoriolaboratorio: '',
  hivconfirmatoriolote: '',
  hivconfirmatoriovalidade: '',

  hivinterpretacaofinal: 'NAO_REALIZADO',

  sifilisresultado: 'NAO_REALIZADO',
  sifilislaboratorio: '',
  sifilislote: '',
  sifilisvalidade: '',

  hepatitebresultado: 'NAO_REALIZADO',
  hepatiteblaboratorio: '',
  hepatiteblote: '',
  hepatitebvalidade: '',

  hepatitecresultado: 'NAO_REALIZADO',
  hepatiteclaboratorio: '',
  hepatiteclote: '',
  hepatitecvalidade: '',

  responsaveltecnico: '',
  liberadopor: '',

  resultado: 'NEGATIVO',
  observacoes: '',
  teste: '',
  lote: '',
  validade: '',
  metodo: 'IMUNOCROMATOGRAFIA',
};

const LaudoForm = ({ setActiveTab, laudoToEdit, onSaveComplete }) => {
  const [tipoLaudo, setTipoLaudo] = useState('testes_rapidos');
  const [formData, setFormData] = useState(initialFormData);
  const [laudoParaPdf, setLaudoParaPdf] = useState(null);
  const [estoque, setEstoque] = useState([]);
  const previewRef = useRef();

  const laudoTitles = {
    hcg: 'TESTE RÁPIDO PARA DETECÇÃO DE HCG',
    testes_rapidos: 'TESTES RÁPIDOS (HIV, SÍFILIS, HEP B/C)',
    dengue: 'TESTE DE ANTÍGENO PARA DENGUE - NS1',
    covid: 'TESTE RÁPIDO DE ANTÍGENO COVID-19'
  };

  useEffect(() => {
    const fetchEstoque = async () => {
      const { data, error } = await supabase.from('estoque').select('*');
      if (error) {
        toast({ title: "Erro ao carregar estoque", description: error.message, variant: "destructive" });
      } else {
        setEstoque(data);
      }
    };
    fetchEstoque();
  }, []);

  useEffect(() => {
    if (laudoToEdit) {
      setTipoLaudo(laudoToEdit.tipo);
      setFormData({ ...initialFormData, ...laudoToEdit });
    } else {
      setFormData(initialFormData);
    }
  }, [laudoToEdit]);

  useEffect(() => {
    if (!laudoToEdit) {
      setFormData(initialFormData);
    }
  }, [tipoLaudo, laudoToEdit]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value.toUpperCase() }));
  };
  
  const handleRadioChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEstoqueSelect = (e, testType, fieldPrefix) => {
    const selectedId = e.target.value;
    if (!selectedId) {
        const resetFields = {
            [`${fieldPrefix}laboratorio`]: '',
            [`${fieldPrefix}lote`]: '',
            [`${fieldPrefix}validade`]: '',
        };
        if (fieldPrefix === 'teste') {
            resetFields.teste = '';
            resetFields.lote = '';
            resetFields.validade = '';
        }
        setFormData(prev => ({ ...prev, ...resetFields }));
        return;
    }
    const item = estoque.find(i => i.id === parseInt(selectedId));
    if (item) {
        if (fieldPrefix === 'teste') {
            setFormData(prev => ({
                ...prev,
                teste: item.nome,
                lote: item.lote,
                validade: item.validade,
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [`${fieldPrefix}laboratorio`]: item.fornecedor,
                [`${fieldPrefix}lote`]: item.lote,
                [`${fieldPrefix}validade`]: item.validade,
            }));
        }
    }
  };

  const validateForm = () => {
    if (!formData.nome || !formData.dataexame) {
      toast({ title: "Erro de Validação", description: "Por favor, preencha o nome do paciente e a data do exame.", variant: "destructive" });
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    const laudoData = { ...formData, tipo: tipoLaudo };
    
    Object.keys(laudoData).forEach(key => {
      if (laudoData[key] === '') {
        laudoData[key] = null;
      }
    });
    delete laudoData.created_at;
    
    if (laudoToEdit) {
      delete laudoData.id;
      const { error } = await supabase.from('laudos').update(laudoData).eq('id', laudoToEdit.id);
      if (error) {
        toast({ title: "Erro ao atualizar laudo", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Sucesso!", description: "Laudo atualizado com sucesso!" });
        if (onSaveComplete) onSaveComplete();
      }
    } else {
      delete laudoData.id;
      const { error } = await supabase.from('laudos').insert([laudoData]);
      if (error) {
        toast({ title: "Erro ao salvar laudo", description: error.message, variant: "destructive" });
      } else {
        const itemEstoque = estoque.find(item => item.tipo === tipoLaudo);
        if (itemEstoque && itemEstoque.quantidade > 0) {
          await supabase.from('estoque').update({ quantidade: itemEstoque.quantidade - 1 }).eq('id', itemEstoque.id);
        }
        toast({ title: "Sucesso!", description: "Laudo salvo com sucesso! Redirecionando para relatórios...", className: "bg-green-600 text-white" });
        setTimeout(() => { if (setActiveTab) setActiveTab('relatorios'); }, 2000);
      }
    }
  };

  const generatePDF = async () => {
    if (!validateForm()) return;
    const laudoData = { id: 'preview', tipo: tipoLaudo, ...formData };
    setLaudoParaPdf(laudoData);
    toast({ title: "Gerando PDF...", description: "Por favor, aguarde um momento." });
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
          pdf.save(`laudo_${laudoData.nome.replace(/ /g, '_')}_${Date.now()}.pdf`);
          setLaudoParaPdf(null);
          toast({ title: "PDF Gerado!", description: "O download do seu laudo foi iniciado.", className: "bg-green-600 text-white" });
        } catch (error) {
          console.error("Erro ao gerar PDF:", error);
          toast({ title: "Erro ao gerar PDF", description: "Ocorreu um problema. Tente novamente.", variant: "destructive" });
          setLaudoParaPdf(null);
        }
      }
    }, 500);
  };

  const renderEstoqueSelector = (testType, fieldPrefix) => {
    const filteredEstoque = estoque.filter(item => item.tipo === testType);
    return (
        <select onChange={(e) => handleEstoqueSelect(e, testType, fieldPrefix)} className="w-full p-2 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none">
            <option value="">Selecionar do Estoque</option>
            {filteredEstoque.map(item => <option key={item.id} value={item.id}>{item.nome} (Lote: {item.lote})</option>)}
        </select>
    );
  };

  const renderFormFields = () => {
    if (tipoLaudo === 'testes_rapidos') {
      return (
        <div className="space-y-6">
          <div className="p-4 border border-purple-400/30 rounded-lg">
            <h4 className="text-lg font-semibold text-cyan-300 mb-3">Teste Rápido HIV - Anti-HIV ¹</h4>
            <div className="space-y-4">
              <p className="font-medium text-purple-300">Triagem</p>
              {renderEstoqueSelector('hiv_triagem', 'hivtriagem')}
              <div className="flex items-center space-x-4 mt-2">
                {['NAO_REAGENTE', 'REAGENTE', 'NAO_REALIZADO'].map(res => (<label key={res} className="flex items-center space-x-2 text-gray-300"><input type="radio" name="hivtriagemresultado" value={res} checked={formData.hivtriagemresultado === res} onChange={handleRadioChange} className="form-radio bg-black/40 border-purple-400/50 text-cyan-400 focus:ring-cyan-500" /><span>{res.replace(/_/g, ' ')}</span></label>))}
              </div>
            </div>
            <div className="space-y-4 mt-4">
              <p className="font-medium text-purple-300">Confirmatório</p>
              {renderEstoqueSelector('hiv_confirmatorio', 'hivconfirmatorio')}
              <div className="flex items-center space-x-4 mt-2">
                {['NAO_REAGENTE', 'REAGENTE', 'NAO_REALIZADO'].map(res => (<label key={res} className="flex items-center space-x-2 text-gray-300"><input type="radio" name="hivconfirmatorioresultado" value={res} checked={formData.hivconfirmatorioresultado === res} onChange={handleRadioChange} className="form-radio bg-black/40 border-purple-400/50 text-cyan-400 focus:ring-cyan-500" /><span>{res.replace(/_/g, ' ')}</span></label>))}
              </div>
            </div>
            <div className="space-y-2 mt-4">
              <p className="font-medium text-purple-300">INTERPRETAÇÃO FINAL HIV</p>
              <div className="flex items-center space-x-4">
                {['NAO_REAGENTE', 'REAGENTE', 'NAO_REALIZADO'].map(res => (<label key={res} className="flex items-center space-x-2 text-gray-300"><input type="radio" name="hivinterpretacaofinal" value={res} checked={formData.hivinterpretacaofinal === res} onChange={handleRadioChange} className="form-radio bg-black/40 border-purple-400/50 text-cyan-400 focus:ring-cyan-500" /><span>{res.replace(/_/g, ' ')}</span></label>))}
              </div>
            </div>
          </div>

          <div className="p-4 border border-purple-400/30 rounded-lg">
            <h4 className="text-lg font-semibold text-cyan-300 mb-3">Teste Rápido Sífilis - Exame treponêmico para Sífilis ²</h4>
            {renderEstoqueSelector('sifilis', 'sifilis')}
            <div className="flex items-center space-x-4 mt-2">
              {['NAO_REAGENTE', 'REAGENTE', 'NAO_REALIZADO'].map(res => (<label key={res} className="flex items-center space-x-2 text-gray-300"><input type="radio" name="sifilisresultado" value={res} checked={formData.sifilisresultado === res} onChange={handleRadioChange} className="form-radio bg-black/40 border-purple-400/50 text-cyan-400 focus:ring-cyan-500" /><span>{res.replace(/_/g, ' ')}</span></label>))}
            </div>
          </div>

          <div className="p-4 border border-purple-400/30 rounded-lg">
            <h4 className="text-lg font-semibold text-cyan-300 mb-3">Teste Rápido Hepatite B - HbsAg ³</h4>
            {renderEstoqueSelector('hepatite_b', 'hepatiteb')}
            <div className="flex items-center space-x-4 mt-2">
              {['NAO_REAGENTE', 'REAGENTE', 'NAO_REALIZADO'].map(res => (<label key={res} className="flex items-center space-x-2 text-gray-300"><input type="radio" name="hepatitebresultado" value={res} checked={formData.hepatitebresultado === res} onChange={handleRadioChange} className="form-radio bg-black/40 border-purple-400/50 text-cyan-400 focus:ring-cyan-500" /><span>{res.replace(/_/g, ' ')}</span></label>))}
            </div>
          </div>

          <div className="p-4 border border-purple-400/30 rounded-lg">
            <h4 className="text-lg font-semibold text-cyan-300 mb-3">Teste Rápido Hepatite C - Anti-HCV ⁴</h4>
            {renderEstoqueSelector('hepatite_c', 'hepatitec')}
            <div className="flex items-center space-x-4 mt-2">
              {['NAO_REAGENTE', 'REAGENTE', 'NAO_REALIZADO'].map(res => (<label key={res} className="flex items-center space-x-2 text-gray-300"><input type="radio" name="hepatitecresultado" value={res} checked={formData.hepatitecresultado === res} onChange={handleRadioChange} className="form-radio bg-black/40 border-purple-400/50 text-cyan-400 focus:ring-cyan-500" /><span>{res.replace(/_/g, ' ')}</span></label>))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" name="responsaveltecnico" value={formData.responsaveltecnico || ''} onChange={handleInputChange} placeholder="Responsável técnico" className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" />
            <input type="text" name="liberadopor" value={formData.liberadopor || ''} onChange={handleInputChange} placeholder="Liberado por" className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" />
          </div>
        </div>
      );
    } else {
      return (
        <div className="space-y-6">
          <div>
            <label className="block text-cyan-400 text-sm font-medium mb-2">Selecionar Teste do Estoque</label>
            {renderEstoqueSelector(tipoLaudo, 'teste')}
          </div>
          <div className="mb-4">
            <label className="block text-cyan-400 text-sm font-medium mb-2">RESULTADO DO TESTE *</label>
            <div className="flex items-center space-x-4">
              {['NEGATIVO', 'POSITIVO', 'INCONCLUSIVO'].map(res => (<label key={res} className="flex items-center space-x-2 text-gray-300"><input type="radio" name="resultado" value={res} checked={formData.resultado === res} onChange={handleRadioChange} className="form-radio bg-black/40 border-purple-400/50 text-cyan-400 focus:ring-cyan-500" /><span>{res}</span></label>))}
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-cyan-400 text-sm font-medium mb-2">Observações</label>
            <textarea name="observacoes" value={formData.observacoes || ''} onChange={handleInputChange} rows={2} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" placeholder="OBSERVAÇÕES ADICIONAIS" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" name="responsaveltecnico" value={formData.responsaveltecnico || ''} onChange={handleInputChange} placeholder="Responsável técnico" className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" />
            <input type="text" name="liberadopor" value={formData.liberadopor || ''} onChange={handleInputChange} placeholder="Liberado por" className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" />
          </div>
        </div>
      );
    }
  };

  const renderPatientFields = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-cyan-400 text-sm font-medium mb-2">Nome *</label>
          <input type="text" name="nome" value={formData.nome || ''} onChange={handleInputChange} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" placeholder="NOME DO PACIENTE" />
        </div>
        <div>
          <label className="block text-cyan-400 text-sm font-medium mb-2">Identidade</label>
          <input type="text" name="identidade" value={formData.identidade || ''} onChange={handleInputChange} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" placeholder="RG DO PACIENTE" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-cyan-400 text-sm font-medium mb-2">Local</label>
          <input type="text" name="local" value={formData.local || ''} onChange={handleInputChange} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none" />
        </div>
        <div>
          <label className="block text-cyan-400 text-sm font-medium mb-2">Sexo</label>
          <div className="flex items-center space-x-4 mt-2">
            <label className="flex items-center space-x-2 text-gray-300"><input type="radio" name="sexo" value="F" checked={formData.sexo === 'F'} onChange={handleRadioChange} className="form-radio bg-black/40 border-purple-400/50 text-cyan-400 focus:ring-cyan-500" /><span>Feminino</span></label>
            <label className="flex items-center space-x-2 text-gray-300"><input type="radio" name="sexo" value="M" checked={formData.sexo === 'M'} onChange={handleRadioChange} className="form-radio bg-black/40 border-purple-400/50 text-cyan-400 focus:ring-cyan-500" /><span>Masculino</span></label>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-cyan-400 text-sm font-medium mb-2">Data de Nascimento</label>
          <input type="date" name="datanascimento" value={formData.datanascimento || ''} onChange={handleDateChange} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white" />
        </div>
        <div>
          <label className="block text-cyan-400 text-sm font-medium mb-2">Data do Exame *</label>
          <input type="date" name="dataexame" value={formData.dataexame || ''} onChange={handleDateChange} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white" />
        </div>
      </div>
    </div>
  );

  const formTitle = laudoToEdit ? 'Editar Laudo' : 'Novo Laudo';

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">{formTitle}</h1>
        <p className="text-gray-400">Preencha os dados para gerar um novo laudo médico</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 rounded-xl blur-xl" />
        <div className="relative bg-black/40 backdrop-blur-xl border border-purple-400/30 rounded-xl p-6">
          <div className="mb-6">
            <label className="block text-cyan-400 text-sm font-medium mb-2">Tipo de Laudo</label>
            <select value={tipoLaudo} onChange={(e) => setTipoLaudo(e.target.value)} disabled={!!laudoToEdit} className="w-full p-3 bg-black/40 border border-purple-400/30 rounded-lg text-white focus:border-cyan-400 focus:outline-none disabled:opacity-50">
              <option value="testes_rapidos">Testes Rápidos (Modelo Novo Hamburgo)</option>
              <option value="hcg">Teste Rápido para Detecção de HCG</option>
              <option value="dengue">Teste de Antígeno para Dengue - NS1</option>
              <option value="covid">Teste Rápido de Antígeno COVID-19</option>
            </select>
          </div>

          {renderPatientFields()}
          
          <div className="bg-purple-600/10 border border-purple-400/30 rounded-lg p-6 mt-6">
            <h3 className="text-xl font-semibold text-cyan-400 mb-4">{laudoTitles[tipoLaudo]}</h3>
            {renderFormFields()}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Button onClick={handleSave} className="flex-1 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-medium py-3 px-6 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/25">
              <Save className="w-5 h-5 mr-2" />
              {laudoToEdit ? 'Atualizar Laudo' : 'Salvar Laudo'}
            </Button>
            <Button onClick={generatePDF} variant="outline" className="flex-1 border-purple-400/50 text-purple-400 hover:bg-purple-600/20 font-medium py-3 px-6 rounded-lg transition-all duration-300">
              <Download className="w-5 h-5 mr-2" />
              Gerar PDF
            </Button>
          </div>
        </div>
      </motion.div>
      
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

export default LaudoForm;