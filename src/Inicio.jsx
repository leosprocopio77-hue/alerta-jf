 import React, { useState } from 'react';
import { Shield, ShieldAlert, Bell, ChevronDown, CloudRain, AlertTriangle, PenTool, Droplets, Clock, X, CheckCircle2, ShieldCheck, Calendar, ChevronRight, Trash2 } from 'lucide-react';

export default function Inicio({ regiaoSelecionada, setRegiaoSelecionada, clima, relatos, setAba, setRelatoAtivo, renderIcone, excluirRelato }) {
  const [abrirClima, setAbrirClima] = useState(false);
  const [dataFiltro, setDataFiltro] = useState('');

  const handleDataChange = (e) => {
    const nums = e.target.value.replace(/\D/g, '').slice(0, 8);
    let fmt = nums;
    if (nums.length > 2) fmt = `${nums.slice(0, 2)}/${nums.slice(2)}`;
    if (nums.length > 4) fmt = `${nums.slice(0, 2)}/${nums.slice(2, 4)}/${nums.slice(4)}`;
    setDataFiltro(fmt);
  };

  const filtrarPorData = (lista) => {
    if (!dataFiltro) return lista;
    return lista.filter((r) => {
      if (r.data) return r.data.includes(dataFiltro);
      const hoje = new Date();
      const hojeBr = `${String(hoje.getDate()).padStart(2, '0')}/${String(hoje.getMonth() + 1).padStart(2, '0')}/${hoje.getFullYear()}`;
      return hojeBr.includes(dataFiltro);
    });
  };

  const todosAtivos = relatos.filter((r) => !r.status?.startsWith('Finalizado') && !r.status?.startsWith('Encerrado'));
  const ativos = filtrarPorData(todosAtivos);
  const encerrados = filtrarPorData(relatos.filter((r) => r.status?.startsWith('Finalizado') || r.status?.startsWith('Encerrado')));

  const volumeNum = parseFloat(String(clima.volume || '0').replace(',', '.')) || 0;
  const probNum = parseInt(String(clima.probChuva || '0').replace(/\D/g, ''), 10) || 0;

  let defesaCivil = {
    nivel: 'Estágio de Normalidade',
    corCard: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    corBadge: 'bg-emerald-600 text-white',
    corBotao: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    texto: 'Sem previsão de chuvas fortes. Áreas de encosta e margens do Rio Paraibuna em monitoramento de rotina.'
  };

  if (volumeNum >= 25 || (volumeNum >= 15 && probNum >= 85)) {
    defesaCivil = {
      nivel: 'Alerta Máximo • Risco Severo',
      corCard: 'bg-red-50 border-red-300 text-red-950',
      corBadge: 'bg-red-600 text-white',
      corBotao: 'bg-red-600 hover:bg-red-700 text-white',
      texto: 'Chuva intensa em JF. Evite Av. Brasil, Mergulhão e encostas (Santa Rita, Dom Bosco, Linhares). Emergência: 199.'
    };
  } else if (volumeNum >= 10 || probNum >= 75) {
    defesaCivil = {
      nivel: 'Estágio de Atenção • Chuva Forte',
      corCard: 'bg-orange-50 border-orange-300 text-orange-950',
      corBadge: 'bg-orange-600 text-white',
      corBotao: 'bg-orange-600 hover:bg-orange-700 text-white',
      texto: 'Alto índice pluviométrico previsto. Risco de alagamento pontual e enxurrada nas áreas críticas.'
    };
  } else if (volumeNum >= 2 || probNum >= 50) {
    defesaCivil = {
      nivel: 'Estágio de Observação',
      corCard: 'bg-amber-50 border-amber-300 text-amber-950',
      corBadge: 'bg-amber-500 text-slate-950',
      corBotao: 'bg-amber-500 hover:bg-amber-600 text-slate-950',
      texto: 'Pancadas de chuva previstas para Juiz de Fora. Acompanhe os pontos de atenção no mapa da cidade.'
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
        <Bell size={22} className="text-slate-700" />
      </header>

      <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="hidden md:block text-2xl font-extrabold text-blue-950">Painel de Monitoramento • Juiz de Fora</h1>
            <p className="hidden md:block text-sm text-slate-500">Acompanhe condições climáticas e relatos reais da comunidade</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between shadow-sm md:w-72">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
              <select value={regiaoSelecionada} onChange={(e) => setRegiaoSelecionada(e.target.value)} className="bg-transparent font-semibold text-slate-800 focus:outline-none">
                <option>Juiz de Fora • Centro</option>
                <option>Juiz de Fora • São Pedro</option>
                <option>Juiz de Fora • Benfica</option>
                <option>Juiz de Fora • Zona Sul</option>
                <option>Juiz de Fora • Zona Leste</option>
              </select>
            </div>
            <ChevronDown size={18} className="text-slate-400" />
          </div>
        </div>

        <div className={`border rounded-2xl p-4 md:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 ${defesaCivil.corCard}`}>
          <div className="flex items-start gap-3.5">
            <div className={`p-2.5 rounded-xl shrink-0 ${defesaCivil.corBadge}`}>
              <ShieldAlert size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-75">Defesa Civil • Juiz de Fora (199)</span>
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

          {todosAtivos.length > 0 ? (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-amber-500 text-white p-2.5 rounded-xl"><AlertTriangle size={24} /></div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base md:text-lg">{todosAtivos.length} {todosAtivos.length === 1 ? 'ocorrência ativa' : 'ocorrências ativas'} em JF</h3>
                  <p className="text-xs md:text-sm text-slate-600">Monitoramento preventivo em andamento</p>
                </div>
              </div>
              <button onClick={() => setAba('mapa')} className="mt-3 w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-sm py-2.5 rounded-xl cursor-pointer">Ver detalhes no mapa</button>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-600 text-white p-2.5 rounded-xl"><ShieldCheck size={24} /></div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base md:text-lg">Nenhuma ocorrência ativa em Juiz de Fora no momento</h3>
                  <p className="text-xs md:text-sm text-emerald-800">Situação normal nos bairros monitorados</p>
                </div>
              </div>
              <button onClick={() => setAba('mapa')} className="mt-3 w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-sm py-2.5 rounded-xl cursor-pointer">Ver detalhes no mapa</button>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-600 text-white p-2.5 rounded-xl"><ShieldCheck size={24} /></div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base md:text-lg">Nenhuma ocorrência ativa em Juiz de Fora no momento</h3>
                  <p className="text-xs md:text-sm text-emerald-800">Situação normal nos bairros monitorados</p>
                </div>
              </div>
              <button onClick={() => setAba('mapa')} className="mt-3 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer">Abrir mapa da cidade</button>
            </div>
          )}
        </div>

        {abrirClima && (
          <div className="bg-white border border-blue-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-blue-950 text-base">Previsão Meteorológica • Juiz de Fora</h3>
                <p className="text-xs text-slate-500">Fonte: Open-Meteo (atualização automática)</p>
              </div>
              <button onClick={() => setAbrirClima(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X size={20} /></button>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-blue-50 p-3 rounded-xl"><p className="text-[11px] text-slate-500">Temperatura</p><p className="text-lg font-extrabold text-blue-950">{clima.temp}</p></div>
              <div className="bg-blue-50 p-3 rounded-xl"><p className="text-[11px] text-slate-500">Chance de chuva</p><p className="text-lg font-extrabold text-blue-700">{clima.probChuva}</p></div>
              <div className="bg-blue-50 p-3 rounded-xl"><p className="text-[11px] text-slate-500">Volume atual</p><p className="text-lg font-extrabold text-blue-950">{clima.volume}</p></div>
            </div>
            {clima.proximasHoras && clima.proximasHoras.length > 0 ? (
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">Próximas horas em Juiz de Fora:</p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {clima.proximasHoras.map((h, i) => (
                    <div key={i} className="border border-slate-200 rounded-xl p-2.5 text-center bg-slate-50">
                      <p className="text-xs font-bold text-slate-700">{h.hora}</p>
                      <p className="text-sm font-extrabold text-blue-900 my-1">{h.temp}°C</p>
                      <p className="text-[11px] text-blue-600 font-semibold flex items-center justify-center gap-0.5"><Droplets size={11} /> {h.prob}%</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center py-2">A previsão hora a hora carrega automaticamente ao abrir no celular ou em rede sem bloqueio.</p>
            )}
          </div>
        )}          
       <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0"><PenTool size={20} /></div>
            <div>
              <p className="font-bold text-slate-900 text-sm md:text-base">Relatar ocorrência</p>
              <p className="text-xs text-slate-500 mt-0.5">Ajude a sua comunidade informando pontos de alagamento ou risco</p>
            </div>
          </div>
          <ChevronRight size={20} className="text-slate-400" />
        </button>

        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900 text-base md:text-lg flex items-center gap-2">
              <Clock size={18} className="text-amber-600" /> Ocorrências em andamento ({ativos.length})
            </h3>
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm self-start sm:self-auto">
              <Calendar size={15} className="text-blue-600 shrink-0" />
              <span className="text-xs font-semibold text-slate-600">Data:</span>
              <input type="text" inputMode="numeric" placeholder="dd/mm/aaaa" maxLength={10} value={dataFiltro} onChange={handleDataChange} className="w-24 text-xs font-bold text-slate-800 bg-transparent focus:outline-none placeholder:text-slate-400 placeholder:font-normal" />
              {dataFiltro && <button onClick={() => setDataFiltro('')} className="text-[11px] font-bold text-red-600 hover:underline ml-1 cursor-pointer">Limpar</button>}
            </div>
          </div>

          {ativos.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm text-slate-500">
              {dataFiltro ? `Nenhuma ocorrência ativa encontrada para ${dataFiltro}.` : 'Nenhuma ocorrência ativa registrada no momento. Se notar algum ponto de risco, toque em Relatar ocorrência.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ativos.map((item) => (
                <div key={item.id} onClick={() => { setRelatoAtivo(item); setAba('mapa'); }} className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center justify-between shadow-sm hover:border-blue-300 cursor-pointer gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">{renderIcone(item.tipo, 18)}</div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 text-sm truncate">{item.titulo} • {item.local}</p>
                      <p className="text-xs text-slate-500">{item.data ? `${item.data} • ` : ''}Início: {item.hora} • <span className="text-amber-700 font-semibold">{item.status}</span></p>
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
              ))}
            </div>
          )}
        </div>

        {encerrados.length > 0 && (
          <div>
            <h3 className="font-bold text-slate-600 text-sm md:text-base mb-2.5 flex items-center gap-2">
              <CheckCircle2 size={17} className="text-emerald-600" /> Normalizadas recentemente ({encerrados.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {encerrados.length > 0 && (
          <div>
            <h3 className="font-bold text-slate-600 text-sm md:text-base mb-2.5 flex items-center gap-2">
              <CheckCircle2 size={17} className="text-emerald-600" /> Normalizadas recentemente ({encerrados.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {encerrados.length > 0 && (
          <div>
            <h3 className="font-bold text-slate-600 text-sm md:text-base mb-2.5 flex items-center gap-2">
              <CheckCircle2 size={17} className="text-emerald-600" /> Normalizadas recentemente ({encerrados.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
                    <p className="text-[11px] text-emerald-700 font-semibold">{item.data ? `${item.data} • ` : ''}Início: {item.hora} | {item.status}</p>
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
