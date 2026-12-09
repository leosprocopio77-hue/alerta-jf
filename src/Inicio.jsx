 import React, { useState, useEffect, useRef } from 'react';
import {
  Shield, MapPin, ChevronDown, Bell, Search, Calendar, PenTool, Map as MapIcon,
  ShieldAlert, AlertTriangle, ChevronRight, Trash2, CheckCircle2, X
} from 'lucide-react';
import PrevisaoInmet from './PrevisaoInmet';

const REGIOES_JF = [
  { nome: 'Juiz de Fora • Toda a Cidade', pontos: 'Av. Rio Branco, Av. Getúlio Vargas, Mariano Procópio, Mergulhão e encostas.' },
  { nome: 'Juiz de Fora • Centro', pontos: 'Av. Rio Branco, Av. Getúlio Vargas, Rua Halfeld e Mergulhão.' },
  { nome: 'Juiz de Fora • São Pedro', pontos: 'Av. Presidente Costa e Silva, Rua José Lourenço e encostas do entorno.' },
  { nome: 'Juiz de Fora • Benfica', pontos: 'Av. Juscelino Kubitschek, Ponte Preta e trechos próximos ao Rio Paraibuna.' },
  { nome: 'Juiz de Fora • Zona Sul', pontos: 'Av. Deusdedith Salgado, Cascatinha, Santa Luzia e encostas.' },
  { nome: 'Juiz de Fora • Zona Leste', pontos: 'Bairu, Manoel Honório, Linhares e vias de acesso ao Vitorino Braga.' },
];

export default function Inicio({
  usuario, regiaoSelecionada, setRegiaoSelecionada, relatos = [],
  setAba, setRelatoAtivo, renderIcone, alterarStatusRelato, excluirRelato,
}) {
  const [abrirRegioes, setAbrirRegioes] = useState(false);
  const [buscaTexto, setBuscaTexto] = useState('');
  const [dataFiltro, setDataFiltro] = useState('');
  const [abrirNotif, setAbrirNotif] = useState(false);
  const [notifAtiva, setNotifAtiva] = useState(() => typeof Notification !== 'undefined' && Notification.permission === 'granted');
  const [escopoNotif, setEscopoNotif] = useState(() => localStorage.getItem('alertajf_notif_escopo') || 'regiao');
  const [historicoAlertas, setHistoricoAlertas] = useState(() => {
    try { return JSON.parse(localStorage.getItem('alertajf_historico_alertas') || '[]'); } catch { return []; }
  });
  const [naoLidas, setNaoLidas] = useState(0);
  const idsNotificados = useRef(new Set(relatos.map((r) => r.id)));

  useEffect(() => {
    const novos = relatos.filter((r) => r.id && !idsNotificados.current.has(r.id));
    if (!novos.length) return;
    novos.forEach((r) => {
      idsNotificados.current.add(r.id);
      const naRegiao = regiaoSelecionada === 'Juiz de Fora • Toda a Cidade' || r.regiao === regiaoSelecionada;
      if (escopoNotif === 'todas' || naRegiao) {
        const reg = { id: r.id, titulo: `Ocorrência: ${r.titulo || r.tipo}`, corpo: r.endereco || r.local || 'Juiz de Fora', hora: r.hora || 'Agora' };
        setHistoricoAlertas((prev) => {
          const lista = [reg, ...prev].slice(0, 15);
          try { localStorage.setItem('alertajf_historico_alertas', JSON.stringify(lista)); } catch {}
          return lista;
        });
        setNaoLidas((n) => n + 1);
      }
    });
  }, [relatos]);

  const ativarNotificacoes = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setNotifAtiva(perm === 'granted');
  };

  const infoRegiao = REGIOES_JF.find((r) => r.nome === regiaoSelecionada) || REGIOES_JF[0];
  const relatosFiltrados = relatos.filter((item) => {
    const okReg = regiaoSelecionada === 'Juiz de Fora • Toda a Cidade' || item.regiao === regiaoSelecionada;
    const t = buscaTexto.trim().toLowerCase();
    const okTxt = !t || [item.titulo, item.tipo, item.endereco, item.local].some((v) => String(v || '').toLowerCase().includes(t));
    const okDat = !dataFiltro || String(item.dataIso || '').startsWith(dataFiltro);
    return okReg && okTxt && okDat;
  });

  const ativas = relatosFiltrados.filter((r) => r.status !== 'Finalizada').length;
  const statusRegiao =
    ativas >= 3 ? { nivel: 'Emergência', badge: 'bg-[#E5484D]/15 text-[#E5484D] border border-[#E5484D]/30', msg: 'Múltiplas ocorrências ativas nesta região. Evite deslocamentos desnecessários.' }
    : ativas === 2 ? { nivel: 'Alerta', badge: 'bg-[#F28C28]/15 text-[#C2650E] border border-[#F28C28]/40', msg: 'Ocorrências em andamento registradas na região. Verifique rotas alternativas.' }
    : ativas === 1 ? { nivel: 'Atenção', badge: 'bg-[#F2B544]/20 text-[#9A6700] border border-[#F2B544]/50', msg: 'Há 1 ocorrência monitorada nesta região. Acompanhe os detalhes abaixo.' }
    : { nivel: 'Normalidade', badge: 'bg-[#159B67]/15 text-[#159B67] border border-[#159B67]/30', msg: 'Nenhuma ocorrência ativa registrada pela comunidade nesta região.' };

  const nomeCurto = String(usuario?.nome || 'Morador').split(' ')[0];

  return (
    <div className="w-full max-w-3xl mx-auto px-3.5 sm:px-6 pt-3 pb-28 space-y-4 overflow-x-hidden">
      <header className="bg-gradient-to-r from-[#0B1F4D] to-[#122D6E] text-white rounded-[20px] p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-[12px] bg-[#155EEF] flex items-center justify-center shrink-0">
              <Shield size={20} className="fill-[#16C7E8] text-white" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-[#16C7E8] block truncate">Olá, {nomeCurto} • Juiz de Fora</span>
              <h1 className="text-base font-extrabold tracking-tight">AlertaJF</h1>
            </div>
          </div>
          <button type="button" aria-label="Notificações" onClick={() => { setAbrirNotif(!abrirNotif); setNaoLidas(0); }} className="relative w-11 h-11 rounded-[12px] bg-white/10 active:bg-white/20 flex items-center justify-center text-white shrink-0 cursor-pointer">
            <Bell size={20} />
            {naoLidas > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#E5484D] text-white text-[10px] font-extrabold flex items-center justify-center">{naoLidas}</span>}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mt-3.5 pt-3.5 border-t border-white/10">
          <button type="button" onClick={() => setAba('mapa')} className="h-[48px] rounded-[12px] bg-white/12 active:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer">
            <MapIcon size={17} className="text-[#16C7E8]" /><span>Ver Mapa</span>
          </button>
          <button type="button" onClick={() => setAba('relatar')} className="h-[48px] rounded-[12px] bg-[#155EEF] active:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer">
            <PenTool size={17} /><span>Relatar Agora</span>
          </button>
        </div>
      </header>

      {abrirNotif && (
        <div className="bg-white border border-slate-200 rounded-[20px] p-4 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#17243B]">Notificações e Alertas</span>
            <button type="button" onClick={() => setAbrirNotif(false)} className="w-9 h-9 rounded-lg flex items-center justify-center text-[#66758A] cursor-pointer"><X size={18} /></button>
          </div>
          {!notifAtiva && <button type="button" onClick={ativarNotificacoes} className="w-full h-[46px] rounded-[12px] bg-[#155EEF] text-white text-xs font-bold cursor-pointer">Ativar avisos no celular</button>}
          <div className="flex gap-2">
            <button type="button" onClick={() => { setEscopoNotif('regiao'); localStorage.setItem('alertajf_notif_escopo', 'regiao'); }} className={`flex-1 h-[42px] rounded-[10px] text-xs font-bold border cursor-pointer ${escopoNotif === 'regiao' ? 'bg-[#EAF3FF] border-[#155EEF] text-[#155EEF]' : 'border-slate-200 text-[#66758A]'}`}>Só minha região</button>
            <button type="button" onClick={() => { setEscopoNotif('todas'); localStorage.setItem('alertajf_notif_escopo', 'todas'); }} className={`flex-1 h-[42px] rounded-[10px] text-xs font-bold border cursor-pointer ${escopoNotif === 'todas' ? 'bg-[#EAF3FF] border-[#155EEF] text-[#155EEF]' : 'border-slate-200 text-[#66758A]'}`}>Toda Juiz de Fora</button>
          </div>
          {historicoAlertas.length === 0 ? <p className="text-xs text-[#66758A] text-center py-2">Nenhuma notificação recente.</p> : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {historicoAlertas.map((n, i) => (
                <div key={`${n.id}-${i}`} className="bg-[#EAF3FF]/60 rounded-[12px] p-2.5 text-xs">
                  <div className="flex justify-between gap-2"><span className="font-bold text-[#0B1F4D]">{n.titulo}</span><span className="text-[10px] text-[#66758A]">{n.hora}</span></div>
                  <p className="text-[#66758A] mt-0.5">{n.corpo}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <PrevisaoInmet regiaoSelecionada={regiaoSelecionada} />

      <section className="bg-white border border-slate-200/90 rounded-[20px] p-4 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wide text-[#0B1F4D]">Região Monitorada</span>
          <span className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full ${statusRegiao.badge}`}>
            {ativas > 0 ? <AlertTriangle size={13} /> : <CheckCircle2 size={13} />}{statusRegiao.nivel}
          </span>
        </div>

        <div>
                    <button type="button" onClick={() => setAbrirRegioes(!abrirRegioes)} className="w-full min-h-[50px] flex items-center justify-between gap-2 bg-[#EAF3FF]/60 border border-blue-200/80 rounded-[14px] px-3.5 py-2.5 text-left cursor-pointer">
            <div className="flex items-center gap-2.5 min-w-0">
              <MapPin size={18} className="text-[#155EEF] shrink-0" />
              <span className="text-sm font-extrabold text-[#17243B] truncate">{regiaoSelecionada}</span>
            </div>
            <ChevronDown size={18} className={`text-[#66758A] shrink-0 transition-transform ${abrirRegioes ? 'rotate-180' : ''}`} />
          </button>

          {abrirRegioes && (
            <div className="mt-1.5 bg-white border border-slate-200 rounded-[16px] shadow-lg overflow-hidden divide-y divide-slate-100">
              {REGIOES_JF.map((reg) => (
                <button key={reg.nome} type="button" onClick={() => { setRegiaoSelecionada(reg.nome); setAbrirRegioes(false); }} className={`w-full min-h-[48px] text-left px-4 py-3 text-xs font-bold flex items-center justify-between cursor-pointer ${regiaoSelecionada === reg.nome ? 'bg-[#EAF3FF] text-[#155EEF]' : 'text-[#17243B]'}`}>
                  <span>{reg.nome}</span>
                  {regiaoSelecionada === reg.nome && <span className="w-2 h-2 rounded-full bg-[#155EEF]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-50 border border-slate-200/70 rounded-[14px] p-3.5 space-y-1">
          <p className="text-xs font-medium text-[#17243B] leading-relaxed">{statusRegiao.msg}</p>
          <p className="text-[11px] text-[#66758A]"><strong className="text-[#17243B]">Pontos de atenção:</strong> {infoRegiao.pontos}</p>
        </div>
            <div className="relative">
              <Calendar size={16} className="absolute left-3.5 top-3.5 text-[#66758A]" />
              <input type="date" value={dataFiltro} onChange={(e) => setDataFiltro(e.target.value)} className="w-full h-[46px] pl-10 pr-3 rounded-[12px] border border-slate-200 bg-slate-50 text-sm text-[#17243B] focus:bg-white focus:border-[#155EEF] focus:outline-none" />
            </div>
          </div>
        </div>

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
              const statusCor = item.status === 'Finalizada' ? 'bg-[#159B67]/15 text-[#159B67]' : item.status === 'Em andamento' ? 'bg-[#155EEF]/15 text-[#155EEF]' : 'bg-[#F28C28]/15 text-[#C2650E]';
              return (
                <div key={item.id} className="border border-slate-200 rounded-[16px] p-3.5 space-y-2.5 bg-white">
                  <button type="button" onClick={() => { setRelatoAtivo(item); setAba('mapa'); }} className="w-full text-left flex items-center justify-between gap-3 cursor-pointer">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-[12px] bg-[#EAF3FF] flex items-center justify-center shrink-0 mt-0.5">
                        {renderIcone ? renderIcone(item.tipo, 19) : <AlertTriangle size={19} className="text-[#155EEF]" />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-extrabold text-[#17243B]">{item.titulo || item.tipo}</span>
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${statusCor}`}>{item.status || 'Ativa'}</span>
                        </div>
                        <p className="text-xs text-[#66758A] truncate mt-0.5">{item.endereco || item.local || item.regiao}</p>
                        <span className="text-[11px] text-[#66758A] block mt-0.5">{item.hora || 'Hoje'} {item.autorNome ? `• por ${item.autorNome}` : ''}</span>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-[#66758A] shrink-0" />
                  </button>
                  {ehAutor && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                      <button type="button" onClick={() => alterarStatusRelato && alterarStatusRelato(item.id, 'Em andamento')} className="h-9 text-[11px] font-bold px-3 rounded-[10px] bg-[#EAF3FF] text-[#155EEF] cursor-pointer">Em andamento</button>
                      <button type="button" onClick={() => alterarStatusRelato && alterarStatusRelato(item.id, 'Finalizada')} className="h-9 text-[11px] font-bold px-3 rounded-[10px] bg-[#159B67]/15 text-[#159B67] cursor-pointer">Finalizada</button>
                      <button type="button" onClick={() => excluirRelato && excluirRelato(item.id)} className="ml-auto h-9 text-[11px] font-bold px-3 rounded-[10px] bg-[#E5484D]/12 text-[#E5484D] inline-flex items-center gap-1 cursor-pointer"><Trash2 size={13} /> Excluir</button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      <button type="button" onClick={() => setAba('relatar')} className="w-full h-[52px] rounded-[14px] bg-[#155EEF] active:bg-blue-700 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer">
        <PenTool size={18} /> Relatar ocorrência em Juiz de Fora
      </button>
    </div>
  );
}
