 import React, { useState, useEffect } from 'react';
import { Shield, CloudRain, AlertTriangle, PenTool, Home, User, Waves, Trees, Mountain, Ban, LogOut } from 'lucide-react';
import Login from './Login';
import Inicio from './Inicio';
import Ocorrencias from './Ocorrencias';
import Relatar from './Relatar';
import Perfil from './Perfil';
import { buscarRelatosNuvem, salvarRelatoNuvem, atualizarStatusRelatoNuvem, excluirRelatoNuvem } from './supabase';

export default function App() {
  const [usuario, setUsuario] = useState(() => {
    const salvo = localStorage.getItem('alertajf_usuario');
    return salvo ? JSON.parse(salvo) : null;
  });

  const [aba, setAba] = useState('inicio');
  const [regiaoSelecionada, setRegiaoSelecionada] = useState('Juiz de Fora • Toda a Cidade');
  const [relatos, setRelatos] = useState([]);
  const [relatoAtivo, setRelatoAtivo] = useState(null);

  useEffect(() => {
    let ultimoHash = '';
    const carregar = async () => {
      const nuvem = await buscarRelatosNuvem();
      if (Array.isArray(nuvem)) {
        const hashAtual = JSON.stringify(nuvem.map((r) => `${r.id}:${r.status}`));
        if (hashAtual !== ultimoHash) {
          ultimoHash = hashAtual;
          setRelatos(nuvem);
          setRelatoAtivo((atual) => atual || nuvem[0] || null);
        }
      }
    };
    carregar();
    const intervalo = setInterval(carregar, 30000);
    return () => clearInterval(intervalo);
  }, []);

  if (!usuario) return <Login aoEntrar={(dados) => setUsuario(dados)} />;

  const mesmoRelato = (r, alvo) => {
    if (!r || !alvo) return false;
    if (typeof alvo === 'object') {
      if (r.id != null && alvo.id != null) return r.id === alvo.id;
      return r.titulo === alvo.titulo && r.hora === alvo.hora && r.endereco === alvo.endereco;
    }
    return r.id != null && r.id === alvo;
  };

  const adicionarRelato = async (novo) => {
    const idLocal = `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const relatoComAutor = {
      ...novo,
      id: novo.id || idLocal,
      autorContato: usuario?.contato || '',
      autorNome: usuario?.nome || 'Morador',
    };
    try {
      const salvo = await salvarRelatoNuvem(relatoComAutor);
      const itemFinal = { ...relatoComAutor, ...(salvo || {}), id: salvo?.id || relatoComAutor.id };
      setRelatos((prev) => [itemFinal, ...prev]);
      setRelatoAtivo(itemFinal);
    } catch {
      setRelatos((prev) => [relatoComAutor, ...prev]);
      setRelatoAtivo(relatoComAutor);
    }
    setAba('ocorrencias');
  };

  const alterarStatusRelato = async (alvo, novoStatus) => {
    const idReal = typeof alvo === 'object' ? alvo?.id : alvo;
    if (idReal && !String(idReal).startsWith('local-')) {
      try {
        await atualizarStatusRelatoNuvem(idReal, novoStatus);
      } catch {}
    }
    const atualizados = relatos.map((r) => (mesmoRelato(r, alvo) ? { ...r, status: novoStatus } : r));
    setRelatos(atualizados);
    if (mesmoRelato(relatoAtivo, alvo)) {
      setRelatoAtivo({ ...relatoAtivo, status: novoStatus });
    }
  };

  const excluirRelato = async (alvo) => {
    if (!window.confirm('Tem certeza que deseja excluir esta ocorrência?')) return;
    const idReal = typeof alvo === 'object' ? alvo?.id : alvo;
    if (idReal && !String(idReal).startsWith('local-')) {
      try {
        await excluirRelatoNuvem(idReal);
      } catch {}
    }
    const restantes = relatos.filter((r) => !mesmoRelato(r, alvo));
    setRelatos(restantes);
    if (mesmoRelato(relatoAtivo, alvo)) {
      setRelatoAtivo(restantes[0] || null);
    }
  };

  const sairDaConta = () => {
    localStorage.removeItem('alertajf_usuario');
    setUsuario(null);
  };

  const renderIcone = (tipo, size = 20) => {
    if (tipo === 'Alagamento') return <Waves size={size} className="text-[#155EEF]" />;
    if (tipo === 'Queda de árvore') return <Trees size={size} className="text-[#159B67]" />;
    if (tipo === 'Deslizamento') return <Mountain size={size} className="text-[#F28C28]" />;
    if (tipo === 'Via interditada') return <Ban size={size} className="text-[#E5484D]" />;
    return <CloudRain size={size} className="text-[#155EEF]" />;
  };

  const menus = [
    { id: 'inicio', nome: 'Início', icone: <Home size={20} /> },
    { id: 'ocorrencias', nome: 'Ocorrências', icone: <AlertTriangle size={20} /> },
    { id: 'relatar', nome: 'Reportar', icone: <PenTool size={20} /> },
    { id: 'perfil', nome: 'Perfil', icone: <User size={20} /> },
  ];

  const isAbaOcorrencias = aba === 'ocorrencias' || aba === 'mapa';

  return (
    <div className="min-h-[100dvh] md:h-screen w-full bg-[#F4F7FB] flex flex-col md:flex-row font-sans md:overflow-hidden">
      <aside className="hidden md:flex md:w-64 bg-white border-r border-slate-200 flex-col justify-between p-5 shrink-0">
        <div>
          <div className="flex items-center gap-2.5 mb-8">
            <div className="bg-[#0B1F4D] p-2.5 rounded-[14px] text-white shadow-xs">
              <Shield size={22} className="text-[#16C7E8]" />
            </div>
            <div>
              <span className="text-xl font-extrabold text-[#0B1F4D] block leading-none tracking-tight">AlertaJF</span>
              <span className="text-xs font-medium text-[#66758A]">Juiz de Fora • MG</span>
            </div>
          </div>
          <nav className="space-y-1.5">
            {menus.map((m) => {
              const ativo = aba === m.id || (m.id === 'ocorrencias' && isAbaOcorrencias);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setAba(m.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-[14px] text-sm font-bold transition cursor-pointer ${
                    ativo ? 'bg-[#EAF3FF] text-[#155EEF]' : 'text-[#66758A] hover:bg-slate-100'
                  }`}
                >
                  {m.icone}
                  <span>{m.nome}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          <div className="bg-[#E5484D]/10 border border-[#E5484D]/25 rounded-[14px] p-3.5 text-xs space-y-1">
            <p className="font-extrabold text-[#E5484D]">Emergência 24h</p>
            <p className="text-[#17243B]">Defesa Civil: <strong>199</strong> | Bombeiros: <strong>193</strong></p>
          </div>
          <button
            type="button"
            onClick={sairDaConta}
            className="w-full py-2.5 px-3 rounded-[14px] border border-slate-200 text-xs font-bold text-[#66758A] hover:bg-slate-100 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut size={14} /> Sair ({usuario.nome})
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {aba === 'inicio' && (
          <div className="flex-1 overflow-y-auto">
            <Inicio
              usuario={usuario}
              regiaoSelecionada={regiaoSelecionada}
              setRegiaoSelecionada={setRegiaoSelecionada}
              relatos={relatos}
              setAba={setAba}
              setRelatoAtivo={setRelatoAtivo}
              renderIcone={renderIcone}
              alterarStatusRelato={alterarStatusRelato}
              excluirRelato={excluirRelato}
            />
          </div>
        )}
        {isAbaOcorrencias && (
          <div className="flex-1 overflow-y-auto">
            <Ocorrencias
              usuario={usuario}
              relatos={relatos}
              relatoAtivo={relatoAtivo}
              setRelatoAtivo={setRelatoAtivo}
              renderIcone={renderIcone}
              alterarStatusRelato={alterarStatusRelato}
              excluirRelato={excluirRelato}
            />
          </div>
        )}
        {aba === 'relatar' && (
          <div className="flex-1 overflow-y-auto">
            <Relatar
              regiaoSelecionada={regiaoSelecionada}
              aoVoltar={() => setAba('inicio')}
              aoEnviar={adicionarRelato}
            />
          </div>
        )}
        {aba === 'perfil' && (
          <div className="flex-1 overflow-y-auto">
            <Perfil usuario={usuario} sairDaConta={sairDaConta} />
          </div>
        )}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[999] bg-white/95 backdrop-blur-md border-t border-slate-200 flex justify-around items-center pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] px-2 shadow-[0_-4px_16px_rgba(11,31,77,0.08)]">
          {menus.map((m) => {
            const ativo = aba === m.id || (m.id === 'ocorrencias' && isAbaOcorrencias);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setAba(m.id)}
                className={`min-h-[52px] min-w-[68px] px-2.5 py-1 rounded-[14px] flex flex-col items-center justify-center gap-1 text-[11px] transition cursor-pointer ${
                  ativo ? 'bg-[#EAF3FF] text-[#155EEF] font-extrabold' : 'text-[#66758A] font-semibold'
                }`}
              >
                {m.icone}
                <span>{m.nome}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
