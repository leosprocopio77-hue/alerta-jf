 import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { CheckCircle2, Clock, AlertTriangle, MessageSquare, ShieldAlert, Crosshair, Trash2, ChevronLeft, X } from 'lucide-react';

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

function ControladorMapa({ centro, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (centro) map.flyTo(centro, zoom || 15, { duration: 0.8 });
  }, [centro, zoom, map]);
  return null;
}

export default function Mapa({ usuario, relatos, relatoAtivo, setRelatoAtivo, setAba, renderIcone, alterarStatusRelato, excluirRelato, clima }) {
  const [filtro, setFiltro] = useState('todos');
  const [nivelSimulado, setNivelSimulado] = useState('auto');
  const [minhaPosicao, setMinhaPosicao] = useState(null);
  const [centroMapa, setCentroMapa] = useState(relatoAtivo?.coords || [-21.7642, -43.3503]);
  const [zoomMapa, setZoomMapa] = useState(relatoAtivo ? 16 : 13);

  useEffect(() => {
    if (relatoAtivo?.coords) {
      setCentroMapa(relatoAtivo.coords);
      setZoomMapa(16);
    }
  }, [relatoAtivo]);

  const centralizarNoUsuario = () => {
    if (!navigator.geolocation) return alert('Geolocalização não disponível neste navegador.');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setMinhaPosicao(coords);
        setCentroMapa(coords);
        setZoomMapa(16);
      },
      () => alert('Ative a permissão de localização do navegador para centralizar no mapa.'),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };
  const volumeNum = parseFloat(String(clima?.volume || '0').replace(',', '.')) || 0;
  const probNum = parseInt(String(clima?.probChuva || '0').replace(/\D/g, ''), 10) || 0;

  let nivelAuto = 'normal';
  if (volumeNum >= 15 || (volumeNum >= 10 && probNum >= 85)) nivelAuto = 'vermelho';
  else if (volumeNum >= 5 || probNum >= 75) nivelAuto = 'laranja';
  else if (volumeNum >= 1 || probNum >= 45) nivelAuto = 'amarelo';

  const nivelAtivo = nivelSimulado === 'auto' ? nivelAuto : nivelSimulado;

  const configRisco = {
    normal: { ativo: false, cor: '#10b981', opacidade: 0 },
    amarelo: { ativo: true, cor: '#eab308', opacidade: 0.25 },
    laranja: { ativo: true, cor: '#ea580c', opacidade: 0.35 },
    vermelho: { ativo: true, cor: '#dc2626', opacidade: 0.45 },
  }[nivelAtivo];

  const relatosFiltrados = (relatos || []).filter((item) => {
    if (filtro === 'zonas') return false;
    if (filtro === 'avisos') return item.tipo === 'Chuva' || item.tipo === 'Via interditada';
    if (filtro === 'relatos') return item.tipo === 'Alagamento' || item.tipo === 'Deslizamento' || item.tipo === 'Queda de árvore';
    return true;
  });

  const mostrarZonas = filtro === 'zonas' || configRisco.ativo;
  const corCirculo = configRisco.ativo ? configRisco.cor : '#f59e0b';
  const opacidadeCirculo = configRisco.ativo ? configRisco.opacidade : 0.22;

  const finalizado = relatoAtivo?.status?.startsWith('Finalizad') || relatoAtivo?.status?.startsWith('Normalizado') || relatoAtivo?.status?.startsWith('Encerrado');
  const souAutorAtivo = Boolean(usuario?.contato && relatoAtivo?.autorContato === usuario.contato);

  const marcarFinalizado = () => {
    const agora = new Date();
    const horaFim = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;
    if (alterarStatusRelato && relatoAtivo) {
      alterarStatusRelato(relatoAtivo.id, `Finalizada às ${horaFim}`);
    }
  };

  const iconeUsuario = L.divIcon({
    className: '',
    html: `<div style="width:18px;height:18px;border-radius:9999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 0 0 6px rgba(37,99,235,0.25);"></div>`,
    iconSize: L.point(18, 18),
    iconAnchor: L.point(9, 9),
  });

  return (
    <div className="flex-1 flex flex-col relative pb-16 md:pb-0">
      <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-200 z-10 gap-2">
        <button type="button" onClick={() => setAba('inicio')} className="text-slate-700 hover:bg-slate-100 rounded-xl p-1.5 cursor-pointer flex items-center gap-1 text-xs font-bold">
          <ChevronLeft size={18} /> Voltar
        </button>
        <h2 className="font-extrabold text-slate-900 text-sm md:text-base">Mapa da cidade</h2>
        <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1.5">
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
          <button type="button" onClick={() => setFiltro('todos')} className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap ${filtro === 'todos' ? 'bg-blue-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
            Todos
          </button>
          <button type="button" onClick={() => setFiltro('zonas')} className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${filtro === 'zonas' ? 'bg-red-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
            <ShieldAlert size={13} className={filtro === 'zonas' ? 'text-white' : 'text-red-500'} /> Zonas de Risco
          </button>
          <button type="button" onClick={() => setFiltro('avisos')} className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${filtro === 'avisos' ? 'bg-blue-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
            <AlertTriangle size={13} className="text-amber-500" /> Avisos
          </button>
          <button type="button" onClick={() => setFiltro('relatos')} className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${filtro === 'relatos' ? 'bg-blue-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
            <MessageSquare size={13} className="text-blue-500" /> Relatos
          </button>
        </div>

        <button
          type="button"
          onClick={centralizarNoUsuario}
          title="Minha localização"
          className="absolute bottom-6 right-4 z-[500] bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-lg rounded-2xl p-3 cursor-pointer"
        >
          <Crosshair size={20} className="text-blue-600" />
        </button>

        <MapContainer center={centroMapa} zoom={zoomMapa} className="h-full w-full z-0">
          <ControladorMapa centro={centroMapa} zoom={zoomMapa} />
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {minhaPosicao && (
            <Marker position={minhaPosicao} icon={iconeUsuario}>
              <Popup><strong>Você está aqui</strong></Popup>
            </Marker>
          )}

          {mostrarZonas && ZONAS_RISCO_JF.map((z) => (
            <Circle
              key={z.id}
              center={z.coords}
              radius={z.raio}
              pathOptions={{ color: corCirculo, fillColor: corCirculo, fillOpacity: opacidadeCirculo, weight: 2 }}
            >
              <Popup>
                <div className="space-y-1 text-xs">
                  <strong className="block text-slate-900">{z.nome}</strong>
                  <span className="font-bold text-orange-700">{z.tipo}</span>
                  <p className="text-slate-600 m-0">{z.orientacao}</p>
                </div>
              </Popup>
            </Circle>
          ))}

          {relatosFiltrados.map((item) => {
            if (!Array.isArray(item.coords) || item.coords.length < 2) return null;
            const itemFim = item.status?.startsWith('Finalizad') || item.status?.startsWith('Normalizado');
            return (
              <Marker
                key={item.id}
                position={item.coords}
                icon={criarIconeMapa(item.tipo, itemFim)}
                eventHandlers={{ click: () => setRelatoAtivo(item) }}
              >
                <Popup>
                  <div className="text-xs space-y-1">
                    <span className="font-extrabold uppercase text-blue-700">{item.tipo}</span>
                    <strong className="block text-slate-900">{item.endereco || item.titulo || item.local}</strong>
                    <span className="block text-slate-500">{item.local} • {item.status}</span>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {relatoAtivo && (
          <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-16 md:w-96 z-[600] bg-white border border-slate-200 rounded-3xl p-4 shadow-xl space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 shrink-0">
                  {renderIcone ? renderIcone(relatoAtivo.tipo) : <AlertTriangle size={18} />}
                </div>
                <div>
                  <span className={`text-[11px] font-extrabold uppercase ${finalizado ? 'text-emerald-600' : relatoAtivo.status === 'Em andamento' ? 'text-amber-600' : 'text-red-600'}`}>
                    {relatoAtivo.tipo} • {relatoAtivo.status}
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-900">{relatoAtivo.endereco || relatoAtivo.titulo || relatoAtivo.local}</h3>
                  <p className="text-xs text-slate-600">{relatoAtivo.local} {relatoAtivo.hora ? `• ${relatoAtivo.hora}` : ''}</p>
                </div>
              </div>
              <button type="button" onClick={() => setRelatoAtivo(null)} className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            {relatoAtivo.descricao && <p className="text-xs text-slate-600 leading-relaxed">{relatoAtivo.descricao}</p>}

            {souAutorAtivo && (
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                {alterarStatusRelato && !finalizado && relatoAtivo.status !== 'Em andamento' && (
                  <button type="button" onClick={() => alterarStatusRelato(relatoAtivo.id, 'Em andamento')} className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 inline-flex items-center gap-1 cursor-pointer">
                    <Clock size={13} /> Em andamento
                  </button>
                )}
                {alterarStatusRelato && !finalizado && (
                                 <button type="button" onClick={marcarFinalizado} className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 inline-flex items-center gap-1 cursor-pointer">
                    <CheckCircle2 size={13} /> Finalizada
                  </button>
                )}
                {excluirRelato && (
                  <button type="button" onClick={() => { excluirRelato(relatoAtivo.id); setRelatoAtivo(null); }} className="ml-auto text-xs font-bold px-3 py-1.5 rounded-xl bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 inline-flex items-center gap-1 cursor-pointer">
                    <Trash2 size={13} /> Excluir
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

