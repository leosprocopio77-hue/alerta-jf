 import React, { useState, useEffect, useRef } from 'react';
import { Shield, ShieldAlert, Bell, BellRing, ChevronDown, CloudRain, AlertTriangle, PenTool, Droplets, Clock, X, CheckCircle2, ShieldCheck, Calendar, ChevronRight, Trash2, MapPin } from 'lucide-react';

const INFO_REGIOES = {
  'Juiz de Fora • Centro': {
    palavras: ['centro', 'brasil', 'mergulhão', 'mergulhao', 'rio branco', 'halfeld', 'independência', 'independencia', 'manoel honório', 'manoel honorio', 'santa helena', 'morro da glória', 'morro da gloria'],
    pontosCriticos: 'Av. Brasil, Mergulhão, Av. Independência e margens do Rio Paraibuna.'
  },
  'Juiz de Fora • São Pedro': {
    palavras: ['são pedro', 'sao pedro', 'ufjf', 'cruzeiro', 'martelos', 'borboleta', 'aeroporto', 'santos dumont'],
    pontosCriticos: 'Via São Pedro, Av. Presidente Costa e Silva, acesso à UFJF e Córrego São Pedro.'
  },
  'Juiz de Fora • Benfica': {
    palavras: ['benfica', 'zona norte', 'jk', 'barbosa lage', 'santa cruz', 'nova era', 'francisco bernardino', 'industrial', 'milho branco', 'cerâmica', 'ceramica'],
    pontosCriticos: 'Av. Juscelino Kubitschek, Barbosa Lage, Industrial, Santa Cruz e ribeirões da Zona Norte.'
  },
  'Juiz de Fora • Zona Sul': {
    palavras: ['zona sul', 'cascatinha', 'salvaterra', 'ipiranga', 'sagrado', 'santa luzia', 'teixeiras', 'graminha', 'dom bosco', 'estrelas'],
    pontosCriticos: 'Ladeira Alexandre Leonel, Cascatinha, Santa Luzia, Ipiranga e encostas do Dom Bosco.'
  },
  'Juiz de Fora • Zona Leste': {
    palavras: ['zona leste', 'linhares', 'santa rita', 'bonfim', 'progresso', 'são benedito', 'sao benedito', 'bairu', 'vitorino braga', 'bandeirantes'],
    pontosCriticos: 'Encostas de Santa Rita, Linhares, São Benedito, Vitorino Braga e Av. Garibaldi Campinhos.'
  }
};

export default function Inicio({ regiaoSelecionada, setRegiaoSelecionada, clima, relatos, setAba, setRelatoAtivo, renderIcone, excluirRelato }) {
  const [abrirClima, setAbrirClima] = useState(false);
  const [abrirNotif, setAbrirNotif] = useState(false);
  const [dataFiltro, setDataFiltro] = useState('');
  const [apenasMinhaRegiao, setApenasMinhaRegiao] = useState(false);

  const [notifAtiva, setNotifAtiva] = useState(() => localStorage.getItem('alertajf_notif_ativa') === 'true');
  const [escopoNotif, setEscopoNotif] = useState(() => localStorage.getItem('alertajf_notif_escopo') || 'cidade');
  const [historicoAlertas, setHistoricoAlertas] = useState([]);
  const [naoLidas, setNaoLidas] = useState(0);

  const idsNotificadosRef = useRef(new Set(relatos.map((r) => r.id)));
  const riscoCriticoNotificadoRef = useRef(false);

  const infoRegiaoAtual = INFO_REGIOES[regiaoSelecionada] || INFO_REGIOES['Juiz de Fora • Centro'];

  const pertenceARegiao = (item) => {
    const texto = `${item.local || ''} ${item.titulo || ''} ${item.descricao || ''}`.toLowerCase();
    return infoRegiaoAtual.palavras.some((p) => texto.includes(p));
  };

  const dispararNotificacao = (titulo, corpo) => {
    const novoAlerta = {
      id: Date.now() + Math.random(),
      titulo,
      corpo,
      hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };
    setHistoricoAlertas((prev) => [novoAlerta, ...prev.slice(0, 9)]);
    setNaoLidas((n) => n + 1);

    if (notifAtiva && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(titulo, { body: corpo, icon: '/favicon.ico' });
      } catch (e) {}
    }
  };

  const alternarNotificacao = async () => {
    if (!notifAtiva) {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          setNotifAtiva(true);
          localStorage.setItem('alertajf_notif_ativa', 'true');
          dispararNotificacao('Alertas Ativados • AlertaJF', `Você receberá avisos de risco severo e novas ocorrências (${escopoNotif === 'regiao' ? regiaoSelecionada : 'Toda Juiz de Fora'}).`);
        } else {
          alert('Permissão de notificação bloqueada no navegador. Libere nas configurações do site para receber avisos no celular.');
        }
      } else {
        setNotifAtiva(true);
        localStorage.setItem('alertajf_notif_ativa', 'true');
      }
    } else {
      setNotifAtiva(false);
      localStorage.setItem('alertajf_notif_ativa', 'false');
    }
  };

  const mudarEscopoNotif = (novoEscopo) => {
    setEscopoNotif(novoEscopo);
    localStorage.setItem('alertajf_notif_escopo', novoEscopo);
  };

  const handleDataChange = (e) => {
    const nums = e.target.value.replace(/\D/g, '').slice(0, 8);
    let fmt = nums;
    if (nums.length > 2) fmt = `${nums.slice(0, 2)}/${nums.slice(2)}`;
    if (nums.length > 4) fmt = `${nums.slice(0, 2)}/${nums.slice(2, 4)}/${nums.slice(4)}`;
    setDataFiltro(fmt);
  };

  const filtrarLista = (lista) => {
    return lista.filter((r) => {
      if (apenasMinhaRegiao && !pertenceARegiao(r)) return false;
      if (!dataFiltro) return true;
      if (r.data) return r.data.includes(dataFiltro);
      const hoje = new Date();
      const hojeBr = `${String(hoje.getDate()).padStart(2, '0')}/${String(hoje.getMonth() + 1).padStart(2, '0')}/${hoje.getFullYear()}`;
      return hojeBr.includes(dataFiltro);
    });
  };

  const ordenarPorRegiao = (lista) => {
    return [...lista].sort((a, b) => (pertenceARegiao(b) ? 1 : 0) - (pertenceARegiao(a) ? 1 : 0));
  };

  const todosAtivos = relatos.filter((r) => !r.status?.startsWith('Finalizado') && !r.status?.startsWith('Encerrado'));
  const ativos = ordenarPorRegiao(filtrarLista(todosAtivos));
  const encerrados = ordenarPorRegiao(filtrarLista(relatos.filter((r) => r.status?.startsWith('Finalizado') || r.status?.startsWith('Encerrado'))));

  const volumeNum = parseFloat(String(clima.volume || '0').replace(',', '.')) || 0;
  const probNum = parseInt(String(clima.probChuva || '0').replace(/\D/g, ''), 10) || 0;
  const isRiscoCritico = volumeNum >= 25 || (volumeNum >= 15 && probNum >= 85);

  useEffect(() => {
    if (isRiscoCritico && !riscoCriticoNotificadoRef.current) {
      riscoCriticoNotificadoRef.current = true;
      dispararNotificacao(
        '🚨 ALERTA MÁXIMO • Risco Severo em JF',
        `Chuva intensa (${clima.volume}). Pontos críticos na sua região: ${infoRegiaoAtual.pontosCriticos} Emergência: 199.`
      );
    } else if (!isRiscoCritico) {
      riscoCriticoNotificadoRef.current = false;
    }
  }, [isRiscoCritico, regiaoSelecionada]);

  useEffect(() => {
    relatos.forEach((item) => {
      if (!idsNotificadosRef.current.has(item.id)) {
        idsNotificadosRef.current.add(item.id);
        const deveNotificar = escopoNotif === 'cidade' || pertenceARegiao(item);
        if (deveNotificar) {
          dispararNotificacao(
            `⚠️ Nova ocorrência: ${item.titulo}`,
            `${item.local} • Status: ${item.status || 'Em análise'}`
          );
        }
      }
    });
  }, [relatos, escopoNotif, regiaoSelecionada]);

  let defesaCivil = {
    nivel: 'Estágio de Normalidade',
    corCard: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    corBadge: 'bg-emerald-600 text-white',
    corBotao: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    texto: `Sem previsão de chuvas fortes. Monitoramento de rotina em ${regiaoSelecionada.replace('Juiz de Fora • ', '')} (${infoRegiaoAtual.pontosCriticos})`
  };

  if (isRiscoCritico) {
    defesaCivil = {
      nivel: 'Alerta Máximo • Risco Severo',
      corCard: 'bg-red-50 border-red-300 text-red-950',
      corBadge: 'bg-red-600 text-white',
      corBotao: 'bg-red-600 hover:bg-red-700 text-white',
      texto: `Chuva intensa em JF! Evite: ${infoRegiaoAtual.pontosCriticos} Emergência Defesa Civil: 199.`
    };
  } else if (volumeNum >= 10 || probNum >= 75) {
    defesaCivil = {
      nivel: 'Estágio de Atenção • Chuva Forte',
      corCard: 'bg-orange-50 border-orange-300 text-orange-950',
      corBadge: 'bg-orange-600 text-white',
      corBotao: 'bg-orange-600 hover:bg-orange-700 text-white',
      texto: `Alto índice pluviométrico previsto. Atenção redobrada em: ${infoRegiaoAtual.pontosCriticos}`
    };
  } else if (volumeNum >= 2 || probNum >= 50) {
    defesaCivil = {
      nivel: 'Estágio de Observação',
      corCard: 'bg-amber-50 border-amber-300 text-amber-950',
      corBadge: 'bg-amber-500 text-slate-950',
      corBotao: 'bg-amber-500 hover:bg-amber-600 text-slate-950',
      texto: `Pancadas de chuva previstas para Juiz de Fora. Pontos de atenção: ${infoRegiaoAtual.pontosCriticos}`
    };
  }
  return (
    <div className="flex-1 overflow-y-auto pb-24 md:pb-8">
      <header className="bg-white px-4 md:px-8 pt-4 pb-3 flex items-center justify-between border-b border-slate-100 md:hidden">
        <div className="flex items-center gap-1.5">
          <div className="bg-blue-900 p-1.5 rounded-lg text-white">
            <Shield size={18} className="fill-sky-400 text-sky-400" />
          </div>
          <span className="text-xl font-extrabold text-blue-950">AlertaJF</span>
        </div>
        <button
          type="button"
          onClick={() => { setAbrirNotif(!abrirNotif); setNaoLidas(0); }}
          className="relative p-2 rounded-xl hover:bg-slate-100 text-slate-700 cursor-pointer"
        >
          {notifAtiva ? <BellRing size={22} className="text-blue-600" /> : <Bell size={22} />}
          {naoLidas > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
              {naoLidas}
            </span>
          )}
        </button>
      </header>

      <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-5">
        {isRiscoCritico && (
          <div className="bg-red-600 text-white rounded-2xl p-4 shadow-md flex items-center justify-between gap-3 animate-pulse">
            <div className="flex items-center gap-3">
              <ShieldAlert size={26} className="shrink-0" />
              <div>
                <p className="font-extrabold text-sm md:text-base">ALERTA CRÍTICO EM JUIZ DE FORA • RISCO SEVERO</p>
                <p className="text-xs text-red-100">Evite áreas alagáveis e encostas. Ligue 199 em caso de emergência.</p>
              </div>
            </div>
            <button onClick={() => setAba('mapa')} className="bg-white text-red-700 font-extrabold text-xs px-3.5 py-2 rounded-xl shrink-0 cursor-pointer">
              Ver Mapa
            </button>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="hidden md:block text-2xl font-extrabold text-blue-950">Painel de Monitoramento • Juiz de Fora</h1>
            <p className="hidden md:block text-sm text-slate-500">Acompanhe condições climáticas e relatos reais da comunidade</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center shadow-sm flex-1 md:w-64">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 mr-2 shrink-0"></span>
              <select
                value={regiaoSelecionada}
                onChange={(e) => setRegiaoSelecionada(e.target.value)}
                className="appearance-none bg-transparent font-semibold text-sm text-slate-800 focus:outline-none w-full pr-6 cursor-pointer"
              >
                <option>Juiz de Fora • Centro</option>
                <option>Juiz de Fora • São Pedro</option>
                <option>Juiz de Fora • Benfica</option>
                <option>Juiz de Fora • Zona Sul</option>
                <option>Juiz de Fora • Zona Leste</option>
              </select>
              <ChevronDown size={18} className="text-slate-400 pointer-events-none absolute right-3" />
            </div>

            <button
              type="button"
              onClick={() => { setAbrirNotif(!abrirNotif); setNaoLidas(0); }}
              className={`relative border rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold shadow-sm transition cursor-pointer ${
                notifAtiva ? 'bg-blue-50 border-blue-300 text-blue-800' : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
              }`}
            >
              {notifAtiva ? <BellRing size={17} className="text-blue-600" /> : <Bell size={17} />}
              <span className="hidden sm:inline">{notifAtiva ? 'Alertas Ativos' : 'Notificações'}</span>
              {naoLidas > 0 && (
                <span className="w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {naoLidas}
                </span>
              )}
            </button>
          </div>
        </div>

        {abrirNotif && (
          <div className="bg-white border border-blue-200 rounded-2xl p-4 md:p-5 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-blue-950 text-base">Central de Alertas • Juiz de Fora</h3>
                <p className="text-xs text-slate-500">Receba avisos de risco severo e novas ocorrências em tempo real</p>
              </div>
              <button onClick={() => setAbrirNotif(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X size={20} /></button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div>
                <p className="text-xs font-bold text-slate-800">Notificações no navegador / celular</p>
                <p className="text-[11px] text-slate-500">Alerta automático para Risco Severo e Ocorrência Nova</p>
              </div>
              <button
                type="button"
                onClick={alternarNotificacao}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition ${
                  notifAtiva ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {notifAtiva ? 'Ativadas ✓ (Clique p/ desativar)' : 'Ativar Alertas Agora'}
              </button>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-700 mb-2">Escolha a área das notificações:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => mudarEscopoNotif('cidade')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    escopoNotif === 'cidade' ? 'bg-blue-50 border-blue-500 text-blue-950' : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <p className="text-xs font-extrabold">Toda Juiz de Fora</p>
                  <p className="text-[11px] opacity-80 mt-0.5">Notificar risco severo e qualquer ocorrência nova na cidade</p>
                </button>
                <button
                  type="button"
                  onClick={() => mudarEscopoNotif('regiao')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    escopoNotif === 'regiao' ? 'bg-blue-50 border-blue-500 text-blue-950' : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <p className="text-xs font-extrabold">Apenas minha região ({regiaoSelecionada.replace('Juiz de Fora • ', '')})</p>
                  <p className="text-[11px] opacity-80 mt-0.5">Focar nos alertas e ocorrências do bairro/região selecionado</p>
                </button>
              </div>
            </div>

            {historicoAlertas.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-slate-700">Últimos alertas disparados:</p>
                {historicoAlertas.map((al) => (
                  <div key={al.id} className="text-xs bg-amber-50 border border-amber-200 rounded-xl p-2.5 flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900">{al.titulo}</p>
                      <p className="text-slate-600 text-[11px]">{al.corpo}</p>
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 shrink-0">{al.hora}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className={`border rounded-2xl p-4 md:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 ${defesaCivil.corCard}`}>
          <div className="flex items-start gap-3.5">
            <div className={`p-2.5 rounded-xl shrink-0 ${defesaCivil.corBadge}`}>
              <ShieldAlert size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-75">Defesa Civil • {regiaoSelecionada} (199)</span>
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${defesaCivil.corBadge}`}>{defesaCivil.nivel}</span>
              </div>
              <p className="text-xs md:text-sm font-medium mt-1.5 leading-relaxed">{defesaCivil.texto}</p>
            </div>
          </div>
          <button onClick={() => setAba('mapa')} className={`px-4 py-2.5 rounded-xl font-bold text-xs md:text-sm shrink-0 cursor-pointer transition ${defesaCivil.corBotao}`}>
            Ver zonas de risco no mapa
          </button>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div onClick={() => setAbrirClima(!abrirClima)} className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-5 text-white shadow-md flex items-center justify-between cursor-pointer hover:brightness-105 transition">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-3.5 rounded-xl"><CloudRain size={34} /></div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-bold text-lg md:text-xl">{clima.titulo}</h2>
