import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Package, TrendingUp, Users, Activity, Calendar, HeartPulse, BarChart3, AlertTriangle } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

const Dashboard = ({ setActiveTab }) => {
  const [stats, setStats] = useState({
    totalLaudos: 0,
    laudosHoje: 0,
    estoqueTotal: 0,
    testesRealizados: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const { data: laudos, error: laudosError } = await supabase.from('laudos').select('*');
      if (laudosError) {
        console.error('Error fetching laudos:', laudosError);
        toast({ title: "Erro ao buscar laudos", description: laudosError.message, variant: "destructive" });
      }

      const { data: estoque, error: estoqueError } = await supabase.from('estoque').select('*');
      if (estoqueError) {
        console.error('Error fetching estoque:', estoqueError);
        toast({ title: "Erro ao buscar estoque", description: estoqueError.message, variant: "destructive" });
      }

      const { data: indicadores, error: indicadoresError } = await supabase.from('indicadores').select('*');
      if (indicadoresError) {
        console.error('Error fetching indicadores:', indicadoresError);
        toast({ title: "Erro ao buscar indicadores", description: indicadoresError.message, variant: "destructive" });
      }

      if (laudos && estoque && indicadores) {
        const hoje = new Date().toISOString().split('T')[0];
        const laudosHoje = laudos.filter(laudo => laudo.dataexame === hoje).length;

        const estoqueTotal = estoque.reduce((total, item) => total + (parseInt(item.quantidade) || 0), 0);
        
        const itemsComEstoqueBaixo = estoque.filter(item => item.quantidade <= 5);
        setLowStockItems(itemsComEstoqueBaixo);

        setStats({
          totalLaudos: laudos.length,
          laudosHoje,
          estoqueTotal,
          testesRealizados: laudos.length
        });

        const laudosRecentes = laudos.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 3).map(l => ({
          id: `l-${l.id}`,
          type: 'laudo',
          timestamp: new Date(l.created_at).getTime(),
          text: `Laudo ${l.tipo} para ${l.nome || l.nomeUsuario}`,
          details: `Resultado: ${l.resultado || l.hivinterpretacaofinal || 'N/A'}`
        }));

        const indicadoresRecentes = indicadores.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 2).map(i => ({
          id: `i-${i.id}`,
          type: 'indicador',
          timestamp: new Date(i.created_at).getTime(),
          text: `Indicador para G'mus ${i.gmus}`,
          details: `PA: ${i.pressao}, HGT: ${i.hgt || 'N/A'}`
        }));

        const allActivities = [...laudosRecentes, ...indicadoresRecentes]
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 5);
        
        setRecentActivities(allActivities);
      }
    };

    fetchData();
  }, [toast]);

  const handleQuickAction = (tab) => {
    if (tab === 'estoque') {
      toast({
        title: "🚧 Acesso Restrito!",
        description: "Por favor, acesse o estoque pelo menu lateral.",
      });
    } else {
      setActiveTab(tab);
    }
  };

  const statCards = [
    { title: 'Total de Laudos', value: stats.totalLaudos, icon: FileText, color: 'from-purple-500 to-pink-500' },
    { title: 'Laudos Hoje', value: stats.laudosHoje, icon: Calendar, color: 'from-cyan-500 to-blue-500' },
    { title: 'Estoque Total', value: stats.estoqueTotal, icon: Package, color: 'from-green-500 to-emerald-500' },
    { title: 'Testes Realizados', value: stats.testesRealizados, icon: Activity, color: 'from-orange-500 to-red-500' }
  ];

  const quickActions = [
    { label: 'Novo Laudo', tab: 'laudos', icon: FileText, color: 'from-purple-500 to-pink-500' },
    { label: 'Indicadores', tab: 'indicadores', icon: HeartPulse, color: 'from-yellow-500 to-orange-500' },
    { label: 'Relatórios', tab: 'relatorios', icon: BarChart3, color: 'from-cyan-500 to-blue-500' },
    { label: 'Estoque', tab: 'estoque', icon: Package, color: 'from-green-500 to-emerald-500' },
  ];

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
          Dashboard
        </h1>
        <p className="text-gray-400">Visão geral do sistema de laudos médicos</p>
      </motion.div>

      {lowStockItems.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative group card-3d"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-yellow-500/50 to-red-500/50 rounded-xl blur opacity-75 animate-pulse" />
          <div className="relative bg-black/60 backdrop-blur-xl border border-yellow-400/50 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-yellow-400 mb-3 flex items-center">
              <AlertTriangle className="w-6 h-6 mr-3" />
              Alerta de Estoque Baixo!
            </h3>
            <p className="text-gray-300">Os seguintes itens precisam de reposição:</p>
            <ul className="list-disc list-inside mt-2 text-yellow-300 space-y-1">
              {lowStockItems.map(item => (
                <li key={item.id}>
                  <strong>{item.nome}</strong> - {item.quantidade} unidade(s) restante(s).
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            className="relative group card-3d"
            initial={{ opacity: 0, y: 50, rotateX: -10 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ delay: 0.2 + index * 0.1, type: 'spring', stiffness: 100 }}
          >
            <div className={`absolute -inset-0.5 bg-gradient-to-r ${stat.color} rounded-xl blur opacity-20 group-hover:opacity-50 transition duration-1000 animate-tilt`} />
            <div className="relative bg-black/60 backdrop-blur-xl border border-purple-400/30 rounded-xl p-6 h-full flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg bg-gradient-to-r ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <h3 className="text-gray-400 text-sm mb-1">{stat.title}</h3>
                <p className="text-3xl font-bold text-white">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}
          className="relative group card-3d lg:col-span-3"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 rounded-xl blur opacity-50 group-hover:opacity-75 transition duration-1000 animate-tilt" />
          <div className="relative bg-black/60 backdrop-blur-xl border border-purple-400/30 rounded-xl p-6 h-full">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-cyan-400" />
              Atividade Recente
            </h3>
            <div className="space-y-3">
              {recentActivities.length > 0 ? recentActivities.map((item, index) => (
                <motion.div 
                  key={item.id} 
                  className="flex items-center space-x-3 p-3 bg-purple-600/10 rounded-lg"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                >
                  <div className={`w-2 h-2 ${item.type === 'laudo' ? 'bg-cyan-400' : 'bg-yellow-400'} rounded-full animate-pulse`} />
                  <div>
                    <p className="text-gray-300 text-sm">{item.text}</p>
                    <p className="text-gray-500 text-xs">{item.details}</p>
                  </div>
                </motion.div>
              )) : <p className="text-gray-500 text-center py-8">Nenhuma atividade recente.</p>}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}
          className="relative group card-3d lg:col-span-2"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl blur opacity-50 group-hover:opacity-75 transition duration-1000 animate-tilt" />
          <div className="relative bg-black/60 backdrop-blur-xl border border-purple-400/30 rounded-xl p-6 h-full">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
              <Users className="w-5 h-5 mr-2 text-purple-400" />
              Ações Rápidas
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <motion.button
                    key={action.label}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleQuickAction(action.tab)}
                    className={`p-4 flex flex-col items-center justify-center rounded-lg bg-gradient-to-br ${action.color} text-white text-sm font-medium hover:shadow-lg transition-all duration-300`}
                  >
                    <Icon className="w-6 h-6 mb-1" />
                    {action.label}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
        className="relative group card-3d"
      >
        <div className="absolute -inset-0.5 bg-gradient-to-r from-green-500/20 to-cyan-500/20 rounded-xl blur opacity-50 group-hover:opacity-75 transition duration-1000 animate-tilt" />
        <div className="relative bg-black/60 backdrop-blur-xl border border-purple-400/30 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-4">Status do Sistema</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Servidor', status: 'Online', color: 'text-green-400' },
              { label: 'Banco de Dados', status: 'Conectado', color: 'text-green-400' },
              { label: 'Backup', status: 'Atualizado', color: 'text-green-400' }
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between p-3 bg-purple-600/10 rounded-lg">
                <span className="text-gray-300">{item.label}</span>
                <span className={`${item.color} font-medium flex items-center`}>
                  <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
        className="relative group card-3d"
      >
        <div className="absolute -inset-0.5 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-xl blur opacity-50 group-hover:opacity-75 transition duration-1000 animate-tilt" />
        <div className="relative bg-black/60 backdrop-blur-xl border border-yellow-400/30 rounded-xl p-0 overflow-hidden">
          <img src="https://www.novohamburgo.rs.gov.br/sites/pmnh/files/foto_capa/2025-06/BANNER_SITE_CAMP_AGASALHO_PMNH_0.jpg" alt="Banner Campanha do Agasalho" className="w-full h-auto object-cover" />
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;