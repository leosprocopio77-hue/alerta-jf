 import React, { useState, useEffect } from 'react';
import { Shield, CloudRain, Map as MapIcon, PenTool, Home, User, Waves, Trees, Mountain, Ban, LogOut } from 'lucide-react';
import L from 'leaflet';
import Login from './Login';
import Inicio from './Inicio';
import Mapa from './Mapa';
import Relatar from './Relatar';
import Perfil from './Perfil';
import { buscarRelatosNuvem, salvarRelatoNuvem, atualizarStatusRelatoNuvem, excluirRelatoNuvem } from './supabase';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cloudflare.com',
  iconUrl: 'https://cloudflare.com',
  shadowUrl: 'https://cloudflare.com',
});

export default function App() {
  const [usuario, setUsuario] = useState(() => {
    const salvo = localStorage.getItem('alertajf_usuario');
    return salvo ? JSON.parse(salvo) : null;
  });

  const [aba, setAba] = useState('inicio');
  const [regiaoSelecionada, setRegiaoSelecionada] = useState('Juiz de Fora • Toda a Cidade');
  const [clima, setClima] = useState({
    titulo: 'Condições climáticas • JF',
    temp: '--°C',
    desc: 'Conectando previsão em tempo real...',
    probChuva: '--%',
    volume: '0.0 mm',
    proximasHoras: [],
  });
  const [relatos, setRelatos] = useState([]);
  const [relatoAtivo, setRelatoAtivo] = useState(null);

    useEffect(() => {
    const urlClima =
      'https://open-meteo.com';

    fetch(urlClima)
      .then((res) => res.json())
      .then((data) => {
        if (data?.current && data?.hourly?.time) {
          const agora = new Date();
          const horaAtualStr = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}T${String(agora.getHours()).padStart(2, '0')}:00`;
          let idxInicio = data.hourly.time.findIndex((t) => t >= horaAtualStr);
          if (idxInicio < 0) idxInicio = agora.getHours();

          const proximas = [];
          for (let i = 0; i < 6; i++) {
            const idx = idxInicio + i;
            if (data.hourly.time[idx]) {
              proximas.push({
                hora: data.hourly.time[idx].slice(11, 16),
                temp: Math.round(data.hourly.temperature_2m[idx]),
                prob: data.hourly.precipitation_probability?.[idx] ?? 0,
              });
            }
          }

          const probAgora = proximas[0]?.prob ?? 0;
          const volAtual = Number(data.current.precipitation ?? 0).toFixed(1);
          setClima({
            titulo: probAgora >= 50 ? 'Alerta de chuva em JF' : 'Previsão de chuva • JF',
            temp: `${Math.round(data.current.temperature_2m)}°C`,
            desc: `Chance de chuva agora: ${probAgora}% • Volume: ${volAtual} mm`,
            probChuva: `${probAgora}%`,
            volume: `${volAtual} mm`,
            proximasHoras: proximas,
          });
        }
      })
      .catch(() => {});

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

    carregar();
    const intervalo = setInterval(carregar, 15000);
    return () => clearInterval(intervalo);
  }, []);

  if (!usuario) return <Login aoEntrar={(dados) => setUsuario(dados)} />;

  const adicionarRelato = async (novo) => {
    const relatoComAutor = {
      ...novo,
      autorContato: usuario?.contato || '',
      autorNome: usuario?.nome || 'Morador',
    };
    try {
      const salvo = await salvarRelatoNuvem(relatoComAutor);
      setRelatos((prev) => [salvo, ...prev]);
      setRelatoAtivo(salvo);
    } catch {
      setRelatos((prev) => [relatoComAutor, ...prev]);
      setRelatoAtivo(relatoComAutor);
    }
    setAba('mapa');
  };

  const alterarStatusRelato = async (id, novoStatus) => {
    try {
      await atualizarStatusRelatoNuvem(id, novoStatus);
    } catch {}
    const atualizados = relatos.map((r) => (r.id === id ? { ...r, status: novoStatus } : r));
    setRelatos(atualizados);
    if (relatoAtivo?.id === id) {
      setRelatoAtivo({ ...relatoAtivo, status: novoStatus });
    }
  };

  const excluirRelato = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir esta ocorrência?')) return;
    try {
      await excluirRelatoNuvem(id);
    } catch {}
    const restantes = relatos.filter((r) => r.id !== id);
    setRelatos(restantes);
    if (relatoAtivo?.id === id) {
      setRelatoAtivo(restantes[0] || null);
    }
  };

  const sairDaConta = () => {
    localStorage.removeItem('alertajf_usuario');
    setUsuario(null);
  };

  const renderIcone = (tipo, size = 20) => {
    if (tipo === 'Alagamento') return <Waves size={size} className="text-blue-600" />;
    if (tipo === 'Queda de árvore') return <Trees size={size} className="text-emerald-700" />;
    if (tipo === 'Deslizamento') return <Mountain size={size} className="text-amber-700" />;
    if (tipo === 'Via interditada') return <Ban size={size} className="text-red-600" />;
    return <CloudRain size={size} className="text-blue-600" />;
  };

  const menus = [
    { id: 'inicio', nome: 'Início', icone: <Home size={20} /> },
    { id: 'mapa', nome: 'Mapa', icone: <MapIcon size={20} /> },
    { id: 'relatar', nome: 'Relatar', icone: <PenTool size={20} /> },
    { id: 'perfil', nome: 'Perfil', icone: <User size={20} /> },
  ];

  return (
    <div className="h-screen w-full bg-slate-50 flex flex-col md:flex-row font-sans overflow-hidden">
      <aside className="hidden md:flex md:w-64 bg-white border-r border-slate-200 flex-col justify-between p-5 shrink-0">
        <div>
          <div className="flex items-center gap-2.5 mb-8">
            <div className="bg-blue-900 p-2 rounded-xl text-white"><Shield size={22} className="fill-sky-400 text-sky-400" /></div>
            <div>
              <span className="text-xl font-extrabold text-blue-950 block leading-none">AlertaJF</span>
              <span className="text-xs text-slate-400">Juiz de Fora • MG</span>
            </div>
          </div>
          <nav className="space-y-1.5">
            {menus.map((m) => (
              <button key={m.id} onClick={() => setAba(m.id)} className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition cursor-pointer ${aba === m.id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}>
                {m.icone}<span>{m.nome}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="space-y-3">
          <div className="bg-red-50 border border-red-100 rounded-xl p-3.5 text-xs space-y-1">
            <p className="font-bold text-red-800">Emergência 24h</p>
            <p className="text-slate-600">Defesa Civil: <strong>199</strong> | Bombeiros: <strong>193</strong></p>
          </div>
          <button onClick={sairDaConta} className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 flex items-center justify-center gap-1.5 cursor-pointer">
            <LogOut size={14} /> Sair ({usuario.nome})
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {aba === 'inicio' && <Inicio usuario={usuario} regiaoSelecionada={regiaoSelecionada} setRegiaoSelecionada={setRegiaoSelecionada} clima={clima} relatos={relatos} setAba={setAba} setRelatoAtivo={setRelatoAtivo} renderIcone={renderIcone} alterarStatusRelato={alterarStatusRelato} excluirRelato={excluirRelato} />}
        {aba === 'mapa' && <Mapa usuario={usuario} relatos={relatos} relatoAtivo={relatoAtivo} setRelatoAtivo={setRelatoAtivo} setAba={setAba} renderIcone={renderIcone} alterarStatusRelato={alterarStatusRelato} excluirRelato={excluirRelato} clima={clima} />}
        {aba === 'relatar' && <div className="flex-1 overflow-y-auto"><div className="max-w-2xl mx-auto"><Relatar regiaoSelecionada={regiaoSelecionada} aoVoltar={() => setAba('inicio')} aoEnviar={adicionarRelato} /></div></div>}
        {aba === 'perfil' && <Perfil usuario={usuario} sairDaConta={sairDaConta} />}

        <nav className="md:hidden bg-white border-t border-slate-200 flex justify-around py-2 absolute bottom-0 left-0 right-0 z-20">
          {menus.map((m) => (
            <button key={m.id} onClick={() => setAba(m.id)} className={`flex flex-col items-center text-[11px] cursor-pointer ${aba === m.id ? 'text-blue-600 font-bold' : 'text-slate-400'}`}>{m.icone}<span>{m.nome}</span></button>
          ))}
        </nav>
      </div>
    </div>
  );
}
