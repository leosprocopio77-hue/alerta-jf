 import React, { useState, useEffect, useRef } from 'react';
import { Shield, Bell, BellRing, MapPin, ChevronDown, CheckCircle2, CloudRain, ShieldAlert, PenTool, Search, Calendar, X, AlertTriangle, Trash2, ChevronRight, ShieldCheck, Users } from 'lucide-react';

const REGIOES_JF = [
  { nome: 'Juiz de Fora • Toda a Cidade', bairros: [], pontosCriticos: 'Todos os corredores, encostas e bairros monitorados em Juiz de Fora.' },
  { nome: 'Juiz de Fora • Centro', bairros: ['centro', 'granbery', 'santa helena', 'são mateus', 'alto dos passos', 'boa vista', 'morro da glória', 'mariano procópio', 'fábrica', 'vale do ipê', 'getúlio vargas', 'rio branco', 'independência', 'halfeld', 'mergulhão'], pontosCriticos: 'Av. Rio Branco, Mergulhão, Av. Getúlio Vargas e Av. Brasil (Centro).' },
  { nome: 'Juiz de Fora • São Pedro', bairros: ['são pedro', 'aeroporto', 'cruzeiro de santo antônio', 'martelos', 'novo horizonte', 'marilândia', 'borboleta', 'serra d’água', 'serra dagua', 'adolpho vireque', 'santos dumont'], pontosCriticos: 'Av. Presidente Costa e Silva, trevo do São Pedro e acesso à UFJF.' },
  { nome: 'Juiz de Fora • Benfica', bairros: ['benfica', 'industrial', 'barbosa lage', 'jockey', 'nova era', 'santa cruz', 'araújo', 'barreira do triunfo', 'república', 'milho branco', 'fontesville', 'cerâmica', 'esplanada', 'francisco bernardino', 'jk'], pontosCriticos: 'Av. Juscelino Kubitschek (JK), ponte de Benfica e Distrito Industrial.' },
  { nome: 'Juiz de Fora • Zona Sul', bairros: ['cascatinha', 'salvaterra', 'teixeiras', 'ipiranga', 'sagrado coração', 'santa luzia', 'graminha', 'estrela sul', 'bom pastor', 'vale do ipê', 'dom bosco', 'barão do rio branco'], pontosCriticos: 'Av. Deusdedith Salgado, trevo do Cascatinha e encostas do Dom Bosco.' },
  { nome: 'Juiz de Fora • Zona Leste', bairros: ['manoel honório', 'bairu', 'progresso', 'santa rita', 'bonfim', 'linhares', 'vila ideal', 'olavo costa', 'são benedito', 'vitorino braga', 'nossa senhora aparecida', 'marumbi', 'três moinhos', 'filgueiras', 'bandeirantes'], pontosCriticos: 'Encostas do Santa Rita, Linhares, Vila Ideal, Olavo Costa e ponte do Manoel Honório.' },
];

export default function Inicio({ usuario, regiaoSelecionada, setRegiaoSelecionada, clima, relatos, setAba, setRelatoAtivo, renderIcone, alterarStatusRelato, excluirRelato }) {
  const [abrirRegioes, setAbrirRegioes] = useState(false);
  const [abrirClima, setAbrirClima] = useState(false);
  const [buscaTexto, setBuscaTexto] = useState('');
  const [apenasMinhaRegiao, setApenasMinhaRegiao] = useState(false);
  const [dataFiltro, setDataFiltro] = useState('');
  const [abrirNotif, setAbrirNotif] = useState(false);
  const [naoLidas, setNaoLidas] = useState(0);
  const [alertaInmet, setAlertaInmet] = useState(null);

  const [notifAtiva, setNotifAtiva] = useState(() => typeof Notification !== 'undefined' && Notification.permission === 'granted');
  const [escopoNotif, setEscopoNotif] = useState(() => localStorage.getItem('alertajf_notif_escopo') || 'regiao');
  const [historicoAlertas, setHistoricoAlertas] = useState(() => {
    try { return JSON.parse(localStorage.getItem('alertajf_historico_alertas') || '[]'); } catch { return []; }
  });

  const idsVistosRef = useRef(null);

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

  const infoRegiaoAtual = REGIOES_JF.find((r) => r.nome === regiaoSelecionada) || REGIOES_JF[0];
  const pertenceARegiao = (item) => {
    if (infoRegiaoAtual.nome === 'Juiz de Fora • Toda a Cidade') return true;
    const texto = ((item.local || '') + ' ' + (item.endereco || '') + ' ' + (item.titulo || '')).toLowerCase();
    return infoRegiaoAtual.bairros.some((b) => texto.includes(b));
  };

  useEffect(() => {
    if (!Array.isArray(relatos)) return;
    if (idsVistosRef.current === null) {
      idsVistosRef.current = new Set(relatos.map((r) => r.id));
      return;
    }
    const novos = relatos.filter((r) => !idsVistosRef.current.has(r.id));
    if (novos.length === 0) return;
    novos.forEach((r) => idsVistosRef.current.add(r.id));

    novos.forEach((item) => {
      if (item.autorContato && usuario?.contato && item.autorContato === usuario.contato) return;
      if (escopoNotif === 'regiao' && !pertenceARegiao(item)) return;
      const novoAviso = {
        id: Date.now() + Math.random(),
        titulo: `${item.tipo || 'Alerta'} • ${item.local || 'Juiz de Fora'}`,
        corpo: item.endereco || item.titulo || 'Nova ocorrência registrada.',
        hora: item.hora || new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setHistoricoAlertas((prev) => {
        const atual = [novoAviso, ...prev].slice(0, 20);
        localStorage.setItem('alertajf_historico_alertas', JSON.stringify(atual));
        return atual;
      });
      setNaoLidas((n) => n + 1);
      if (notifAtiva && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try { new Notification(`AlertaJF: ${novoAviso.titulo}`, { body: novoAviso.corpo }); } catch {}
      }
    });
  }, [relatos, escopoNotif, notifAtiva, regiaoSelecionada, usuario]);

  const ativarNotificacoes = async () => {
    if (typeof Notification === 'undefined') return alert('Seu navegador não suporta notificações push.');
    const perm = await Notification.requestPermission();
    setNotifAtiva(perm === 'granted');
  };

  const relatosFiltrados = (relatos || []).filter((item) => {
    if (apenasMinhaRegiao && !pertenceARegiao(item)) return false;
    if (dataFiltro && item.id) {
      const d = new Date(Number(item.id));
      if (!isNaN(d.getTime())) {
        const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        if (iso !== dataFiltro) return false;
      }
    }
    if (buscaTexto.trim()) {
      const q = buscaTexto.toLowerCase();
      const alvo = `${item.titulo || ''} ${item.local || ''} ${item.endereco || ''} ${item.tipo || ''} ${item.descricao || ''}`.toLowerCase();
      if (!alvo.includes(q)) return false;
    }
    return true;
  });

  const ativos = relatosFiltrados.filter((r) => r.status !== 'Normalizado' && r.status !== 'Finalizada' && !String(r.status || '').startsWith('Finalizad'));
  const encerrados = relatosFiltrados.filter((r) => r.status === 'Normalizado' || r.status === 'Finalizada' || String(r.status || '').startsWith('Finalizad'));

  const volumeNum = parseFloat(String(clima?.volume || '0').replace(',', '.')) || 0;
  const probNum = parseInt(String(clima?.probChuva || '0').replace(/\D/g, ''), 10) || 0;
  const gravesAtivos = ativos.filter((r) => r.tipo === 'Alagamento' || r.tipo === 'Deslizamento' || r.tipo === 'Via interditada').length;

  let nivel = 'normal';
  if (volumeNum >= 25 || gravesAtivos >= 3) nivel = 'alerta';
  else if (volumeNum >= 10 || probNum >= 70 || gravesAtivos >= 1) nivel = 'atencao';
  else if (volumeNum >= 2 || probNum >= 45) nivel = 'observacao';

  const defesaCivil = {
    normal: { nivel: 'Normalidade', corCard: 'bg-emerald-50 border-emerald-200 text-emerald-950', corBadge: 'bg-emerald-600 text-white', corBotao: 'bg-white border border-emerald-200 text-emerald-900', texto: `Sem ocorrências críticas em ${infoRegiaoAtual.nome.replace('Juiz de Fora • ', '')}. Monitoramento preventivo ativo.` },
    observacao: { nivel: 'Observação', corCard: 'bg-amber-50 border-amber-300 text-amber-950', corBadge: 'bg-amber-500 text-white', corBotao: 'bg-white border border-amber-300 text-amber-900', texto: `Possibilidade de chuva moderada (${clima.probChuva}). Atenção redobrada em: ${infoRegiaoAtual.pontosCriticos}` },
    atencao: { nivel: 'Atenção', corCard: 'bg-orange-50 border-orange-300 text-orange-950', corBadge: 'bg-orange-600 text-white', corBotao: 'bg-white border border-orange-300 text-orange-900', texto: `Risco de alagamentos e enxurradas. Evite deslocamentos em: ${infoRegiaoAtual.pontosCriticos}` },
    alerta: { nivel: 'Alerta Máximo', corCard: 'bg-red-600 border-red-700 text-white', corBadge: 'bg-white text-red-700', corBotao: 'bg-red-700 border border-red-500 text-white', texto: `Chuva forte ou múltiplas ocorrências críticas! Procure local seguro. Defesa Civil: 199 | Bombeiros: 193.` },
  }[nivel];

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
