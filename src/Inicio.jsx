 import React, { useState, useEffect, useRef } from 'react';
import { Shield, Bell, BellRing, MapPin, ChevronDown, CheckCircle2, CloudRain, Cloud, Sun, CloudSun, ShieldAlert, PenTool, Search, Calendar, X, AlertTriangle, Trash2, ChevronRight, ShieldCheck, Users } from 'lucide-react';

const REGIOES_JF = [
  { nome: 'Juiz de Fora • Toda a Cidade', bairros: [], pontosCriticos: 'Todos os corredores, encostas e bairros monitorados em Juiz de Fora.' },
  { nome: 'Juiz de Fora • Centro', bairros: ['centro', 'granbery', 'santa helena', 'são mateus', 'alto dos passos', 'boa vista', 'morro da glória', 'mariano procópio', 'fábrica', 'vale do ipê', 'getúlio vargas', 'rio branco', 'independência', 'halfeld', 'mergulhão'], pontosCriticos: 'Av. Rio Branco, Mergulhão, Av. Getúlio Vargas e Av. Brasil (Centro).' },
  { nome: 'Juiz de Fora • São Pedro', bairros: ['são pedro', 'aeroporto', 'cruzeiro de santo antônio', 'martelos', 'novo horizonte', 'marilândia', 'borboleta', 'serra d’água', 'serra dagua', 'adolpho vireque', 'santos dumont'], pontosCriticos: 'Av. Presidente Costa e Silva, trevo do São Pedro e acesso à UFJF.' },
  { nome: 'Juiz de Fora • Benfica', bairros: ['benfica', 'industrial', 'barbosa lage', 'jockey', 'nova era', 'santa cruz', 'araújo', 'barreira do triunfo', 'república', 'milho branco', 'fontesville', 'cerâmica', 'esplanada', 'francisco bernardino', 'jk'], pontosCriticos: 'Av. Juscelino Kubitschek (JK), ponte de Benfica e Distrito Industrial.' },
  { nome: 'Juiz de Fora • Zona Sul', bairros: ['cascatinha', 'salvaterra', 'teixeiras', 'ipiranga', 'sagrado coração', 'santa luzia', 'graminha', 'estrela sul', 'bom pastor', 'vale do ipê', 'dom bosco', 'barão do rio branco'], pontosCriticos: 'Av. Deusdedith Salgado, trevo do Cascatinha e encostas do Dom Bosco.' },
  { nome: 'Juiz de Fora • Zona Leste', bairros: ['manoel honório', 'bairu', 'progresso', 'santa rita', 'bonfim', 'linhares', 'vila ideal', 'olavo costa', 'são benedito', 'vitorino braga', 'nossa senhora aparecida', 'marumbi', 'três moinhos', 'filgueiras', 'bandeirantes'], pontosCriticos: 'Encostas do Santa Rita, Linhares, Vila Ideal, Olavo Costa e ponte do Manoel Honório.' },
];

const COORDS_REGIOES = {
  'Juiz de Fora • Toda a Cidade': { lat: -21.7642, lon: -43.3503 },
  'Juiz de Fora • Centro': { lat: -21.7615, lon: -43.3496 },
  'Juiz de Fora • São Pedro': { lat: -21.7764, lon: -43.3852 },
  'Juiz de Fora • Benfica': { lat: -21.6936, lon: -43.4419 },
  'Juiz de Fora • Zona Sul': { lat: -21.7918, lon: -43.3614 },
  'Juiz de Fora • Zona Leste': { lat: -21.7532, lon: -43.3248 },
};

export default function Inicio({ usuario, regiaoSelecionada, setRegiaoSelecionada, clima, relatos, setAba, setRelatoAtivo, renderIcone, alterarStatusRelato, excluirRelato }) {
  const [abrirRegioes, setAbrirRegioes] = useState(false);
  const [abrirClima, setAbrirClima] = useState(true);
  const [buscaTexto, setBuscaTexto] = useState('');
  const [apenasMinhaRegiao, setApenasMinhaRegiao] = useState(false);
  const [dataFiltro, setDataFiltro] = useState('');
  const [abrirNotif, setAbrirNotif] = useState(false);
  const [naoLidas, setNaoLidas] = useState(0);
  const [climaAoVivo, setClimaAoVivo] = useState(null);
  const [alertaMeteo, setAlertaMeteo] = useState(null);

  const [notifAtiva, setNotifAtiva] = useState(() => typeof Notification !== 'undefined' && Notification.permission === 'granted');
  const [escopoNotif, setEscopoNotif] = useState(() => localStorage.getItem('alertajf_notif_escopo') || 'regiao');
  const [historicoAlertas, setHistoricoAlertas] = useState(() => {
    try { return JSON.parse(localStorage.getItem('alertajf_historico_alertas') || '[]'); } catch { return []; }
  });

  const idsVistosRef = useRef(null);

    useEffect(() => {
    let ativo = true;
    const buscarClimaTempoReal = async () => {
      const coord = COORDS_REGIOES[regiaoSelecionada] || COORDS_REGIOES['Juiz de Fora • Toda a Cidade'];
      const lat = coord.lat;
      const lon = coord.lon;
      const endpoint = 'https://' + 'https://open-meteo.com' +
        `?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation,weather_code,wind_gusts_10m&hourly=temperature_2m,precipitation_probability,precipitation,weather_code&timezone=America%2FSao_Paulo&forecast_days=2`;

      try {
        const resp = await fetch(endpoint);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        if (!ativo || !data?.current || !Array.isArray(data?.hourly?.time)) return;

        const horaRef = String(data.current.time || '').slice(0, 13);
        let idxInicio = data.hourly.time.findIndex((t) => String(t).slice(0, 13) >= horaRef);
        if (idxInicio < 0) idxInicio = 0;

        const proximas = [];
        for (let i = 0; i < 6; i++) {
          const idx = idxInicio + i;
          if (data.hourly.time[idx]) {
            const hh = String(data.hourly.time[idx]).slice(11, 13);
            proximas.push({
              hora: i === 0 ? 'Agora' : `${hh}h`,
              temp: Math.round(Number(data.hourly.temperature_2m?.[idx] ?? data.current.temperature_2m ?? 0)),
              prob: Number(data.hourly.precipitation_probability?.[idx] ?? 0),
              mm: Number(data.hourly.precipitation?.[idx] ?? 0),
              code: Number(data.hourly.weather_code?.[idx] ?? 0),
            });
          }
        }

        const probAtual = proximas[0]?.prob ?? 0;
        const maxProb = proximas.reduce((m, h) => Math.max(m, h.prob), 0);
        const chuvaAtual = Number(data.current.precipitation || 0);
        const rajada = Math.round(Number(data.current.wind_gusts_10m || 0));
        const wcode = Number(data.current.weather_code || 0);

        setClimaAoVivo({
          temp: `${Math.round(Number(data.current.temperature_2m))}°C`,
          probChuva: `${probAtual}%`,
          maxProbChuva: `${maxProb}%`,
          volume: `${chuvaAtual.toFixed(1).replace('.', ',')} mm`,
          vento: `${rajada} km/h`,
          atualizadoEm: String(data.current.time || '').slice(11, 16) || 'Agora',
          proximasHoras: proximas,
        });

        if (wcode >= 95 || chuvaAtual >= 15 || rajada >= 60) {
          setAlertaMeteo({
            severidade: 'Perigo • Tempestade / Chuva Forte',
            descricao: `Instabilidade severa em ${regiaoSelecionada.replace('Juiz de Fora • ', '')}: chuva de ${chuvaAtual.toFixed(1)} mm/h e rajadas de até ${rajada} km/h.`,
            riscos: 'Risco elevado de alagamentos rápidos, queda de galhos e deslizamentos em encostas.',
          });
        } else if (wcode >= 63 || maxProb >= 75 || chuvaAtual >= 5) {
          setAlertaMeteo({
            severidade: 'Atenção • Chuva Moderada a Forte',
            descricao: `Alta probabilidade de chuva (${maxProb}%) nas próximas horas em ${regiaoSelecionada.replace('Juiz de Fora • ', '')}.`,
            riscos: 'Evite áreas historicamente alagáveis e encostas instáveis.',
          });
        } else {
          setAlertaMeteo(null);
        }
      } catch (err) {
        if (!ativo) return;
        setClimaAoVivo({
          temp: '--°C',
          probChuva: '0%',
          volume: '0,0 mm',
          erroRede: true,
          proximasHoras: [],
        });
      }
    };

    buscarClimaTempoReal();
    const timer = setInterval(buscarClimaTempoReal, 300000);
    return () => { ativo = false; clearInterval(timer); };
  }, [regiaoSelecionada]);
  const climaEfetivo = climaAoVivo || clima || { temp: '--', probChuva: '0%', volume: '0 mm', proximasHoras: [] };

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

  const volumeNum = parseFloat(String(climaEfetivo.volume || '0').replace(',', '.')) || 0;
  const probNum = parseInt(String(climaEfetivo.maxProbChuva || climaEfetivo.probChuva || '0').replace(/\D/g, ''), 10) || 0;
  const gravesAtivos = ativos.filter((r) => r.tipo === 'Alagamento' || r.tipo === 'Deslizamento' || r.tipo === 'Via interditada').length;

  let nivel = 'normal';
  if (volumeNum >= 15 || gravesAtivos >= 3) nivel = 'alerta';
  else if (volumeNum >= 5 || probNum >= 75 || gravesAtivos >= 1) nivel = 'atencao';
  else if (volumeNum >= 1 || probNum >= 45) nivel = 'observacao';

  const defesaCivil = {
    normal: { nivel: 'Normalidade', corCard: 'bg-emerald-50 border-emerald-200 text-emerald-950', corBadge: 'bg-emerald-600 text-white', corBotao: 'bg-white border border-emerald-200 text-emerald-900', texto: `Sem ocorrências críticas em ${infoRegiaoAtual.nome.replace('Juiz de Fora • ', '')}. Monitoramento preventivo ativo.` },
    observacao: { nivel: 'Observação', corCard: 'bg-amber-50 border-amber-300 text-amber-950', corBadge: 'bg-amber-500 text-white', corBotao: 'bg-white border border-amber-300 text-amber-900', texto: `Possibilidade de chuva moderada (${climaEfetivo.maxProbChuva || climaEfetivo.probChuva}). Atenção redobrada em: ${infoRegiaoAtual.pontosCriticos}` },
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
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-sm">
          <div className="flex items-center gap-3 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Monitoramento ativo
            </span>
            <span className="inline-flex items-center gap-1.5 text-blue-900 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full">
              <Users size={13} />
              Rede Colaborativa JF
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
           <div className="flex items-center gap-2.5">
              <MapPin size={18} className="text-blue-600" />
              <div className="text-left">
                <span className="block text-[11px] font-bold text-slate-400 uppercase">Região monitorada</span>
                <span className="text-sm font-extrabold text-slate-900">{regiaoSelecionada}</span>
              </div>
            </div>
                <section className={`rounded-3xl p-5 border shadow-sm space-y-3 ${defesaCivil.corCard}`}>
          <div className="flex items-start justify-between gap-2">
            <span className={`inline-flex items-center gap-1.5 text-xs font-extrabold uppercase px-3 py-1 rounded-full ${defesaCivil.corBadge}`}>
              <ShieldAlert size={14} /> {defesaCivil.nivel}
            </span>
            <button type="button" onClick={() => setAbrirClima(!abrirClima)} className={`text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer ${defesaCivil.corBotao}`}>
              <CloudRain size={14} /> {climaEfetivo.proximasHoras?.[0]?.temp !== undefined ? `${climaEfetivo.proximasHoras[0].temp}°C` : (climaEfetivo.temp || '--')} • {climaEfetivo.proximasHoras?.[0]?.prob !== undefined ? `${climaEfetivo.proximasHoras[0].prob}%` : (climaEfetivo.probChuva || '0%')} <ChevronDown size={14} />
            </button>
          </div>
          <p className="text-xs md:text-sm font-medium leading-relaxed">{defesaCivil.texto}</p>

          {alertaMeteo && (
            <div className="bg-white/95 border border-black/15 rounded-2xl p-3 text-slate-900 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
                  Monitoramento Tempo Real • {alertaMeteo.severidade}
                </span>
                {climaEfetivo.atualizadoEm && <span className="text-[11px] font-semibold text-slate-500">Atualizado {climaEfetivo.atualizadoEm}</span>}
              </div>
              <p className="text-xs font-extrabold text-slate-900">{alertaMeteo.descricao}</p>
              {alertaMeteo.riscos && <p className="text-[11px] text-slate-600 leading-snug">{alertaMeteo.riscos}</p>}
            </div>
          )}

          {abrirClima && Array.isArray(climaEfetivo.proximasHoras) && climaEfetivo.proximasHoras.length > 0 && (
            <div className="bg-white/95 rounded-2xl p-4 text-slate-900 space-y-3 border border-black/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-slate-900">Previsão por hora</span>
                  <span className="text-[11px] font-medium text-slate-500">Fonte: Open-Meteo • {regiaoSelecionada.replace('Juiz de Fora • ', '')}</span>
                </div>
                {climaEfetivo.atualizadoEm && <span className="text-[11px] font-semibold text-slate-400">Atualizado {climaEfetivo.atualizadoEm}</span>}
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                {climaEfetivo.proximasHoras.map((h, idx) => {
                  const IconeClima = h.prob >= 40 || h.code >= 51 ? CloudRain : h.code >= 3 ? Cloud : h.code >= 1 ? CloudSun : Sun;
                  return (
                    <div key={idx} className="py-1.5 px-1 rounded-xl flex flex-col items-center gap-1">
                      <span className="text-xs font-semibold text-slate-600">{h.hora}</span>
                      <IconeClima size={22} className={h.prob >= 40 ? 'text-slate-600' : h.code === 0 ? 'text-amber-500' : 'text-slate-500'} />
                      <span className="text-sm font-extrabold text-slate-900">{h.temp}°C</span>
                      <span className={`text-xs font-bold ${h.prob >= 40 ? 'text-blue-600' : 'text-slate-500'}`}>{h.prob}%</span>
                    </div>
                  );
                })}
              </div>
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
              {ativos.map((item) => {
                const souAutor = Boolean(usuario?.contato && item.autorContato === usuario.contato);
                return (
                  <div key={item.id} onClick={() => { setRelatoAtivo(item); setAba('mapa'); }} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:border-blue-300 transition cursor-pointer space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 shrink-0">{renderIcone ? renderIcone(item.tipo) : <AlertTriangle size={18} />}</div>
                        <div>
                          <span className={`text-[11px] font-extrabold uppercase ${item.status === 'Em andamento' ? 'text-amber-600' : 'text-red-600'}`}>
                            {item.tipo} • {item.status}
                          </span>
                          <h3 className="text-sm font-extrabold text-slate-900">{item.endereco || item.titulo || item.local}</h3>
                          <p className="text-xs text-slate-600 mt-0.5">
                            {item.local} {item.hora ? `• ${item.hora}` : ''}
                          </p>
                          {item.descricao && <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.descricao}</p>}
                        </div>
                      </div>
                      <ChevronRight size={18} className="text-slate-400 shrink-0 mt-1" />
                    </div>

                    {souAutor && (
                      <div onClick={(e) => e.stopPropagation()} className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                        {alterarStatusRelato && item.status !== 'Em andamento' && (
                          <button type="button" onClick={() => alterarStatusRelato(item.id, 'Em andamento')} className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 cursor-pointer">
                            Em andamento
                          </button>
                        )}
                        {alterarStatusRelato && (
                          <button type="button" onClick={() => alterarStatusRelato(item.id, 'Finalizada')} className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 cursor-pointer">
                            Finalizada
                          </button>
                        )}
                        {excluirRelato && (
                          <button type="button" onClick={() => excluirRelato(item.id)} className="ml-auto text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 inline-flex items-center gap-1 cursor-pointer">
                            <Trash2 size={12} /> Excluir
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {encerrados.length > 0 && (
            <div className="pt-2 space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5"><ShieldCheck size={14} className="text-emerald-600" /> Finalizadas / Normalizadas ({encerrados.length})</h3>
              {encerrados.map((item) => {
                const souAutor = Boolean(usuario?.contato && item.autorContato === usuario.contato);
                return (
                  <div key={item.id} onClick={() => { setRelatoAtivo(item); setAba('mapa'); }} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-2 cursor-pointer">
                    <div>
                      <span className="text-xs font-bold text-slate-700">{item.endereco || item.titulo || item.local}</span>
                      <span className="block text-[11px] text-slate-500">{item.local} • {item.status}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {souAutor && excluirRelato && (
                        <button type="button" onClick={(e) => { e.stopPropagation(); excluirRelato(item.id); }} className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer" title="Excluir ocorrência">
                          <Trash2 size={15} />
                        </button>
                      )}
                      <ChevronRight size={16} className="text-slate-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
