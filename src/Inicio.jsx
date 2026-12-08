 import React, { useState, useEffect, useRef } from 'react';
import { Shield, ShieldAlert, Bell, BellRing, ChevronDown, CloudRain, AlertTriangle, PenTool, Droplets, Clock, X, CheckCircle2, ShieldCheck, Calendar, ChevronRight, Trash2, MapPin, Users, Search } from 'lucide-react';
import { buscarEstatisticasUsuarios } from './supabase';

const REGIOES_JF = [
  { nome: 'Juiz de Fora • Centro', bairros: ['centro', 'granbery', 'santa helena', 'são mateus', 'alto dos passos', 'boa vista', 'morro da glória', 'mariano procópio', 'fábrica', 'vale do ipê', 'getúlio vargas', 'rio branco', 'independência', 'halfeld', 'mergulhão'], pontosCriticos: 'Av. Rio Branco, Mergulhão, Av. Getúlio Vargas e Av. Brasil (Centro).' },
  { nome: 'Juiz de Fora • São Pedro', bairros: ['são pedro', 'cruzeiro de santo antônio', 'marilândia', 'martelos', 'novo horizonte', 'aeroporto', 'borboleta', 'santos dumont', 'jardim da serra', 'adolfo vireque', 'serro azul', 'ufjf'], pontosCriticos: 'Av. Presidente Costa e Silva, Rua José Lourenço e acessos ao Campus UFJF.' },
  { nome: 'Juiz de Fora • Benfica', bairros: ['benfica', 'nova era', 'santa cruz', 'barbosa lage', 'jockey club', 'carlos chagas', 'cerâmica', 'francisco bernardino', 'industrial', 'araújo', 'milho branco', 'monte castelo', 'barreira do triunfo'], pontosCriticos: 'Av. Juscelino Kubitschek (JK), Ponte de Benfica, Industrial e Barbosa Lage.' },
  { nome: 'Juiz de Fora • Zona Sul', bairros: ['cascatinha', 'teixeiras', 'salvaterra', 'ipiranga', 'sagrado coração', 'santa luzia', 'graminha', 'estrela sul', 'bom pastor', 'jardim glória', 'vale verde', 'arco-íris', 'aeroporto'], pontosCriticos: 'Av. Deusdedith Salgado, Santa Luzia, Ipiranga e encostas do Sagrado Coração.' },
  { nome: 'Juiz de Fora • Zona Leste', bairros: ['manoel honório', 'bairu', 'bonfim', 'progresso', 'santa rita', 'linhares', 'vitorino braga', 'são bernardo', 'são benedito', 'grama', 'filgueiras', 'nossa senhora aparecida', 'bandeirantes'], pontosCriticos: 'Av. Brasil (altura Manoel Honório/Vitorino Braga), Progresso, Linhares e Santa Rita.' }
];

export default function Inicio({ usuario, regiaoSelecionada, setRegiaoSelecionada, clima, relatos, setAba, setRelatoAtivo, renderIcone, excluirRelato }) {
  const [abrirClima, setAbrirClima] = useState(false);
  const [abrirRegioes, setAbrirRegioes] = useState(false);
  const [abrirNotif, setAbrirNotif] = useState(false);
  const [buscaTexto, setBuscaTexto] = useState('');
  const [dataFiltro, setDataFiltro] = useState('');
  const [apenasMinhaRegiao, setApenasMinhaRegiao] = useState(false);

  const [notifAtiva, setNotifAtiva] = useState(() => localStorage.getItem('alertajf_notif_ativa') === 'true');
  const [escopoNotif, setEscopoNotif] = useState(() => localStorage.getItem('alertajf_notif_escopo') || 'regiao');
  const [historicoAlertas, setHistoricoAlertas] = useState([]);
  const [naoLidas, setNaoLidas] = useState(0);
  const [statsUsuarios, setStatsUsuarios] = useState({ totalCadastrados: 1, onlineAgora: 1 });

  const idsNotificadosRef = useRef(new Set());
  const ultimoAlertaClimaRef = useRef('');

  useEffect(() => {
    let ativo = true;
    const atualizarStats = async () => {
      const dados = await buscarEstatisticasUsuarios(usuario?.contato);
      if (ativo && dados) setStatsUsuarios(dados);
    };
    atualizarStats();
    const timer = setInterval(atualizarStats, 30000);
    return () => { ativo = false; clearInterval(timer); };
  }, [usuario?.contato]);

  const infoRegiaoAtual = REGIOES_JF.find((r) => r.nome === regiaoSelecionada) || REGIOES_JF[0];
  const pertenceARegiao = (item) => {
    const texto = ((item.local || '') + ' ' + (item.endereco || '') + ' ' + (item.titulo || '')).toLowerCase();
    return infoRegiaoAtual.bairros.some((b) => texto.includes(b));
  };

  const dispararNotificacao = (titulo, corpo, chaveUnica) => {
    if (chaveUnica && idsNotificadosRef.current.has(chaveUnica)) return;
    if (chaveUnica) idsNotificadosRef.current.add(chaveUnica);
    const agora = new Date();
    const horaStr = String(agora.getHours()).padStart(2, '0') + ':' + String(agora.getMinutes()).padStart(2, '0');
    setHistoricoAlertas((prev) => [{ id: Date.now() + Math.random(), titulo, corpo, hora: horaStr }, ...prev.slice(0, 14)]);
    setNaoLidas((n) => n + 1);
    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification(titulo, { body: corpo }); } catch {}
    }
  };

  const ativarNotificacoes = async () => {
    if ('Notification' in window && Notification.permission !== 'granted') {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') return alert('Permita as notificações no navegador.');
    }
    setNotifAtiva(true);
    localStorage.setItem('alertajf_notif_ativa', 'true');
    dispararNotificacao('AlertaJF • Alertas ativados', 'Você receberá avisos de risco em Juiz de Fora.', 'boas-vindas-' + escopoNotif);
  };

  const formatarDataISOparaBR = (iso) => {
    if (!iso || !iso.includes('-')) return iso;
    const [ano, mes, dia] = iso.split('-');
    return dia + '/' + mes + '/' + ano;
  };

  const filtrarLista = (lista) => {
    return lista.filter((r) => {
      if (apenasMinhaRegiao && !pertenceARegiao(r)) return false;
      if (buscaTexto.trim()) {
        const termo = buscaTexto.toLowerCase();
        const textoItem = ((r.titulo || '') + ' ' + (r.local || '') + ' ' + (r.endereco || '') + ' ' + (r.tipo || '') + ' ' + (r.descricao || '')).toLowerCase();
        if (!textoItem.includes(termo)) return false;
      }
      if (!dataFiltro) return true;
      const dataBr = formatarDataISOparaBR(dataFiltro);
      if (r.data) return r.data.includes(dataBr);
      const hoje = new Date();
      const hojeBr = String(hoje.getDate()).padStart(2, '0') + '/' + String(hoje.getMonth() + 1).padStart(2, '0') + '/' + hoje.getFullYear();
      return hojeBr.includes(dataBr);
    });
  };

  const todosAtivos = relatos.filter((r) => r.status !== 'Normalizado');
  const ativos = filtrarLista(todosAtivos);
  const encerrados = filtrarLista(relatos.filter((r) => r.status === 'Normalizado'));

  const volumeNum = parseFloat(String(clima.volume || '0').replace(',', '.')) || 0;
  const probNum = parseInt(String(clima.probChuva || '0').replace(/\D/g, ''), 10) || 0;
  const ocorrenciasNaRegiao = todosAtivos.filter((r) => pertenceARegiao(r));
  const isRiscoCritico = volumeNum >= 25 || probNum >= 85 || todosAtivos.some((r) => r.tipo === 'Deslizamento' || r.tipo === 'Alagamento');

  useEffect(() => {
    if (!notifAtiva) return;
    if (isRiscoCritico) {
      const chaveClima = 'critico-' + regiaoSelecionada + '-' + clima.probChuva + '-' + todosAtivos.length;
      if (ultimoAlertaClimaRef.current !== chaveClima) {
        ultimoAlertaClimaRef.current = chaveClima;
        dispararNotificacao('🚨 RISCO SEVERO • ' + regiaoSelecionada, 'Pontos críticos: ' + infoRegiaoAtual.pontosCriticos, chaveClima);
      }
    }
    todosAtivos.forEach((item) => {
      if (escopoNotif === 'todas' || pertenceARegiao(item)) {
        dispararNotificacao('⚠️ ' + item.tipo + ' em ' + item.local, (item.titulo || 'Nova ocorrência') + ' • ' + item.status, 'relato-' + item.id);
      }
    });
  }, [notifAtiva, escopoNotif, regiaoSelecionada, isRiscoCritico, todosAtivos.length]);

  let defesaCivil = { nivel: 'Estágio de Normalidade', corCard: 'bg-emerald-50 border-emerald-200 text-emerald-950', corBadge: 'bg-emerald-600 text-white', corBotao: 'bg-emerald-600 hover:bg-emerald-700 text-white', texto: 'Sem alertas meteorológicos severos no momento. Pontos monitorados: ' + infoRegiaoAtual.pontosCriticos };
  if (isRiscoCritico) {
    defesaCivil = { nivel: 'Alerta Máximo • Risco Severo', corCard: 'bg-red-50 border-red-300 text-red-950', corBadge: 'bg-red-600 text-white', corBotao: 'bg-red-600 hover:bg-red-700 text-white', texto: (ocorrenciasNaRegiao.length > 0 ? ocorrenciasNaRegiao.length + ' ocorrência(s) ativa(s) na sua região! ' : '') + 'Evite áreas alagáveis e encostas: ' + infoRegiaoAtual.pontosCriticos };
  } else if (volumeNum >= 10 || probNum >= 75) {
    defesaCivil = { nivel: 'Estágio de Atenção • Chuva Forte', corCard: 'bg-orange-50 border-orange-300 text-orange-950', corBadge: 'bg-orange-600 text-white', corBotao: 'bg-orange-600 hover:bg-orange-700 text-white', texto: 'Alto índice pluviométrico previsto. Atenção redobrada em: ' + infoRegiaoAtual.pontosCriticos };
  } else if (volumeNum >= 2 || probNum >= 50) {
    defesaCivil = { nivel: 'Estágio de Observação', corCard: 'bg-amber-50 border-amber-300 text-amber-950', corBadge: 'bg-amber-500 text-slate-950', corBotao: 'bg-amber-500 hover:bg-amber-600 text-slate-950', texto: 'Pancadas de chuva previstas para Juiz de Fora. Pontos de atenção: ' + infoRegiaoAtual.pontosCriticos };
  }

  return (
    <div className="flex-1 overflow-y-auto pb-24 md:pb-8">
      <header className="bg-white px-4 md:px-8 pt-4 pb-3 flex items-center justify-between border-b border-slate-100 md:hidden">
        <div className="flex items-center gap-1.5">
          <div className="bg-blue-900 p-1.5 rounded-lg text-white"><Shield size={18} className="fill-sky-400 text-sky-400" /></div>
          <span className="text-xl font-extrabold text-blue-950">AlertaJF</span>
        </div>
        <button type="button" onClick={() => { setAbrirNotif(!abrirNotif); setNaoLidas(0); }} className="relative p-2 rounded-xl hover:bg-slate-100 text-slate-700 cursor-pointer">
          {notifAtiva ? <BellRing size={22} className="text-blue-600" /> : <Bell size={22} />}
          {naoLidas > 0 && <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">{naoLidas}</span>}
        </button>
      </header>

       <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-sm">
          <div className="flex items-center gap-3 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {estatisticas.onlineAgora} online agora
            </span>
            <span className="inline-flex items-center gap-1.5 text-blue-900 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full">
              <Users size={13} />
              {estatisticas.totalCadastrados} {estatisticas.totalCadastrados === 1 ? 'cadastrado' : 'cadastrados'}
            </span>
          </div>
          {clima && <span className="text-[11px] text-slate-500 flex items-center gap-1"><RefreshCw size={12} /> Atualizado {clima.atualizadoEm}</span>}
        </div>

        <section className={`rounded-3xl p-5 md:p-6 border shadow-sm space-y-4 ${defesaCivil.corCard}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className={`inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${defesaCivil.corBadge}`}>
                <AlertTriangle size={14} /> {defesaCivil.nivel}
              </span>
              <h2 className="text-xl md:text-2xl font-extrabold mt-2">{defesaCivil.titulo}</h2>
              <p className="text-xs md:text-sm opacity-90 mt-1">{defesaCivil.orientacao}</p>
            </div>
            <button type="button" onClick={carregarClima} className="bg-white/80 hover:bg-white text-slate-800 text-xs font-bold px-3.5 py-2 rounded-xl border border-black/10 flex items-center gap-1.5 cursor-pointer">
              <RefreshCw size={14} className={carregandoClima ? 'animate-spin' : ''} /> Atualizar clima
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide opacity-80 mb-1">Sua Região em Juiz de Fora</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-3 top-3 text-slate-500" />
                <select value={regiaoSelecionada} onChange={(e) => setRegiaoSelecionada(e.target.value)} className="w-full bg-white text-slate-900 font-bold text-sm pl-9 pr-3 py-2.5 rounded-xl border border-black/15 focus:outline-none">
                  {Object.keys(BAIRROS_JF).map((reg) => <option key={reg} value={reg}>{reg}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide opacity-80 mb-1">Seu Bairro</label>
              <select value={bairroSelecionado} onChange={(e) => setBairroSelecionado(e.target.value)} className="w-full bg-white text-slate-900 font-bold text-sm px-3.5 py-2.5 rounded-xl border border-black/15 focus:outline-none">
                {(BAIRROS_JF[regiaoSelecionada] || []).map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="bg-white/85 rounded-2xl p-3 text-slate-900">
              <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1"><Thermometer size={13} /> Agora</span>
              <p className="text-lg md:text-xl font-extrabold mt-0.5">{clima ? `${clima.temp}°C` : '--'}</p>
              <p className="text-[11px] text-slate-600 truncate">{clima?.condicao || 'Carregando...'}</p>
            </div>
            <div className="bg-white/85 rounded-2xl p-3 text-slate-900">
              <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1"><Droplets size={13} /> Chuva (1h)</span>
              <p className="text-lg md:text-xl font-extrabold mt-0.5">{clima ? `${clima.chuvaMm} mm` : '--'}</p>
              <p className="text-[11px] text-slate-600">Acumulado 24h: {clima ? `${clima.acumulado24h} mm` : '--'}</p>
            </div>
            <div className="bg-white/85 rounded-2xl p-3 text-slate-900">
              <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1"><CloudRain size={13} /> Probabilidade</span>
              <p className="text-lg md:text-xl font-extrabold mt-0.5">{clima ? `${clima.probChuva}%` : '--'}</p>
              <p className="text-[11px] text-slate-600">Vento: {clima ? `${clima.vento} km/h` : '--'}</p>
            </div>
          </div>

          {clima?.proximasHoras?.length > 0 && (
            <div className="bg-white/80 rounded-2xl p-3 text-slate-900">
              <p className="text-xs font-extrabold text-slate-700 mb-2 flex items-center gap-1.5"><Clock size={14} className="text-blue-600" /> Previsão hora a hora • {bairroSelecionado}</p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {clima.proximasHoras.map((h, i) => (
                  <div key={i} className="bg-white rounded-xl p-2 text-center border border-slate-200/80">
                    <span className="block text-[11px] font-bold text-slate-500">{h.hora}</span>
                    <span className="block text-sm font-extrabold text-slate-900 mt-0.5">{h.temp}°</span>
                    <span className="block text-[11px] font-bold text-blue-600">{h.prob}% • {h.mm}mm</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-extrabold text-slate-900">Relatos da Comunidade em JF</h3>
            <button type="button" onClick={() => mudarAba('relatar')} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer">
              <PlusCircle size={16} /> Relatar ocorrência
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm space-y-3">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por bairro, rua ou tipo (ex: alagamento, Rio Branco)..."
                className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
              />
              {busca && (
                <button type="button" onClick={() => setBusca('')} className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 cursor-pointer">
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setApenasMinhaRegiao(!apenasMinhaRegiao)}
                className={`text-xs font-bold px-3 py-2 rounded-xl border flex items-center gap-1.5 cursor-pointer ${apenasMinhaRegiao ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
              >
                <Filter size={13} /> {apenasMinhaRegiao ? `Região: ${regiaoSelecionada}` : 'Filtrar minha região'}
              </button>

              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                <Calendar size={13} className="text-slate-500" />
                <input
                  type="date"
                  value={dataFiltro}
                  onChange={(e) => setDataFiltro(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none"
                />
                {dataFiltro && (
                  <button type="button" onClick={() => setDataFiltro('')} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                    <X size={13} />
                  </button>
                )}
              </div>

              {(busca || apenasMinhaRegiao || dataFiltro) && (
                <button
                  type="button"
                  onClick={() => { setBusca(''); setApenasMinhaRegiao(false); setDataFiltro(''); }}
                  className="text-xs font-bold text-red-600 hover:underline px-2 py-1 cursor-pointer"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          </div>

          {relatosFiltrados.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
              <p className="text-sm font-bold text-slate-700">Nenhuma ocorrência encontrada com esses filtros.</p>
              <p className="text-xs text-slate-500">Tente limpar os filtros ou registrar um novo alerta para ajudar seu bairro.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {relatosFiltrados.map((item) => (
                <article key={item.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className={`inline-block text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${item.gravidade === 'Alta' ? 'bg-red-100 text-red-700' : item.gravidade === 'Média' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-700'}`}>
                        {item.tipo} • Risco {item.gravidade || 'Médio'}
                      </span>
                                           <h4 className="text-base font-extrabold text-slate-900 mt-1">{item.bairro} — {item.local}</h4>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400 shrink-0">{item.hora}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{item.descricao}</p>
                  {item.foto && <img src={item.foto} alt={item.tipo} className="w-full max-h-64 object-cover rounded-xl border border-slate-200" />}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>Por <strong className="text-slate-700">{item.autor}</strong> ({item.regiao})</span>
                    <button type="button" onClick={() => confirmarRelato(item.id)} className="inline-flex items-center gap-1.5 font-bold text-blue-700 hover:bg-blue-50 px-2.5 py-1 rounded-lg cursor-pointer">
                      <ThumbsUp size={14} /> Confirmar ({item.confirmacoes || 1})
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="bg-slate-900 text-white rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-sky-300 font-bold">Emergência em Juiz de Fora</p>
            <p className="text-sm text-slate-200 mt-0.5">Em caso de risco imediato, acione os canais oficiais:</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-extrabold">
            <a href="tel:199" className="bg-red-600 hover:bg-red-700 px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5"><PhoneCall size={14} /> Defesa Civil 199</a>
            <a href="tel:193" className="bg-white/15 hover:bg-white/25 px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5"><PhoneCall size={14} /> Bombeiros 193</a>
          </div>
        </section>
      </div>
    </div>
  );
}

