 import React, { useState, useEffect, useRef } from 'react';
import { Shield, ShieldAlert, Bell, BellRing, ChevronDown, CloudRain, AlertTriangle, PenTool, Droplets, Clock, X, CheckCircle2, ShieldCheck, Calendar, ChevronRight, Trash2, MapPin, Users } from 'lucide-react';
import { buscarEstatisticasUsuarios } from './supabase';

const REGIOES_JF = [
  {
    nome: 'Juiz de Fora • Centro',
    bairros: ['centro', 'granbery', 'santa helena', 'são mateus', 'alto dos passos', 'boa vista', 'morro da glória', 'mariano procópio', 'fábrica', 'vale do ipê', 'getúlio vargas', 'rio branco', 'independência', 'halfeld', 'mergulhão'],
    pontosCriticos: 'Av. Rio Branco, Mergulhão, Av. Getúlio Vargas e Av. Brasil (Centro).'
  },
  {
    nome: 'Juiz de Fora • São Pedro',
    bairros: ['são pedro', 'cruzeiro de santo antônio', 'marilândia', 'martelos', 'novo horizonte', 'aeroporto', 'borboleta', 'santos dumont', 'jardim da serra', 'adolfo vireque', 'serro azul', 'ufjf'],
    pontosCriticos: 'Av. Presidente Costa e Silva, Rua José Lourenço e acessos ao Campus UFJF.'
  },
  {
    nome: 'Juiz de Fora • Benfica',
    bairros: ['benfica', 'nova era', 'santa cruz', 'barbosa lage', 'jockey club', 'carlos chagas', 'cerâmica', 'francisco bernardino', 'industrial', 'araújo', 'milho branco', 'monte castelo', 'barreira do triunfo'],
    pontosCriticos: 'Av. Juscelino Kubitschek (JK), Ponte de Benfica, Industrial e Barbosa Lage.'
  },
  {
    nome: 'Juiz de Fora • Zona Sul',
    bairros: ['cascatinha', 'teixeiras', 'salvaterra', 'ipiranga', 'sagrado coração', 'santa luzia', 'graminha', 'estrela sul', 'bom pastor', 'jardim glória', 'vale verde', 'arco-íris', 'aeroporto'],
    pontosCriticos: 'Av. Deusdedith Salgado, Santa Luzia, Ipiranga e encostas do Sagrado Coração.'
  },
  {
    nome: 'Juiz de Fora • Zona Leste',
    bairros: ['manoel honório', 'bairu', 'bonfim', 'progresso', 'santa rita', 'linhares', 'vitorino braga', 'são bernardo', 'são benedito', 'grama', 'filgueiras', 'nossa senhora aparecida', 'bandeirantes'],
    pontosCriticos: 'Av. Brasil (altura Manoel Honório/Vitorino Braga), Progresso, Linhares e Santa Rita.'
  }
];

export default function Inicio({ usuario, regiaoSelecionada, setRegiaoSelecionada, clima, relatos, setAba, setRelatoAtivo, renderIcone, excluirRelato }) {
  const [abrirClima, setAbrirClima] = useState(false);
  const [abrirRegioes, setAbrirRegioes] = useState(false);
  const [abrirNotif, setAbrirNotif] = useState(false);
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
    return () => {
      ativo = false;
      clearInterval(timer);
    };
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
      try {
        new Notification(titulo, { body: corpo });
      } catch {
        // Ignora bloqueio em navegadores restritos
      }
    }
  };

  const ativarNotificacoes = async () => {
    if ('Notification' in window && Notification.permission !== 'granted') {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        alert('Permita as notificações no navegador para receber alertas de emergência.');
        return;
      }
    }
    setNotifAtiva(true);
    localStorage.setItem('alertajf_notif_ativa', 'true');
    dispararNotificacao(
      'AlertaJF • Alertas ativados',
      escopoNotif === 'regiao'
        ? 'Você receberá avisos de risco severo e ocorrências em ' + regiaoSelecionada + '.'
        : 'Você receberá avisos de risco severo e ocorrências em toda Juiz de Fora.',
      'boas-vindas-' + escopoNotif
    );
  };

  const desativarNotificacoes = () => {
    setNotifAtiva(false);
    localStorage.setItem('alertajf_notif_ativa', 'false');
  };

  const alterarEscopoNotif = (novoEscopo) => {
    setEscopoNotif(novoEscopo);
    localStorage.setItem('alertajf_notif_escopo', novoEscopo);
  };

  const formatarDataISOparaBR = (iso) => {
    if (!iso || !iso.includes('-')) return iso;
    const [ano, mes, dia] = iso.split('-');
    return dia + '/' + mes + '/' + ano;
  };

  const filtrarLista = (lista) => {
    return lista.filter((r) => {
      if (apenasMinhaRegiao && !pertenceARegiao(r)) return false;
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
        dispararNotificacao(
          '🚨 RISCO SEVERO • ' + regiaoSelecionada,
          'Atenção redobrada! Pontos críticos: ' + infoRegiaoAtual.pontosCriticos,
          chaveClima
        );
      }
    }

    todosAtivos.forEach((item) => {
      const relevante = escopoNotif === 'todas' || pertenceARegiao(item);
      if (relevante) {
        dispararNotificacao(
          '⚠️ ' + item.tipo + ' em ' + item.local,
          (item.titulo || 'Nova ocorrência') + ' • Status: ' + item.status,
          'relato-' + item.id
        );
      }
    });
  }, [notifAtiva, escopoNotif, regiaoSelecionada, isRiscoCritico, todosAtivos.length]);

  let defesaCivil = {
    nivel: 'Estágio de Normalidade',
    corCard: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    corBadge: 'bg-emerald-600 text-white',
    corBotao: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    texto: 'Sem alertas meteorológicos severos no momento. Pontos monitorados: ' + infoRegiaoAtual.pontosCriticos
  };

  if (isRiscoCritico) {
    defesaCivil = {
      nivel: 'Alerta Máximo • Risco Severo',
      corCard: 'bg-red-50 border-red-300 text-red-950',
      corBadge: 'bg-red-600 text-white',
      corBotao: 'bg-red-600 hover:bg-red-700 text-white',
      texto: (ocorrenciasNaRegiao.length > 0
        ? ocorrenciasNaRegiao.length + ' ocorrência(s) ativa(s) na sua região! '
        : '') + 'Evite áreas alagáveis e encostas: ' + infoRegiaoAtual.pontosCriticos
    };
  } else if (volumeNum >= 10 || probNum >= 75) {
    defesaCivil = {
      nivel: 'Estágio de Atenção • Chuva Forte',
      corCard: 'bg-orange-50 border-orange-300 text-orange-950',
      corBadge: 'bg-orange-600 text-white',
      corBotao: 'bg-orange-600 hover:bg-orange-700 text-white',
      texto: 'Alto índice pluviométrico previsto. Atenção redobrada em: ' + infoRegiaoAtual.pontosCriticos
    };
  } else if (volumeNum >= 2 || probNum >= 50) {
    defesaCivil = {
      nivel: 'Estágio de Observação',
      corCard: 'bg-amber-50 border-amber-300 text-amber-950',
      corBadge: 'bg-amber-500 text-slate-950',
      corBotao: 'bg-amber-500 hover:bg-amber-600 text-slate-950',
      texto: 'Pancadas de chuva previstas para Juiz de Fora. Pontos de atenção: ' + infoRegiaoAtual.pontosCriticos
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
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-extrabold text-slate-800">
              {statsUsuarios.onlineAgora} online agora
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Users size={15} className="text-blue-600" />
            <span>
              <strong className="font-extrabold text-blue-950">{statsUsuarios.totalCadastrados}</strong>{' '}
              {statsUsuarios.totalCadastrados === 1 ? 'usuário cadastrado' : 'usuários cadastrados'}
            </span>
          </div>
        </div>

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

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="relative">
            <button
              type="button"
              onClick={() => setAbrirRegioes(!abrirRegioes)}
              className="flex items-center gap-2 bg-white border border-slate-200 px-3.5 py-2 rounded-xl text-sm font-bold text-slate-800 shadow-sm hover:border-blue-300 cursor-pointer"
            >
              <MapPin size={15} className="text-blue-600" />
              <span>{regiaoSelecionada}</span>
              <ChevronDown size={16} className="text-slate-500" />
            </button>

            {abrirRegioes && (
              <div className="absolute left-0 mt-1.5 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl z-30 p-1.5">
                {REGIOES_JF.map((reg) => (
                  <button
                    key={reg.nome}
                    type="button"
                    onClick={() => { setRegiaoSelecionada(reg.nome); setAbrirRegioes(false); }}
                    className={'w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-between ' + (regiaoSelecionada === reg.nome ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50')}
                  >
                    <span>{reg.nome}</span>
                    {regiaoSelecionada === reg.nome && <CheckCircle2 size={14} className="text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => { setAbrirNotif(!abrirNotif); setNaoLidas(0); }}
            className={'hidden md:flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border shadow-sm transition cursor-pointer ' + (notifAtiva ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300')}
          >
            {notifAtiva ? <BellRing size={16} className="text-blue-600" /> : <Bell size={16} />}
            <span>{notifAtiva ? 'Alertas Ativos (' + (escopoNotif === 'regiao' ? 'Minha região' : 'Toda JF') + ')' : 'Ativar Alertas'}</span>
            {naoLidas > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-extrabold">
                {naoLidas}
              </span>
            )}
          </button>
        </div>
        {abrirNotif && (
          <div className="bg-white border border-blue-200 rounded-2xl p-4 md:p-5 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <BellRing size={18} className="text-blue-600" />
                <h3 className="font-bold text-blue-950 text-sm md:text-base">Central de Notificações de Risco</h3>
              </div>
              <button onClick={() => setAbrirNotif(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X size={18} /></button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div>
                <p className="text-xs font-bold text-slate-800">
                  {notifAtiva ? 'Notificações ativadas neste dispositivo' : 'Receba avisos automáticos de risco severo e ocorrências'}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Escolha se deseja receber alertas apenas da sua região ou de toda Juiz de Fora.
                </p>
              </div>
              {notifAtiva ? (
                <button type="button" onClick={desativarNotificacoes} className="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold shrink-0 cursor-pointer">
                  Desativar
                </button>
              ) : (
                <button type="button" onClick={ativarNotificacoes} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shrink-0 cursor-pointer">
                  Ativar Alertas Agora
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-600">Abrangência dos alertas:</span>
              <button
                type="button"
                onClick={() => alterarEscopoNotif('regiao')}
                className={'px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ' + (escopoNotif === 'regiao' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200')}
              >
                Apenas {regiaoSelecionada.replace('Juiz de Fora • ', '')}
              </button>
              <button
                type="button"
                onClick={() => alterarEscopoNotif('todas')}
                className={'px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ' + (escopoNotif === 'todas' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200')}
              >
                Toda Juiz de Fora
              </button>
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

        <div className={'border rounded-2xl p-4 md:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 ' + defesaCivil.corCard}>
          <div className="flex items-start gap-3.5">
            <div className={'p-2.5 rounded-xl shrink-0 ' + defesaCivil.corBadge}>
              <ShieldAlert size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-75">Defesa Civil • {regiaoSelecionada} (199)</span>
                <span className={'text-xs font-bold px-2.5 py-0.5 rounded-full ' + defesaCivil.corBadge}>{defesaCivil.nivel}</span>
              </div>
              <p className="text-xs md:text-sm font-medium mt-1.5 leading-relaxed">{defesaCivil.texto}</p>
            </div>
          </div>
          <button onClick={() => setAba('mapa')} className={'px-4 py-2.5 rounded-xl font-bold text-xs md:text-sm shrink-0 cursor-pointer transition ' + defesaCivil.corBotao}>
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
                  <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-semibold">{clima.temp}</span>
                </div>
                <p className="text-xs md:text-sm text-blue-100 mt-1">{clima.desc}</p>
                <span className="inline-block mt-1.5 text-[11px] font-bold underline text-sky-100">
                  {abrirClima ? 'Ocultar previsão hora a hora ▲' : 'Toque para ver previsão hora a hora ▼'}
                </span>
              </div>
            </div>
            <ChevronRight size={24} />
          </div>

         {ativos.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm text-slate-500">
              {apenasMinhaRegiao || dataFiltro
                ? 'Nenhuma ocorrência ativa encontrada com os filtros selecionados.'
                : 'Nenhuma ocorrência ativa registrada no momento. Se notar algum ponto de risco, toque em Relatar ocorrência.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ativos.map((item) => {
                const naRegiao = pertenceARegiao(item);
                return (
                  <div key={item.id} onClick={() => { setRelatoAtivo(item); setAba('mapa'); }} className={'bg-white border rounded-xl p-3.5 flex items-center justify-between shadow-sm hover:border-blue-300 cursor-pointer gap-2 ' + (naRegiao ? 'border-blue-300 ring-1 ring-blue-100' : 'border-slate-200')}>
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">{renderIcone(item.tipo, 18)}</div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-slate-800 text-sm truncate">{item.titulo} • {item.local}</p>
                          {naRegiao && <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded shrink-0">Sua região</span>}
                        </div>
                        <p className="text-xs text-slate-500">{item.data ? item.data + ' • ' : ''}Início: {item.hora} • <span className="text-amber-700 font-semibold">{item.status}</span></p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {excluirRelato && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); excluirRelato(item.id); }}
                          title="Excluir ocorrência"
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                      <ChevronRight size={18} className="text-slate-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {encerrados.length > 0 && (
          <div>
            <h3 className="font-bold text-slate-600 text-sm md:text-base mb-2.5 flex items-center gap-2">
              <CheckCircle2 size={17} className="text-emerald-600" /> Normalizadas recentemente ({encerrados.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {encerrados.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setRelatoAtivo(item);
                    setAba('mapa');
                  }}
                  className="bg-slate-100 border border-slate-200 rounded-xl p-3 flex items-center justify-between cursor-pointer hover:border-slate-300 gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-slate-700 text-xs truncate">{item.titulo} • {item.local}</p>
                    <p className="text-[11px] text-emerald-700 font-semibold">{item.data ? item.data + ' • ' : ''}Início: {item.hora} | {item.status}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-slate-500 text-xs font-semibold">Ver</span>
                    {excluirRelato && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          excluirRelato(item.id);
                        }}
                        title="Excluir ocorrência"
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-100 transition cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
