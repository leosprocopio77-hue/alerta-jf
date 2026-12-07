import React, { useState } from 'react';
import { Shield, Bell, ChevronDown, CloudRain, AlertTriangle, PenTool, Droplets, Clock, X, CheckCircle2, ShieldCheck, Calendar } from 'lucide-react';

export default function Inicio({ regiaoSelecionada, setRegiaoSelecionada, clima, relatos, setAba, setRelatoAtivo, renderIcone }) {
  const [abrirClima, setAbrirClima] = useState(false);
  const [dataFiltro, setDataFiltro] = useState('');

  const handleDataChange = (e) => {
    const apenasNumeros = e.target.value.replace(/\D/g, '').slice(0, 8);
    let formatado = apenasNumeros;
    if (apenasNumeros.length > 2) {
      formatado = `${apenasNumeros.slice(0, 2)}/${apenasNumeros.slice(2)}`;
    }
    if (apenasNumeros.length > 4) {
      formatado = `${apenasNumeros.slice(0, 2)}/${apenasNumeros.slice(2, 4)}/${apenasNumeros.slice(4)}`;
    }
    setDataFiltro(formatado);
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
            <span className="text-2xl font-bold">&rsaquo;</span>
          </div>

          {todosAtivos.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-amber-500 text-white p-2.5 rounded-xl"><AlertTriangle size={24} /></div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base md:text-lg">
                    {todosAtivos.length} {todosAtivos.length === 1 ? 'ocorrência ativa' : 'ocorrências ativas'} em JF
                  </h3>
                  <p className="text-xs md:text-sm text-slate-600">Monitoramento preventivo em andamento</p>
                </div>
              </div>
              <button onClick={() => setAba('mapa')} className="mt-3 w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-sm py-2.5 rounded-xl cursor-pointer">
                Ver detalhes no mapa
              </button>
            </div>
          )}

          {todosAtivos.length === 0 && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-600 text-white p-2.5 rounded-xl"><ShieldCheck size={24} /></div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base md:text-lg">Nenhuma ocorrência ativa em Juiz de Fora no momento</h3>
                  <p className="text-xs md:text-sm text-emerald-800">Situação normal nos bairros monitorados</p>
                </div>
              </div>
              <button onClick={() => setAba('mapa')} className="mt-3 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer">
                Abrir mapa da cidade
              </button>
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
              <div className="bg-blue-50 p-3 rounded-xl">
                <p className="text-[11px] text-slate-500">Temperatura</p>
                <p className="text-lg font-extrabold text-blue-950">{clima.temp}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-xl">
                <p className="text-[11px] text-slate-500">Chance de chuva</p>
                <p className="text-lg font-extrabold text-blue-700">{clima.probChuva}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-xl">
                <p className="text-[11px] text-slate-500">Volume atual</p>
                <p className="text-lg font-extrabold text-blue-950">{clima.volume}</p>
              </div>
            </div>

            {clima.proximasHoras && clima.proximasHoras.length > 0 && (
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">Próximas horas em Juiz de Fora:</p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {clima.proximasHoras.map((h, i) => (
                    <div key={i} className="border border-slate-200 rounded-xl p-2.5 text-center bg-slate-50">
                      <p className="text-xs font-bold text-slate-700">{h.hora}</p>
                      <p className="text-sm font-extrabold text-blue-900 my-1">{h.temp}°C</p>
                      <p className="text-[11px] text-blue-600 font-semibold flex items-center justify-center gap-0.5">
                        <Droplets size={11} /> {h.prob}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(!clima.proximasHoras || clima.proximasHoras.length === 0) && (
              <p className="text-xs text-slate-500 text-center py-2">
                A previsão hora a hora carrega automaticamente ao abrir no celular ou em rede sem bloqueio.
              </p>
            )}
          </div>
        )}

        <div>
          <button onClick={() => setAba('relatar')} className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-left shadow-sm hover:border-blue-400 transition cursor-pointer flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <PenTool size={20} />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-sm md:text-base">Relatar ocorrência &rsaquo;</p>
              <p className="text-xs text-slate-500 mt-0.5">Ajude a sua comunidade informando pontos de alagamento ou risco</p>
            </div>
          </button>
</div>
        <div className="space-y-3">
