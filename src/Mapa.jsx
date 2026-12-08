 import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { CheckCircle2, Clock, AlertTriangle, MessageSquare, ShieldAlert } from 'lucide-react';

const ZONAS_RISCO_JF = [
  { id: 'zr1', nome: 'Mergulhão • Av. Rio Branco', tipo: 'Risco de Alagamento', coords: [-21.7605, -43.3495], raio: 320, orientacao: 'Evite passagem subterrânea durante chuva forte.' },
  { id: 'zr2', nome: 'Av. Brasil • Margens do Paraibuna', tipo: 'Risco de Transbordamento', coords: [-21.7568, -43.3435], raio: 480, orientacao: 'Atenção ao nível do Rio Paraibuna e retenções.' },
  { id: 'zr3', nome: 'Mariano Procópio • Av. Brasil', tipo: 'Ponto Crítico de Alagamento', coords: [-21.7475, -43.3578], raio: 380, orientacao: 'Acúmulo rápido de água próximo ao museu e pontes.' },
  { id: 'zr4', nome: 'Industrial / Benfica • Av. JK', tipo: 'Alagamento e Enxurrada', coords: [-21.6885, -43.4352], raio: 520, orientacao: 'Trechos sujeitos a lâmina d’água elevada.' },
  { id: 'zr5', nome: 'Bairro Santa Rita • Encosta', tipo: 'Risco Geológico / Deslizamento', coords: [-21.7652, -43.3318], raio: 420, orientacao: 'Observe trincas em muros ou inclinação de postes. Acione 199.' },
  { id: 'zr6', nome: 'Dom Bosco / Encosta Imperador', tipo: 'Risco de Deslizamento', coords: [-21.7712, -43.3615], raio: 400, orientacao: 'Solo encharcado em área de encosta. Redobre atenção.' },
  { id: 'zr7', nome: 'Bairro Linhares • Área de Encosta', tipo: 'Risco Geológico / Deslizamento', coords: [-21.7515, -43.3212], raio: 430, orientacao: 'Atenção a barulho de terra ou água barrenta descendo.' },
  { id: 'zr8', nome: 'Vila Ideal / Olavo Costa', tipo: 'Risco de Deslizamento e Enxurrada', coords: [-21.7815, -43.3410], raio: 410, orientacao: 'Área monitorada pela Defesa Civil em chuvas intensas.' },
];

const criarIconeMapa = (tipo, finalizado) => {
  if (finalizado) {
    return L.divIcon({
      className: '',
      html: `<div style="width:32px;height:32px;border-radius:9999px;background:#10b981;border:3px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:bold;font-size:14px;">✓</div>`,
      iconSize: L.point(32, 32),
      iconAnchor: L.point(16, 16),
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
    iconSize: L.point(36, 36),
    iconAnchor: L.point(18, 18),
  });
};

export default function Mapa({ relatos, relatoAtivo, setRelatoAtivo, setAba, renderIcone, alterarStatusRelato, clima }) {
  const [filtro, setFiltro] = useState('todos');
  const [nivelSimulado, setNivelSimulado] = useState('auto');

  const volumeNum = parseFloat(String(clima?.volume || '0').replace(',', '.')) || 0;
  const probNum = parseInt(String(clima?.probChuva || '0').replace(/\D/g, ''), 10) || 0;

  let nivelAuto = 'normal';
  if (volumeNum >= 25 || (volumeNum >= 15 && probNum >= 85)) nivelAuto = 'vermelho';
  else if (volumeNum >= 10 || probNum >= 75) nivelAuto = 'laranja';
  else if (volumeNum >= 2 || probNum >= 50) nivelAuto = 'amarelo';

  const nivelAtivo = nivelSimulado === 'auto' ? nivelAuto : nivelSimulado;

  const configRisco = {
    normal: { ativo: false, cor: '#10b981', label: 'Normalidade', opacidade: 0 },
    amarelo: { ativo: true, cor: '#eab308', label: 'Observação (Amarelo)', opacidade: 0.25 },
    laranja: { ativo: true, cor: '#ea580c', label: 'Atenção (Laranja)', opacidade: 0.35 },
    vermelho: { ativo: true, cor: '#dc2626', label: 'Alerta Máximo (Vermelho)', opacidade: 0.45 },
  }[nivelAtivo];
   const relatosFiltrados = relatos.filter((item) => {
    if (filtro === 'zonas') return false;
    if (filtro === 'avisos') return item.tipo === 'Chuva' || item.tipo === 'Via interditada';
    if (filtro === 'relatos') return item.tipo === 'Alagamento' || item.tipo === 'Deslizamento' || item.tipo === 'Queda de árvore';
    return true;
  });

  const mostrarZonas = filtro === 'zonas' || configRisco.ativo;
  const corCirculo = configRisco.ativo ? configRisco.cor : '#f59e0b';
  const opacidadeCirculo = configRisco.ativo ? configRisco.opacidade : 0.22;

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
      <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-200 z-10 gap-2">
        <button onClick={() => setAba('inicio')} className="text-slate-700 font-bold text-xl cursor-pointer px-2">&lsaquo;</button>
        <h2 className="font-bold text-slate-900 text-sm md:text-base">Mapa de Juiz de Fora</h2>
        <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-lg px-2 py-1">
          <ShieldAlert size={14} className="text-orange-600 shrink-0" />
          <select
            value={nivelSimulado}
            onChange={(e) => setNivelSimulado(e.target.value)}
            className="bg-transparent text-[11px] font-bold text-slate-800 focus:outline-none cursor-pointer"
          >
            <option value="auto">Defesa Civil: Clima Real</option>
            <option value="amarelo">Simular: Observação</option>
            <option value="laranja">Simular: Atenção</option>
            <option value="vermelho">Simular: Alerta Máximo</option>
          </select>
        </div>
      </header>

      <div className="flex-1 relative">
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[500] flex items-center gap-1 bg-white/95 backdrop-blur-sm p-1 rounded-full shadow-md border border-slate-200 max-w-[95vw] overflow-x-auto">
          <button
            onClick={() => setFiltro('todos')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap ${filtro === 'todos' ? 'bg-blue-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            Todos
          </button>
          <button
            onClick={() => setFiltro('zonas')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${filtro === 'zonas' ? 'bg-red-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <ShieldAlert size={13} className={filtro === 'zonas' ? 'text-white' : 'text-red-500'} /> Zonas de Risco
          </button>
          <button
            onClick={() => setFiltro('avisos')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${filtro === 'avisos' ? 'bg-blue-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <AlertTriangle size={13} className="text-amber-500" /> Avisos
          </button>
          <button
            onClick={() => setFiltro('relatos')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${filtro === 'relatos' ? 'bg-blue-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <MessageSquare size={13} className="text-blue-500" /> Relatos
          </button>
        </div>

        <MapContainer center={relatoAtivo?.coords || L.latLng(-21.7642, -43.3503)} zoom={13} className="h-full w-full z-0">
          <TileLayer attribution="OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {mostrarZonas && ZONAS_RISCO_JF.map((zona) => (
            <Circle
              key={zona.id}
              center={zona.coords}
              radius={zona.raio}
              pathOptions={{
                color: corCirculo,
                fillColor: corCirculo,
                fillOpacity: opacidadeCirculo,
                weight: 2,
              }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <strong className="text-red-700 block">⚠️ {zona.nome}</strong>
                  <span className="font-semibold block">{zona.tipo}</span>
                  <p className="text-slate-600 m-0">{zona.orientacao}</p>
                </div>
              </Popup>
            </Circle>
          ))}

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
          {configRisco.ativo
            ? `Defesa Civil em ${configRisco.label}: toque nas áreas destacadas no mapa para ver orientações.`
            : 'Nenhuma ocorrência selecionada. Use "Zonas de Risco" ou simule um alerta no topo para visualizar as áreas monitoradas.'}
        </div>
      )}
    </div>
  );
}
