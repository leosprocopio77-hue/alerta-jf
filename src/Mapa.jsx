import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { CheckCircle2, ShieldAlert, AlertTriangle, MessageSquare } from 'lucide-react';

const criarIconeMapa = (tipo, encerrado) => {
  if (encerrado) {
    return L.divIcon({
      className: '',
      html: `<div style="width:32px;height:32px;border-radius:9999px;background:#10b981;border:3px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:bold;font-size:14px;">✓</div>`,
      iconSize:,
      iconAnchor:,
    });
  }

  let cor = '#2563eb'; // Azul (Alagamento / Chuva)
  let simbolo = '💧';

  if (tipo === 'Via interditada') {
    cor = '#dc2626'; // Vermelho
    simbolo = '⛔';
  } else if (tipo === 'Deslizamento') {
    cor = '#f59e0b'; // Amarelo/Âmbar
    simbolo = '⚠️';
  } else if (tipo === 'Queda de árvore') {
    cor = '#15803d'; // Verde
    simbolo = '🌳';
  }

  return L.divIcon({
    className: '',
    html: `<div style="width:36px;height:36px;border-radius:9999px;background:${cor};border:3px solid #ffffff;box-shadow:0 4px 10px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;font-size:16px;">${simbolo}</div>`,
    iconSize:,
    iconAnchor:,
  });
};

export default function Mapa({ relatos, relatoAtivo, setRelatoAtivo, setAba, renderIcone, alterarStatusRelato }) {
  const [filtro, setFiltro] = useState('todos'); // 'todos' | 'avisos' | 'relatos'

  const relatosFiltrados = relatos.filter((item) => {
    if (filtro === 'avisos') return item.tipo === 'Chuva' || item.tipo === 'Via interditada';
    if (filtro === 'relatos') return item.tipo === 'Alagamento' || item.tipo === 'Deslizamento' || item.tipo === 'Queda de árvore';
    return true;
  });

  const encerrado = relatoAtivo?.status?.startsWith('Encerrado');

  const encerrarAgora = () => {
    const agora = new Date();
    const horaFim = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;
    alterarStatusRelato(relatoAtivo.id, `Encerrado às ${horaFim}`);
  };

  return (
    <div className="flex-1 flex flex-col relative pb-16 md:pb-0">
      <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-200 z-10">
        <button onClick={() => setAba('inicio')} className="text-slate-700 font-bold text-xl cursor-pointer px-2">&lsaquo;</button>
        <h2 className="font-bold text-slate-900 text-base">Mapa da cidade</h2>
        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
          {relatos.filter((r) => !r.status.startsWith('Encerrado')).length} ativos
        </span>
      </header>

      <div className="flex-1 relative">
        {/* BOTÕES FLUTUANTES IGUAL AO MOCKUP: AVISOS / RELATOS */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[500] flex items-center gap-2 bg-white/95 backdrop-blur-sm p-1.5 rounded-full shadow-md border border-slate-200">
          <button
            onClick={() => setFiltro('todos')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${filtro === 'todos' ? 'bg-blue-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            Todos
          </button>
          <button
            onClick={() => setFiltro('avisos')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${filtro === 'avisos' ? 'bg-blue-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <AlertTriangle size={13} className="text-amber-500" /> Avisos
          </button>
          <button
            onClick={() => setFiltro('relatos')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${filtro === 'relatos' ? 'bg-blue-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <MessageSquare size={13} className="text-blue-500" /> Relatos
          </button>
        </div>

        <MapContainer center={relatoAtivo?.coords || [-21.7642, -43.3503]} zoom={13} className="h-full w-full z-0">
          <TileLayer attribution="OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {relatosFiltrados.map((item) => {
            const itemEncerrado = item.status?.startsWith('Encerrado');
            return (
              <Marker
                key={item.id}
                position={item.coords}
                icon={criarIconeMapa(item.tipo, itemEncerrado)}
                eventHandlers={{ click: () => setRelatoAtivo(item) }}
              >
                <Popup>
                  <strong>{item.titulo}</strong><br />
                  {item.endereco}<br />
                  <em>Início: {item.hora} • {item.status}</em>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* CARTÃO INFERIOR DA OCORRÊNCIA SELECIONADA (SEM O BOTÃO REDUNDANTE DE RELATAR) */}
      {relatoAtivo && (
        <div className="bg-white border-t border-slate-200 p-4 rounded-t-2xl shadow-lg z-10 max-w-2xl w-full mx-auto">
          <div className="flex items-start gap-3">
            <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${encerrado ? 'bg-emerald-50' : 'bg-red-50'}`}>
              {renderIcone(relatoAtivo.tipo, 22)}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-900 text-base">{relatoAtivo.local}</h3>
                <span className="text-[11px] font-semibold text-slate-500">Início: {relatoAtivo.hora}</span>
              </div>
              <p className="text-xs font-semibold text-slate-700">{relatoAtivo.titulo}</p>
              <p className="text-xs text-slate-500">{relatoAtivo.endereco}</p>
              <span className={`mt-1.5 inline-block border text-[11px] font-semibold px-2.5 py-0.5 rounded ${encerrado ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
                {relatoAtivo.status}
              </span>
            </div>
          </div>

          {!encerrado && (
            <div className="grid grid-cols-2 gap-2.5 mt-3.5">
              <button
                onClick={() => alterarStatusRelato(relatoAtivo.id, 'Em atendimento • Equipe no local')}
                className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShieldAlert size={15} /> Em atendimento
              </button>
              <button
                onClick={encerrarAgora}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <CheckCircle2 size={15} /> Encerrar ocorrência
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
