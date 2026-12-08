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
