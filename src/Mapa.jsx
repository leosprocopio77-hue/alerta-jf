```jsx
import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
export default function Mapa({ relatos, relatoAtivo, setRelatoAtivo, setAba, renderIcone, alterarStatusRelato }) {
  const encerrado = relatoAtivo?.status?.startsWith('Encerrado');
  const encerrarAgora = () => {
    const agora = new Date();
    const horaFim = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;
    alterarStatusRelato(relatoAtivo.id, `Encerrado às ${horaFim}`);
  };

  return (
    <div className="flex-1 flex flex-col relative pb-16 md:pb-0">
      <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-200 z-10">
        <button onClick={() => setAba('inicio')} className="text-slate-700 font-bold text-lg cursor-pointer">&lsaquo;</button>
        <h2 className="font-bold text-slate-900 text-base">Mapa da cidade</h2>
        <span className="text-xs font-semibold text-blue-600">
          {relatos.filter((r) => !r.status.startsWith('Encerrado')).length} ativos
        </span>
      </header>

      <div className="flex-1 relative">
        <MapContainer center={relatoAtivo?.coords || [-21.7642, -43.3503]} zoom={13} className="h-full w-full z-0">
          <TileLayer attribution="OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {relatos.map((item) => (
            <Marker key={item.id} position={item.coords} eventHandlers={{ click: () => setRelatoAtivo(item) }}>
              <Popup>
                <strong>{item.titulo}</strong><br />
                {item.endereco}<br />
                <em>Início: {item.hora} • {item.status}</em>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {relatoAtivo && (
        <div className="bg-white border-t border-slate-200 p-4 rounded-t-2xl shadow-lg z-10 max-w-2xl w-full mx-auto">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center shrink-0">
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

          {/* CONTROLE DE CICLO DE VIDA (INÍCIO / ATENDIMENTO / FIM) */}
          {!encerrado && (
            <div className="grid grid-cols-2 gap-2 mt-3">
              <button
                onClick={() => alterarStatusRelato(relatoAtivo.id, 'Em atendimento • Equipe no local')}
                className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs py-2 rounded-xl flex items-center justify-center gap-1 cursor-pointer"
              >
                <ShieldAlert size={14} /> Em atendimento
              </button>
              <button
                onClick={encerrarAgora}
                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-xs py-2 rounded-xl flex items-center justify-center gap-1 cursor-pointer"
              >
                <CheckCircle2 size={14} /> Marcar como encerrada
              </button>
            </div>
          )}

          <button onClick={() => setAba('relatar')} className="mt-2.5 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer">
            Relatar nova ocorrência
          </button>
        </div>
      )}
    </div>
  );
}