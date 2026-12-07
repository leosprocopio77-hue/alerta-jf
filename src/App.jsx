import React, { useState, useEffect } from 'react';
import { Shield, CloudRain, Map as MapIcon, PenTool, Home, User, Waves, Trees, Mountain, Ban, LogOut } from 'lucide-react';
import L from 'leaflet';
import Login from './Login';
import Inicio from './Inicio';
import Mapa from './Mapa';
import Relatar from './Relatar';
import Perfil from './Perfil';
import { buscarRelatosNuvem, salvarRelatoNuvem, atualizarStatusRelatoNuvem } from './supabase';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cloudflare.com',
  iconUrl: 'https://cloudflare.com',
  shadowUrl: 'https://cloudflare.com',
});

const RELATOS_INICIAIS = [
  { id: 1, tipo: 'Alagamento', titulo: 'Relato de alagamento', local: 'Centro', endereco: 'Rua Halfeld, próximo ao Calçadão', hora: '07:28', status: 'Ativo • Aguardando verificação', coords: [-21.7618, -43.3496] },
  { id: 2, tipo: 'Via interditada', titulo: 'Via parcialmente interditada', local: 'São Pedro', endereco: 'Av. Presidente Costa e Silva', hora: '07:45', status: 'Em atendimento', coords: [-21.7765, -43.3725] },
  { id: 3, tipo: 'Chuva', titulo: 'Chuva moderada em algumas regiões', local: 'Benfica', endereco: 'Av. Juscelino Kubitschek', hora: '08:20', status: 'Encerrado às 10:15', coords: [-21.7254, -43.3752] },
];

export default function App() {
  const [usuario, setUsuario] = useState(() => {
    const salvo = localStorage.getItem('alertajf_usuario');
    return salvo ? JSON.parse(salvo) : null;
  });

  const [aba, setAba] = useState('inicio');
  const [regiaoSelecionada, setRegiaoSelecionada] = useState('Juiz de Fora • Centro');
  const [clima, setClima] = useState({
    titulo: 'Condições climáticas • JF',
    temp: '24°C',
    desc: 'Conectando previsão em tempo real...',
    probChuva: '40%',
    volume: '0.0 mm',
    proximasHoras: [],
  });
  const [relatos, setRelatos] = useState(RELATOS_INICIAIS);
  const [relatoAtivo, setRelatoAtivo] = useState(RELATOS_INICIAIS[0]);

  useEffect(() => {
    // Busca previsão real hora a hora da Open-Meteo para Juiz de Fora
    fetch('https://open-meteo.com')
      .then((res) => res.json())
      .then((data) => {
        if (data?.current && data?.hourly) {
          const horaAtual = new Date().getHours();
          const proximas = [];
          for (let i = 0; i < 6; i++) {
            const idx = (horaAtual + i) % 24;
            proximas.push({
              hora: `${String(idx).padStart(2, '0')}:00`,
              temp: Math.round(data.hourly.temperature_2m[idx]),
              prob: data.hourly.precipitation_probability[idx] ?? 0,
            });
          }
          const probAgora = proximas[0]?.prob ?? 0;
          setClima({
            titulo: probAgora >= 50 ? 'Alerta de chuva em JF' : 'Tempo monitorado em JF',
            temp: `${Math.round(data.current.temperature_2m)}°C`,
            desc: `Chance de chuva agora: ${probAgora}% • Volume: ${data.current.precipitation} mm`,
            probChuva: `${probAgora}%`,
            volume: `${data.current.precipitation} mm`,
            proximasHoras: proximas,
          });
        }
      })
      .catch(() => {
        setClima((prev) => ({
          ...prev,
          desc: 'Previsão em tempo real disponível no celular (rede local restrita)',
        }));
      });

    const carregar = async () => {
      const nuvem = await buscarRelatosNuvem();
      if (nuvem && nuvem.length > 0) {
        setRelatos([...nuvem, ...RELATOS_INICIAIS]);
        setRelatoAtivo(nuvem[0]);
      }
    };
    carregar();
    const intervalo = setInterval(carregar, 15000);
    return () => clearInterval(intervalo);
  }, []);

  if (!usuario) return <Login aoEntrar={(dados) => setUsuario(dados)} />;

  const adicionarRelato = async (novo) => {
    try {
      const salvo = await salvarRelatoNuvem(novo);
      setRelatos([salvo, ...relatos]);
      setRelatoAtivo(salvo);
    } catch {
      setRelatos([novo, ...relatos]);
      setRelatoAtivo(novo);
    }
    setAba('mapa');
  };

  const alterarStatusRelato = async (id, novoStatus) => {
    await atualizarStatusRelatoNuvem(id, novoStatus);
    const atualizados = relatos.map((r) => (r.id === id ? { ...r, status: novoStatus } : r));
    setRelatos(atualizados);
    if (relatoAtivo?.id === id) {
      setRelatoAtivo({ ...relatoAtivo, status: novoStatus });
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
        {aba === 'inicio' && <Inicio regiaoSelecionada={regiaoSelecionada} setRegiaoSelecionada={setRegiaoSelecionada} clima={clima} relatos={relatos} setAba={setAba} setRelatoAtivo={setRelatoAtivo} renderIcone={renderIcone} />}
        {aba === 'mapa' && <Mapa relatos={relatos} relatoAtivo={relatoAtivo} setRelatoAtivo={setRelatoAtivo} setAba={setAba} renderIcone={renderIcone} alterarStatusRelato={alterarStatusRelato} />}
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
