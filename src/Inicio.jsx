 import React, { useState, useEffect, useRef } from 'react';
import { Shield, Bell, MapPin, ChevronDown, CheckCircle2, ShieldAlert, PenTool, Search, Calendar, X, AlertTriangle, Trash2, ChevronRight } from 'lucide-react';
import PrevisaoInmet from './PrevisaoInmet';

const REGIOES_JF = [
  { nome: 'Juiz de Fora • Toda a Cidade', bairros: [], pontosCriticos: 'Todos os corredores, encostas e bairros monitorados em Juiz de Fora.' },
  { nome: 'Juiz de Fora • Centro', bairros: ['centro', 'granbery', 'santa helena', 'são mateus', 'alto dos passos', 'boa vista', 'morro da glória', 'mariano procópio', 'fábrica', 'vale do ipê', 'getúlio vargas', 'rio branco', 'independência', 'halfeld', 'mergulhão'], pontosCriticos: 'Av. Rio Branco, Mergulhão, Av. Getúlio Vargas e Av. Brasil (Centro).' },
  { nome: 'Juiz de Fora • São Pedro', bairros: ['são pedro', 'aeroporto', 'cruzeiro de santo antônio', 'martelos', 'novo horizonte', 'marilândia', 'borboleta', 'serra d’água', 'serra dagua', 'adolpho vireque', 'santos dumont'], pontosCriticos: 'Av. Presidente Costa e Silva, trevo do São Pedro e acesso à UFJF.' },
  { nome: 'Juiz de Fora • Benfica', bairros: ['benfica', 'industrial', 'barbosa lage', 'jockey', 'nova era', 'santa cruz', 'araújo', 'barreira do triunfo', 'república', 'milho branco', 'fontesville', 'cerâmica', 'esplanada', 'francisco bernardino', 'jk'], pontosCriticos: 'Av. Juscelino Kubitschek (JK), ponte de Benfica e Distrito Industrial.' },
  { nome: 'Juiz de Fora • Zona Sul', bairros: ['cascatinha', 'salvaterra', 'teixeiras', 'ipiranga', 'sagrado coração', 'santa luzia', 'graminha', 'estrela sul', 'bom pastor', 'vale do ipê', 'dom bosco', 'barão do rio branco'], pontosCriticos: 'Av. Deusdedith Salgado, trevo do Cascatinha e encostas do Dom Bosco.' },
  { nome: 'Juiz de Fora • Zona Leste', bairros: ['manoel honório', 'bairu', 'progresso', 'santa rita', 'bonfim', 'linhares', 'vila ideal', 'olavo costa', 'são benedito', 'vitorino braga', 'nossa senhora aparecida', 'marumbi', 'três moinhos', 'filgueiras', 'bandeirantes', 'são bernardo', 'goiás'], pontosCriticos: 'Encostas do Santa Rita, Linhares, Vila Ideal, Olavo Costa e ponte do Manoel Honório.' },
];

export default function Inicio({ usuario, regiaoSelecionada, setRegiaoSelecionada, relatos, setAba, setRelatoAtivo, renderIcone, alterarStatusRelato, excluirRelato }) {
  const [abrirRegioes, setAbrirRegioes] = useState(false);
  const [buscaTexto, setBuscaTexto] = useState('');
  const [dataFiltro, setDataFiltro] = useState('');
  const [abrirNotif, setAbrirNotif] = useState(false);
  const [naoLidas, setNaoLidas] = useState(0);

  const [notifAtiva, setNotifAtiva] = useState(() => typeof Notification !== 'undefined' && Notification.permission === 'granted');
  const [escopoNotif, setEscopoNotif] = useState(() => localStorage.getItem('alertajf_notif_escopo') || 'regiao');
  const [historicoAlertas, setHistoricoAlertas] = useState(() => {
    try { return JSON.parse(localStorage.getItem('alertajf_historico_alertas') || '[]'); } catch { return []; }
  });

  const idsVistosRef = useRef(null);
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

      const tituloNotif = `Novo alerta: ${item.tipo || 'Ocorrência'}`;
      const corpoNotif = `${item.endereco || item.local || 'Juiz de Fora'} • ${item.hora || 'Agora'}`;
      const registro = { id: Date.now() + Math.random(), titulo: tituloNotif, corpo: corpoNotif, hora: item.hora || 'Agora' };

      setHistoricoAlertas((prev) => {
        const atual = [registro, ...prev].slice(0, 15);
        localStorage.setItem('alertajf_historico_alertas', JSON.stringify(atual));
        return atual;
      });
      setNaoLidas((n) => n + 1);

      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          new Notification(tituloNotif, { body: corpoNotif });
        } catch {}
      }
    });
    }, [relatos]); 
  const ativarNotificacoes = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setNotifAtiva(perm === 'granted');
  };

  const relatosDaRegiao = (relatos || []).filter((item) => pertenceARegiao(item));
  const relatosFiltrados = relatosDaRegiao.filter((item) => {
    if (buscaTexto.trim()) {
      const q = buscaTexto.toLowerCase();
      const bate =
        (item.titulo || '').toLowerCase().includes(q) ||
        (item.tipo || '').toLowerCase().includes(q) ||
        (item.local || '').toLowerCase().includes(q) ||
        (item.endereco || '').toLowerCase().includes(q) ||
        (item.descricao || '').toLowerCase().includes(q);
      if (!bate) return false;
    }
    if (dataFiltro && item.id) {
      const d = new Date(item.id);
      if (!isNaN(d.getTime())) {
        const iso = d.toISOString().slice(0, 10);
        if (iso !== dataFiltro) return false;
      }
    }
    return true;
  });

  const ativasNaRegiao = relatosDaRegiao.filter((r) => r.status !== 'Finalizada').length;
  const nivelSeguranca =
    ativasNaRegiao >= 5
      ? { nivel: 'Alerta Máximo', corBadge: 'bg-red-600 text-white', texto: `Foram registradas ${ativasNaRegiao} ocorrências ativas nesta região. Evite deslocamentos desnecessários.` }
      : ativasNaRegiao >= 2
      ? { nivel: 'Atenção Moderada', corBadge: 'bg-amber-500 text-white', texto: `Há ${ativasNaRegiao} ocorrências em andamento nesta região. Redobre a atenção nas vias.` }
      : { nivel: 'Normalidade', corBadge: 'bg-emerald-600 text-white', texto: 'Nenhuma ocorrência crítica acumulada nesta região no momento.' };
  return (
    <div className="p-4 md:p-8 pb-24 max-w-3xl mx-auto space-y-5">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <Shield size={22} />
          </div>
          <div>
            <h1 className="text-lg font-black text-blue-950 leading-tight">AlertaJF</h1>
            <p className="text-xs font-semibold text-slate-500">Monitoramento comunitário • Juiz de Fora</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => { setAbrirNotif(!abrirNotif); setNaoLidas(0); }}
          className="relative p-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm cursor-pointer"
        >
          <Bell size={20} />
          {naoLidas > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-extrabold flex items-center justify-center">
              {naoLidas}
            </span>
          )}
        </button>
      </header>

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

      {/* Card 1: Previsão do Tempo • INMET / JF */}
      <PrevisaoInmet regiaoSelecionada={regiaoSelecionada} />

      {/* Card 2: Região Monitorada com as Ocorrências integradas */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="relative">
          <button
            type="button"
            onClick={() => setAbrirRegioes(!abrirRegioes)}
            className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-2xl px-4 py-3 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <MapPin size={18} className="text-blue-600 shrink-0" />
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
                <button
                  key={reg.nome}
                  type="button"
                  onClick={() => { setRegiaoSelecionada(reg.nome); setAbrirRegioes(false); }}
                  className={`w-full text-left px-4 py-3 text-sm font-bold flex items-center justify-between hover:bg-blue-50 cursor-pointer ${reg.nome === regiaoSelecionada ? 'bg-blue-50 text-blue-700' : 'text-slate-700'}`}
                >
                  <span>{reg.nome}</span>
                  {reg.nome === regiaoSelecionada && <CheckCircle2 size={16} />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase px-2.5 py-1 rounded-full ${nivelSeguranca.corBadge}`}>
              <ShieldAlert size={13} /> {nivelSeguranca.nivel}
            </span>
            <span className="text-xs font-extrabold text-slate-600">
              {relatosFiltrados.length} {relatosFiltrados.length === 1 ? 'ocorrência' : 'ocorrências'}
            </span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">{nivelSeguranca.texto}</p>
          <p className="text-[11px] text-slate-500">
            <strong className="text-slate-700">Pontos críticos:</strong> {infoRegiaoAtual.pontosCriticos}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Filtrar rua, bairro ou tipo..."
              value={buscaTexto}
              onChange={(e) => setBuscaTexto(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="relative">
            <Calendar size={15} className="absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
            <input
              type="date"
              value={dataFiltro}
              onChange={(e) => setDataFiltro(e.target.value)}
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700 focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {relatosFiltrados.length === 0 ? (
            <div className="text-center py-6 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
              <p className="text-xs font-bold text-slate-600">Nenhuma ocorrência registrada nesta região.</p>
              <button
                type="button"
                onClick={() => setAba('relatar')}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-700 bg-blue-50 hover:bg-blue-100 px-3.5 py-2 rounded-xl cursor-pointer"
              >
                <PenTool size={14} /> Registrar primeira ocorrência
              </button>
            </div>
          ) : (
            relatosFiltrados.map((item) => {
              const ehAutor = !item.autorContato || (usuario?.contato && item.autorContato === usuario.contato);
              const badgeStatus =
                item.status === 'Finalizada'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : item.status === 'Em andamento'
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200';

              return (
                <div key={item.id} className="border border-slate-200 rounded-2xl p-3.5 bg-white hover:border-blue-200 transition space-y-2.5">
                  <div
                    onClick={() => { setRelatoAtivo(item); setAba('mapa'); }}
                    className="flex items-start justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                        {renderIcone ? renderIcone(item.tipo) : <AlertTriangle size={18} className="text-amber-600" />}
                      </div>
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900">{item.titulo || item.tipo}</h4>
                        <p className="text-xs font-semibold text-slate-600">{item.endereco || item.local}</p>
                        <span className="text-[11px] font-medium text-slate-400">{item.local} • {item.hora}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${badgeStatus}`}>
                        {item.status || 'Ativa'}
                      </span>
                      <ChevronRight size={16} className="text-slate-400" />
                    </div>
                  </div>

                  {item.descricao && <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl">{item.descricao}</p>}

                  {ehAutor && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => alterarStatusRelato && alterarStatusRelato(item.id, 'Em andamento')}
                        className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
                      >
                        Em andamento
                      </button>
                      <button
                        type="button"
                        onClick={() => alterarStatusRelato && alterarStatusRelato(item.id, 'Finalizada')}
                        className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                      >
                        Finalizada
                      </button>
                      <button
                        type="button"
                        onClick={() => excluirRelato && excluirRelato(item.id)}
                        className="ml-auto text-[11px] font-bold px-2.5 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={12} /> Excluir
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      <button
        type="button"
        onClick={() => setAba('relatar')}
        className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        <PenTool size={18} /> Relatar nova ocorrência em Juiz de Fora
      </button>
    </div>
  );
}
  return (
    <div className="w-full max-w-3xl mx-auto px-3.5 sm:px-6 pt-3 pb-28 space-y-4 overflow-x-hidden">
      {/* Cabeçalho Institucional Mobile-First (#0B1F4D) */}
      <header className="bg-gradient-to-r from-[#0B1F4D] to-[#122D6E] text-white rounded-[20px] p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-[12px] bg-[#155EEF] flex items-center justify-center shrink-0">
              <Shield size={20} className="fill-[#16C7E8] text-white" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-[#16C7E8] block leading-tight">
                Olá, {primeiroNome} • Juiz de Fora
              </span>
              <h1 className="text-base font-extrabold tracking-tight truncate">AlertaJF</h1>
            </div>
          </div>

          <button
            type="button"
            aria-label="Notificações e alertas"
            onClick={() => { setAbrirNotif(!abrirNotif); setNaoLidas(0); }}
            className="relative w-11 h-11 rounded-[12px] bg-white/10 active:bg-white/20 flex items-center justify-center text-white shrink-0 cursor-pointer"
          >
            <Bell size={20} />
            {naoLidas > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#E5484D] text-white text-[10px] font-extrabold flex items-center justify-center">
                {naoLidas}
              </span>
            )}
          </button>
        </div>

        {/* Atalhos Rápidos com o Polegar (48px de altura) */}
        <div className="grid grid-cols-2 gap-2.5 mt-3.5 pt-3.5 border-t border-white/10">
          <button
            type="button"
            onClick={() => setAba('mapa')}
            className="h-[48px] rounded-[12px] bg-white/12 active:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <MapIcon size={17} className="text-[#16C7E8]" />
            <span>Ver Mapa</span>
          </button>
          <button
            type="button"
            onClick={() => setAba('relatar')}
            className="h-[48px] rounded-[12px] bg-[#155EEF] active:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            <PenTool size={17} />
            <span>Relatar Agora</span>
          </button>
        </div>
      </header>

      {/* Painel de Notificações Mobile */}
      {abrirNotif && (
        <div className="bg-white border border-slate-200 rounded-[20px] p-4 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#17243B]">Notificações e Alertas</span>
            <button
              type="button"
              aria-label="Fechar notificações"
              onClick={() => setAbrirNotif(false)}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#66758A] cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
          {!notifAtiva && (
            <button
              type="button"
              onClick={ativarNotificacoes}
              className="w-full h-[46px] rounded-[12px] bg-[#155EEF] text-white text-xs font-bold cursor-pointer"
            >
              Ativar avisos no celular
            </button>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setEscopoNotif('regiao'); localStorage.setItem('alertajf_notif_escopo', 'regiao'); }}
              className={`flex-1 h-[42px] rounded-[10px] text-xs font-bold border cursor-pointer ${escopoNotif === 'regiao' ? 'bg-[#EAF3FF] border-[#155EEF] text-[#155EEF]' : 'border-slate-200 text-[#66758A]'}`}
            >
              Só minha região
            </button>
            <button
              type="button"
              onClick={() => { setEscopoNotif('todas'); localStorage.setItem('alertajf_notif_escopo', 'todas'); }}
              className={`flex-1 h-[42px] rounded-[10px] text-xs font-bold border cursor-pointer ${escopoNotif === 'todas' ? 'bg-[#EAF3FF] border-[#155EEF] text-[#155EEF]' : 'border-slate-200 text-[#66758A]'}`}
            >
              Toda Juiz de Fora
            </button>
          </div>
          {historicoAlertas.length === 0 ? (
            <p className="text-xs text-[#66758A] text-center py-2">Nenhuma notificação recente.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {historicoAlertas.map((n, i) => (
                <div key={`${n.id}-${i}`} className="bg-[#EAF3FF]/60 rounded-[12px] p-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0B1F4D]">{n.titulo}</span>
                    <span className="text-[10px] font-semibold text-[#66758A]">{n.hora}</span>
                  </div>
                  <p className="text-[#66758A] mt-0.5">{n.corpo}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Card 1: Previsão do Tempo • INMET / JF */}
      <PrevisaoInmet regiaoSelecionada={regiaoSelecionada} />

      {/* Card 2: Região Monitorada + Ocorrências */}
      <section className="bg-white border border-slate-200/90 rounded-[20px] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wide text-[#0B1F4D]">Região Monitorada</span>
          <span className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full ${nivelSeguranca.corBadge}`}>
            {ativasNaRegiao > 0 ? <AlertTriangle size={13} /> : <CheckCircle2 size={13} />}
            {nivelSeguranca.nivel}
          </span>
        </div>

        {/* Seletor de Região com alvo de toque 48px */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setAbrirRegioes(!abrirRegioes)}
            className="w-full min-h-[50px] flex items-center justify-between gap-2 bg-[#EAF3FF]/60 active:bg-[#EAF3FF] border border-blue-200/80 rounded-[14px] px-3.5 py-2.5 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <MapPin size={18} className="text-[#155EEF] shrink-0" />
              <span className="text-sm font-extrabold text-[#17243B] truncate">{regiaoSelecionada}</span>
            </div>
            <ChevronDown size={18} className={`text-[#66758A] shrink-0 transition-transform ${abrirRegioes ? 'rotate-180' : ''}`} />
          </button>

          {abrirRegioes && (
            <div className="mt-1.5 bg-white border border-slate-200 rounded-[16px] shadow-lg overflow-hidden divide-y divide-slate-100">
              {REGIOES_JF.map((reg) => (
                <button
                  key={reg.nome}
                  type="button"
                  onClick={() => { setRegiaoSelecionada(reg.nome); setAbrirRegioes(false); }}
                  className={`w-full min-h-[48px] text-left px-4 py-3 text-xs font-bold flex items-center justify-between cursor-pointer ${regiaoSelecionada === reg.nome ? 'bg-[#EAF3FF] text-[#155EEF]' : 'text-[#17243B] active:bg-slate-50'}`}
                >
                  <span>{reg.nome}</span>
                  {regiaoSelecionada === reg.nome && <span className="w-2 h-2 rounded-full bg-[#155EEF]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-50 border border-slate-200/70 rounded-[14px] p-3.5 space-y-1">
          <p className="text-xs font-medium text-[#17243B] leading-relaxed">{nivelSeguranca.texto}</p>
          <p className="text-[11px] text-[#66758A]">
            <strong className="text-[#17243B]">Pontos de atenção:</strong> {infoRegiaoAtual.pontosCriticos}
          </p>
        </div>

        {/* Filtros Mobile em 1 Coluna */}
        <div className="pt-2 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#17243B]">Ocorrências na região</h3>
            <span className="text-[11px] font-bold bg-[#EAF3FF] text-[#155EEF] px-2.5 py-1 rounded-full">
              {relatosFiltrados.length} {relatosFiltrados.length === 1 ? 'registro' : 'registros'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-3.5 text-[#66758A]" />
              <input
                type="text"
                value={buscaTexto}
                onChange={(e) => setBuscaTexto(e.target.value)}
                placeholder="Buscar rua, bairro ou tipo..."
                className="w-full h-[46px] pl-10 pr-3 rounded-[12px] border border-slate-200 bg-slate-50 text-sm text-[#17243B] focus:bg-white focus:border-[#155EEF] focus:outline-none"
              />
            </div>
            <div className="relative">
              <Calendar size={16} className="absolute left-3.5 top-3.5 text-[#66758A]" />
              <input
                type="date"
                value={dataFiltro}
                onChange={(e) => setDataFiltro(e.target.value)}
                className="w-full h-[46px] pl-10 pr-3 rounded-[12px] border border-slate-200 bg-slate-50 text-sm text-[#17243B] focus:bg-white focus:border-[#155EEF] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Lista de Ocorrências */}
        <div className="space-y-2.5">
                    {relatosFiltrados.length === 0 ? (
            <div className="text-center py-6 px-4 bg-[#EAF3FF]/50 border border-dashed border-blue-200 rounded-[16px] space-y-2">
              <ShieldAlert size={24} className="mx-auto text-[#155EEF]" />
              <p className="text-xs font-bold text-[#17243B]">Nenhuma ocorrência encontrada nesta região.</p>
              <p className="text-[11px] text-[#66758A]">Viu alagamento, queda de árvore ou via interditada? Registre para alertar outros moradores.</p>
            </div>
          ) : (
            relatosFiltrados.map((item) => {
              const ehAutor = usuario?.contato && item.autorContato && String(usuario.contato).trim() === String(item.autorContato).trim();
              const statusCor =
                item.status === 'Finalizada'
                  ? 'bg-[#159B67]/15 text-[#159B67]'
                  : item.status === 'Em andamento'
                  ? 'bg-[#155EEF]/15 text-[#155EEF]'
                  : 'bg-[#F28C28]/15 text-[#C2650E]';

              return (
                <div key={item.id} className="border border-slate-200 rounded-[16px] p-3.5 space-y-2.5 bg-white">
                  <button
                    type="button"
                    onClick={() => { setRelatoAtivo(item); setAba('mapa'); }}
                    className="w-full text-left flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-[12px] bg-[#EAF3FF] flex items-center justify-center shrink-0 mt-0.5">
                        {renderIcone ? renderIcone(item.tipo, 19) : <AlertTriangle size={19} className="text-[#155EEF]" />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-extrabold text-[#17243B]">{item.titulo || item.tipo}</span>
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${statusCor}`}>
                            {item.status || 'Ativa'}
                          </span>
                        </div>
                        <p className="text-xs text-[#66758A] truncate mt-0.5">{item.endereco || item.local || item.regiao}</p>
                        <span className="text-[11px] text-[#66758A] block mt-0.5">
                          {item.hora || 'Hoje'} {item.autorNome ? `• por ${item.autorNome}` : ''}
                        </span>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-[#66758A] shrink-0" />
                  </button>

                  {ehAutor && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => alterarStatusRelato && alterarStatusRelato(item.id, 'Em andamento')}
                        className="h-9 text-[11px] font-bold px-3 rounded-[10px] bg-[#EAF3FF] text-[#155EEF] cursor-pointer"
                      >
                        Em andamento
                      </button>
                      <button
                        type="button"
                        onClick={() => alterarStatusRelato && alterarStatusRelato(item.id, 'Finalizada')}
                        className="h-9 text-[11px] font-bold px-3 rounded-[10px] bg-[#159B67]/15 text-[#159B67] cursor-pointer"
                      >
                        Finalizada
                      </button>
                      <button
                        type="button"
                        onClick={() => excluirRelato && excluirRelato(item.id)}
                        className="ml-auto h-9 text-[11px] font-bold px-3 rounded-[10px] bg-[#E5484D]/12 text-[#E5484D] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={13} /> Excluir
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      <button
        type="button"
        onClick={() => setAba('relatar')}
        className="w-full h-[52px] rounded-[14px] bg-[#155EEF] active:bg-blue-700 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
      >
        <PenTool size={18} /> Relatar ocorrência em Juiz de Fora
      </button>
    </div>
  );
}

