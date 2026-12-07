import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

export default function Mapa({ relatos, relatoAtivo, setRelatoAtivo, setAba, renderIcone }) {
  return (
    <div className="flex-1 flex flex-col relative pb-16">
      <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-200 z-10">
        <button onClick={() => setAba('inicio')} className="text-slate-700 font-bold text-lg">&lsaquo;</button>
        <h2 className="font-bold text-slate-900 text-base">Mapa da cidade</h2>
        <span className="text-xs font-semibold text-blue-600">{relatos.length} ativos</span>
      </header>

      <div className="flex-1 relative">
        <MapContainer center={relatoAtivo?.coords || [-21.7642, -43.3503]} zoom={13} className="h-full w-full z-0">
          <TileLayer attribution="OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {relatos.map((item) => (
            <Marker key={item.id} position={item.coords} eventHandlers={{ click: () => setRelatoAtivo(item) }}>
              <Popup><strong>{item.titulo}</strong><br />{item.endereco}</Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {relatoAtivo && (
        <div className="bg-white border-t border-slate-200 p-4 rounded-t-2xl shadow-lg z-10">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center">{renderIcone(relatoAtivo.tipo, 22)}</div>
            <div className="flex-1">
              <div className="flex justify-between">
                <h3 className="font-bold text-slate-900 text-base">{relatoAtivo.local}</h3>
                <span className="text-[11px] text-slate-400">{relatoAtivo.hora}</span>
              </div>
              <p className="text-xs font-semibold text-slate-700">{relatoAtivo.titulo}</p>
              <p className="text-xs text-slate-500">{relatoAtivo.endereco}</p>
              <span className="mt-1.5 inline-block bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold px-2 py-0.5 rounded">{relatoAtivo.status}</span>
            </div>
          </div>
          <button onClick={() => setAba('relatar')} className="mt-3 w-full bg-blue-600 text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer">
            Relatar nova ocorrência
          </button>
        </div>
      )}
    </div>
  );
}
