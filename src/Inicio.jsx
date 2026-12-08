const [statsUsuarios, setStatsUsuario import React, { useState, useEffect, useRef } from 'react';
import { Shield, ShieldAlert, Bell, BellRing, ChevronDown, CloudRain, AlertTriangle, PenTool, Droplets, Clock, X, CheckCircle2, ShieldCheck, Calendar, ChevronRight, Trash2, MapPin, Users, Search } from 'lucide-react';
import { buscarEstatisticasUsuarios } from './supabase';
const REGIOES_JF = [
 { nome: 'Juiz de Fora • Toda a Cidade', bairros: [], pontosCriticos: 'Todos os corredores, encostas e bairros monitorados em Juiz de Fora.' },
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
   const [alertaInmet, setAlertaInmet] = useState(null);

  useEffect(() => {
    let ativo = true;
    const buscarInmet = async () => {
      try {
        const resp = await fetch('https://inmet.gov.br');
        if (!resp.ok) return;
        const json = await resp.json();
        const lista = [...(json?.hoje || []), ...(json?.futuro || [])];
        const avisoJF = lista.find((a) => {
          const texto = JSON.stringify(a).toLowerCase();
          return texto.includes('juiz de fora') || texto.includes('3136702') || texto.includes('zona da mata');
        });
        if (ativo) setAlertaInmet(avisoJF || null);
      } catch {
        if (ativo) setAlertaInmet(null);
      }
    };
    buscarInmet();
    return () => { ativo = false; };
  }, []);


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
    if (infoRegiaoAtual.nome === 'Juiz de Fora • Toda a Cidade') return true;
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
              {statsUsuarios.onlineAgora} online agora
            </span>
            <span className="inline-flex items-center gap-1.5 text-blue-900 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full">
              <Users size={13} />
              {statsUsuarios.totalCadastrados} {statsUsuarios.totalCadastrados === 1 ? 'cadastrado' : 'cadastrados'}
            </span>
          </div>
          <button type="button" onClick={() => { setAbrirNotif(!abrirNotif); setNaoLidas(0); }} className="hidden md:inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-blue-700 cursor-pointer">
            {notifAtiva ? <BellRing size={16} className="text-blue-600" /> : <Bell size={16} />}
            Alertas ({naoLidas})
          </button>
        </div>

        {abrirNotif && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-slate-900">Central de Alertas</span>
              <button type="button" onClick={() => setAbrirNotif(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!notifAtiva ? (
                <button type="button" onClick={ativarNotificacoes} className="bg-blue-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer">Ativar notificações no aparelho</button>
              ) : (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl">Notificações ativas</span>
              )}
              <select value={escopoNotif} onChange={(e) => { setEscopoNotif(e.target.value); localStorage.setItem('alertajf_notif_escopo', e.target.value); }} className="text-xs font-semibold border border-slate-200 rounded-xl px-3 py-2 bg-slate-50">
                <option value="regiao">Apenas minha região</option>
                <option value="todas">Toda Juiz de Fora</option>
              </select>
            </div>
            {historicoAlertas.length > 0 && (
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {historicoAlertas.map((a) => (
                  <div key={a.id} className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div className="flex justify-between font-bold text-slate-800"><span>{a.titulo}</span><span className="text-slate-400">{a.hora}</span></div>
                    <p className="text-slate-600 mt-0.5">{a.corpo}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="relative">
          <button type="button" onClick={() => setAbrirRegioes(!abrirRegioes)} className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm flex items-center justify-between cursor-pointer">
            <div className="flex items-center gap-2.5">
              <MapPin size={18} className="text-blue-600" />
              <div className="text-left">
                <span className="block text-[11px] font-bold text-slate-400 uppercase">Região monitorada</span>
                <span className="text-sm font-extrabold text-slate-900">{regiaoSelecionada}</span>
              </div>
            </div>
            <ChevronDown size={18} className="text-slate-500" />
          </button>
          {abrirRegioes && (
            <div className="mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden">
              {REGIOES_JF.map((reg) => (
                <button key={reg.nome} type="button" onClick={() => { setRegiaoSelecionada(reg.nome); setAbrirRegioes(false); }} className={`w-full text-left px-4 py-3 text-sm font-bold flex items-center justify-between hover:bg-blue-50 cursor-pointer ${reg.nome === regiaoSelecionada ? 'bg-blue-50 text-blue-700' : 'text-slate-700'}`}>
                  <span>{reg.nome}</span>
                  {reg.nome === regiaoSelecionada && <CheckCircle2 size={16} />}
                </button>
              ))}
            </div>
          )}
        </div>

                <section className={`rounded-3xl p-5 border shadow-sm space-y-3 ${defesaCivil.corCard}`}>
          <div className="flex items-start justify-between gap-2">
            <span className={`inline-flex items-center gap-1.5 text-xs font-extrabold uppercase px-3 py-1 rounded-full ${defesaCivil.corBadge}`}>
              <ShieldAlert size={14} /> {defesaCivil.nivel}
            </span>
            <button type="button" onClick={() => setAbrirClima(!abrirClima)} className={`text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer ${defesaCivil.corBotao}`}>
              <CloudRain size={14} /> {clima.temp || '--'} • {clima.probChuva || '0%'} <ChevronDown size={14} />
            </button>
          </div>
          <p className="text-xs md:text-sm font-medium leading-relaxed">{defesaCivil.texto}</p>

          {alertaInmet && (
            <div className="bg-white/95 border border-black/15 rounded-2xl p-3 text-slate-900 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
                  Aviso Oficial INMET • {alertaInmet.severidade || 'Ativo'}
                </span>
                {alertaInmet.fim && <span className="text-[11px] font-semibold text-slate-500">Até {alertaInmet.fim}</span>}
              </div>
              <p className="text-xs font-extrabold text-slate-900">{alertaInmet.descricao || alertaInmet.evento || 'Alerta meteorológico vigente para Juiz de Fora'}</p>
              {alertaInmet.riscos && <p className="text-[11px] text-slate-600 leading-snug">{Array.isArray(alertaInmet.riscos) ? alertaInmet.riscos[0] : alertaInmet.riscos}</p>}
            </div>
          )}

          {abrirClima && (

            <div className="bg-white/90 rounded-2xl p-3.5 text-slate-900 space-y-3 border border-black/10">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-slate-50 p-2 rounded-xl"><span className="block text-[11px] text-slate-500">Temperatura</span><strong className="text-sm font-extrabold">{clima.temp || '--'}</strong></div>
                <div className="bg-slate-50 p-2 rounded-xl"><span className="block text-[11px] text-slate-500">Chuva</span><strong className="text-sm font-extrabold">{clima.probChuva || '0%'}</strong></div>
                <div className="bg-slate-50 p-2 rounded-xl"><span className="block text-[11px] text-slate-500">Volume</span><strong className="text-sm font-extrabold">{clima.volume || '0 mm'}</strong></div>
              </div>
              {Array.isArray(clima.previsaoHoras) && clima.previsaoHoras.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {clima.previsaoHoras.map((h, idx) => (
                    <div key={idx} className="bg-slate-50 rounded-xl p-2 text-center border border-slate-200/70">
                      <span className="block text-[11px] font-bold text-slate-500">{h.hora}</span>
                      <span className="block text-xs font-extrabold text-slate-900">{h.temp}</span>
                      <span className="block text-[10px] font-bold text-blue-600">{h.chuva}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Ocorrências em Juiz de Fora</h2>
            <button type="button" onClick={() => setAba('relatar')} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer">
              <PenTool size={14} /> Novo relato
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm space-y-2.5">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
              <input type="text" value={buscaTexto} onChange={(e) => setBuscaTexto(e.target.value)} placeholder="Buscar bairro, rua ou ocorrência..." className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:border-blue-600 focus:outline-none" />
              {buscaTexto && <button type="button" onClick={() => setBuscaTexto('')} className="absolute right-3 top-3 text-slate-400 cursor-pointer"><X size={16} /></button>}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setApenasMinhaRegiao(!apenasMinhaRegiao)} className={`text-xs font-bold px-3 py-2 rounded-xl border cursor-pointer ${apenasMinhaRegiao ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                {apenasMinhaRegiao ? 'Mostrando minha região' : 'Filtrar minha região'}
              </button>
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                               <Calendar size={13} className="text-slate-500" />
                <input type="date" value={dataFiltro} onChange={(e) => setDataFiltro(e.target.value)} className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none" />
                {dataFiltro && <button type="button" onClick={() => setDataFiltro('')} className="text-slate-400 cursor-pointer"><X size={13} /></button>}
              </div>
              {(buscaTexto || apenasMinhaRegiao || dataFiltro) && (
                <button type="button" onClick={() => { setBuscaTexto(''); setApenasMinhaRegiao(false); setDataFiltro(''); }} className="text-xs font-bold text-red-600 hover:underline px-2 cursor-pointer">Limpar</button>
              )}
            </div>
          </div>

          {ativos.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-xs text-slate-500">
              Nenhuma ocorrência ativa encontrada com esses filtros.
            </div>
          ) : (
            <div className="space-y-2.5">
              {ativos.map((item) => (
                <div key={item.id} onClick={() => setRelatoAtivo(item)} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:border-blue-300 transition cursor-pointer flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 shrink-0">{renderIcone ? renderIcone(item.tipo) : <AlertTriangle size={18} />}</div>
                    <div>
                      <span className="text-[11px] font-extrabold uppercase text-red-600">{item.tipo} • {item.status}</span>
                      <h3 className="text-sm font-extrabold text-slate-900">{item.titulo || item.local}</h3>
                      <p className="text-xs text-slate-600 mt-0.5">{item.local} {item.hora ? `• ${item.hora}` : ''}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {excluirRelato && usuario?.contato && item.autorContato === usuario.contato && (
                      <button type="button" onClick={(e) => { e.stopPropagation(); excluirRelato(item.id); }} className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 size={15} /></button>
                    )}
                    <ChevronRight size={18} className="text-slate-400" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {encerrados.length > 0 && (
            <div className="pt-2 space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5"><ShieldCheck size={14} className="text-emerald-600" /> Normalizados ({encerrados.length})</h3>
              {encerrados.map((item) => (
                <div key={item.id} onClick={() => setRelatoAtivo(item)} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-xs font-bold text-slate-700">{item.titulo || item.local}</span>
                    <span className="block text-[11px] text-slate-500">{item.local} • Normalizado</span>
                  </div>
                  <ChevronRight size={16} className="text-slate-400" />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

