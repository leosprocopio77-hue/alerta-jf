import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { CheckCircle2, Clock, AlertTriangle, MessageSquare } from 'lucide-react';

const criarIconeMapa = (tipo, finalizado) => {
  if (finalizado) {
    return L.divIcon({
      className: '',
      html: `<div style="width:32px;height:32px;border-radius:9999px;background:#10b981;border:3px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:bold;font-size:14px;">✓</div>`,
      iconSize: new Array(32, 32),
      iconAnchor: new Array(16, 16),
    });
  }

  let cor = '#2563eb';
  let simbolo = '💧';

  if (tipo === 'Via interditada') {
    cor = '#dc2626';
    simbolo = '⛔';
  } else if (tipo === 'Deslizamento') {
    cor = '#f59e0b';
    simbolo = '⚠️';
  } else if (tipo === 'Queda de árvore') {
    cor = '#15803d';
    simbolo = '🌳';
  }

  return L.divIcon({
    className: '',
    html: `<div style="width:36px;height:36px;border-radius:9999px;background:${cor};border:3px solid #ffffff;box-shadow:0 4px 10px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;font-size:16px;">${simbolo}</div>`,
    iconSize: new Array(36, 36),
    iconAnchor: new Array(18, 18),
  });
};

export default function Mapa({ relatos, relatoAtivo, setRelatoAtivo, setAba, renderIcone, alterarStatusRelato }) {
  const [filtro, setFiltro] = useState('todos');

  const relatosFiltrados = relatos.filter((item) => {
    if (filtro === 'avisos') return item.tipo === 'Chuva' || item.tipo === 'Via interditada';
    if (filtro === 'relatos') return item.tipo === 'Alagamento' || item.tipo === 'Deslizamento' || item.tipo === 'Queda de árvore';
    return true;
  });

  const finalizado = relatoAtivo?.status?.startsWith('Finalizado') || relatoAtivo?.status?.startsWith('Encerrado');

  const marcarFinalizado = () => {
    const agora = new Date();
    const horaFim = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;
    if (alterarStatusRelato) {
      alterarStatusRelato(relatoAtivo.id, `Finalizado às ${horaFim}`);
    }
  };

  return (
    <div className="flex-1 flex flex-col relative pb-16 md:pb-0">
      <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-200 z-10">
        <button onClick={() => setAba('inicio')} className="text-slate-700 font-bold text-xl cursor-pointer px-2">&lsaquo;</button>
        <h2 className="font-bold text-slate-900 text-base">Mapa da cidade</h2>
        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
          {relatos.filter((r) => !r.status?.startsWith('Finalizado') && !r.status?.startsWith('Encerrado')).length} ativos
        </span>
      </header>

      <div className="flex-1 relative">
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

        <MapContainer center={relatoAtivo?.coords || new Array(-21.7642, -43.3503)} zoom={13} className="h-full w-full z-0">
          <TileLayer attribution="OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {relatosFiltrados.map((item) => {
            const itemFinalizado = item.status?.startsWith('Finalizado') || item.status?.startsWith('Encerrado');
            return (
              <Marker
                key={item.id}
                position={item.coords}
                icon={criarIconeMapa(item.tipo, itemFinalizado)}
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

      {relatoAtivo ? (
        <div className="bg-white border-t border-slate-200 p-4 rounded-t-2xl shadow-lg z-10 max-w-2xl w-full mx-auto">
          <div className="flex items-start gap-3">
            <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${finalizado ? 'bg-emerald-50' : 'bg-red-50'}`}>
              {renderIcone(relatoAtivo.tipo, 22)}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-900 text-base">{relatoAtivo.local}</h3>
                <span className="text-[11px] font-semibold text-slate-500">Início: {relatoAtivo.hora}</span>
              </div>
              <p className="text-xs font-semibold text-slate-700">{relatoAtivo.titulo}</p>
              <p className="text-xs text-slate-500">{relatoAtivo.endereco}</p>
              <span className={`mt-1.5 inline-block border text-[11px] font-semibold px-2.5 py-0.5 rounded ${
                finalizado
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : relatoAtivo.status === 'Em andamento'
                  ? 'bg-blue-50 border-blue-200 text-blue-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}>
                {relatoAtivo.status}
              </span>
            </div>
          </div>

          {!finalizado && (
            <div className="grid grid-cols-2 gap-2.5 mt-3.5">
              <button
                onClick={() => alterarStatusRelato && alterarStatusRelato(relatoAtivo.id, 'Em andamento')}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Clock size={15} /> Andamento
              </button>
              <button
                onClick={marcarFinalizado}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <CheckCircle2 size={15} /> Finalizado
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border-t border-slate-200 p-4 text-center text-xs text-slate-500 z-10">
          Nenhuma ocorrência registrada no mapa no momento.
        </div>
      )}
    </div>
  );
}
