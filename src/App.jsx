import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, BarChart3, Package, Home, Menu, X, Activity, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import Dashboard from '@/components/Dashboard';
import LaudoForm from '@/components/LaudoForm';
import Relatorios from '@/components/Relatorios';
import Estoque from '@/components/Estoque';
import Indicadores from '@/components/Indicadores';
import { Toaster } from '@/components/ui/toaster';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [pendingTab, setPendingTab] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'laudos', label: 'Laudos', icon: FileText },
    { id: 'indicadores', label: 'Indicadores', icon: Activity },
    { id: 'relatorios', label: 'Relatórios', icon: BarChart3 },
    { id: 'estoque', label: 'Estoque', icon: Package, protected: true },
  ];

  const handlePasswordSubmit = () => {
    if (passwordInput === '159753') {
      setActiveTab(pendingTab);
      setShowPasswordModal(false);
      setPasswordInput('');
      setPendingTab(null);
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      }
    } else {
      toast({
        title: "Senha Incorreta",
        description: "Por favor, tente novamente.",
        variant: "destructive",
      });
      setPasswordInput('');
    }
  };

  const handleTabChange = (tabId, isProtected) => {
    if (isProtected) {
      setPendingTab(tabId);
      setShowPasswordModal(true);
    } else {
      setActiveTab(tabId);
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      }
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'laudos':
        return <LaudoForm setActiveTab={setActiveTab} />;
      case 'indicadores':
        return <Indicadores />;
      case 'relatorios':
        return <Relatorios />;
      case 'estoque':
        return <Estoque />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <>
      <Helmet>
        <title>Sistema de Laudos Médicos - 3D Neon</title>
        <meta name="description" content="Sistema completo de laudos médicos com interface 3D neon moderna" />
      </Helmet>
      
      <div className="min-h-screen bg-black relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-cyan-900/20" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,119,198,0.1),transparent_50%)]" />
        
        <Button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-purple-600/20 border border-purple-400/30 backdrop-blur-sm"
          size="icon"
        >
          {sidebarOpen ? <X className="w-6 h-6 text-cyan-400" /> : <Menu className="w-6 h-6 text-cyan-400" />}
        </Button>

        <AnimatePresence>
          {(sidebarOpen || window.innerWidth >= 1024) && (
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 h-full w-64 bg-black/40 backdrop-blur-xl border-r border-purple-400/30 z-40 flex flex-col"
            >
              <div className="p-6">
                <motion.h1 
                  className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-8"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  Sistema Laudos
                </motion.h1>
                
                <nav className="space-y-2">
                  {menuItems.map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <motion.button
                        key={item.id}
                        onClick={() => handleTabChange(item.id, item.protected)}
                        className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-300 ${
                          activeTab === item.id
                            ? 'bg-gradient-to-r from-purple-600/30 to-cyan-600/30 border border-purple-400/50 shadow-lg shadow-purple-500/20'
                            : 'hover:bg-purple-600/20 border border-transparent'
                        }`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                        whileHover={{ scale: 1.05, x: 5 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Icon className={`w-5 h-5 transition-colors ${activeTab === item.id ? 'text-cyan-400' : 'text-gray-400'}`} />
                        <span className={`transition-colors ${activeTab === item.id ? 'text-cyan-400' : 'text-gray-400'}`}>
                          {item.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </nav>
              </div>
              <div className="mt-auto p-4 text-center text-xs text-gray-500">
                <p>Desenvolvido por:</p>
                <p className="font-bold text-gray-400">Jaime Eduardo</p>
                <p className="text-gray-400">(51) 98550-2897</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className={`transition-all duration-300 ${sidebarOpen && window.innerWidth < 1024 ? 'ml-0' : 'lg:ml-64'}`}>
          <main className="p-4 lg:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        <AnimatePresence>
          {showPasswordModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.9, y: -20, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.9, y: 20, opacity: 0 }}
                className="relative bg-black/60 backdrop-blur-xl border border-purple-400/30 rounded-xl p-8 w-full max-w-sm text-center card-3d"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 rounded-xl blur opacity-50 animate-tilt" />
                <div className="relative">
                  <ShieldCheck className="w-16 h-16 mx-auto text-cyan-400 mb-4" />
                  <h3 className="text-2xl font-bold text-white mb-2">Acesso Restrito</h3>
                  <p className="text-gray-400 mb-6">Por favor, insira a senha para acessar o estoque.</p>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handlePasswordSubmit()}
                      className="w-full p-3 pl-4 pr-10 bg-black/40 border border-purple-400/30 rounded-lg text-white text-center tracking-widest focus:border-cyan-400 focus:outline-none"
                      placeholder="******"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-400"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <div className="flex gap-4 mt-6">
                    <Button
                      onClick={() => { setShowPasswordModal(false); setPasswordInput(''); }}
                      variant="outline"
                      className="flex-1 border-purple-400/50 text-purple-400 hover:bg-purple-600/20"
                    >
                      Cancelar
                    </Button>
                    <Button
                      onClick={handlePasswordSubmit}
                      className="flex-1 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
                    >
                      Entrar
                    </Button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <Toaster />
      </div>
    </>
  );
}

export default App;