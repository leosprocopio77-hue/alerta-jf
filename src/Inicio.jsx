import React from 'react';
import { Shield, Bell, ChevronDown, CloudRain, AlertTriangle, Map as MapIcon, PenTool } from 'lucide-react';

export default function Inicio({ regiaoSelecionada, setRegiaoSelecionada, clima, relatos, setAba, setRelatoAtivo, renderIcone }) {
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
            <p className="hidden md:block text-sm text-slate-500">Acompanhe condições climáticas e relatos da comunidade</p>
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

        {/* Grade de Cards Principais: 1 coluna no celular, 2 colunas no Tablet/PC */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div onClick={() => setAba('mapa')} className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-5 text-white shadow-md flex items-center justify-between cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-3.5 rounded-xl"><CloudRain size={34} /></div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-lg md:text-xl">Previsão de chuva</h2>
                  <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-semibold">{clima.temp}</span>
                </div>
                <p className="text-xs md:text-sm text-blue-100 mt-1">{clima.desc}</p>
              </div>
            </div>
            <span className="text-2xl font-bold">&rsaquo;</span>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-amber-500 text-white p-2.5 rounded-xl"><AlertTriangle size={24} /></div>
              <div>
                <h3 className="font-bold text-slate-900 text-base md:text-lg">Atenção na sua região</h3>
                <p className="text-xs md:text-sm text-slate-600">Monitoramento preventivo em áreas de risco</p>
              </div>
            </div>
            <button onClick={() => setAba('mapa')} className="mt-3 w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-sm py-2.5 rounded-xl cursor-pointer">
              Ver detalhes no mapa
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:gap-4">
          <button onClick={() => setAba('mapa')} className="bg-white border border-slate-200 rounded-2xl p-4 text-left shadow-sm hover:border-blue-400 transition cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center mb-2.5"><MapIcon size={20} /></div>
            <p className="font-bold text-slate-900 text-sm md:text-base">Ver mapa &rsaquo;</p>
            <p className="text-xs text-slate-500 mt-0.5">Acompanhe avisos e relatos na cidade</p>
          </button>
          <button onClick={() => setAba('relatar')} className="bg-white border border-slate-200 rounded-2xl p-4 text-left shadow-sm hover:border-blue-400 transition cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center mb-2.5"><PenTool size={20} /></div>
            <p className="font-bold text-slate-900 text-sm md:text-base">Relatar ocorrência &rsaquo;</p>
            <p className="text-xs text-slate-500 mt-0.5">Ajude a sua comunidade</p>
          </button>
        </div>

        <div>
          <h3 className="font-bold text-slate-900 text-base md:text-lg mb-3">Últimas atualizações</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {relatos.map((item) => (
              <div key={item.id} onClick={() => { setRelatoAtivo(item); setAba('mapa'); }} className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center justify-between shadow-sm hover:border-blue-300 cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">{renderIcone(item.tipo, 18)}</div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{item.titulo} • {item.local}</p>
                    <p className="text-xs text-slate-400">{item.hora}</p>
                  </div>
                </div>
                <span className="text-slate-400 font-bold">&rsaquo;</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
