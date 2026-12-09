 import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { CheckCircle2, Clock, AlertTriangle, ShieldAlert, Crosshair, Trash2, ChevronLeft, X, Layers } from 'lucide-react';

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
      html: `<div style="width:34px;height:34px;border-radius:9999px;background:#159B67;border:3px solid #fff;box-shadow:0 3px 8px rgba(11,31,77,0.3);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:bold;font-size:15px;">✓</div>`,
      iconSize: L.point(34, 34),
      iconAnchor: L.point(17, 17),
    });
  }

  let cor = '#155EEF';
  let simbolo = '💧';

  if (tipo === 'Via interditada') {
    cor = '#E5484D';
    simbolo = '⛔';
  } else if (tipo === 'Deslizamento') {
    cor = '#F28C28';
    simbolo = '⚠️';
  } else if (tipo === 'Queda de árvore') {
    cor = '#159B67';
    simbolo = '🌳';
  }

  return L.divIcon({
    className: '',
    html: `<div style="width:38px;height:38px;border-radius:9999px;background:${cor};border:3px solid #ffffff;box-shadow:0 4px 10px rgba(11,31,77,0.35);display:flex;align-items:center;justify-content:center;font-size:16px;">${simbolo}</div>`,
    iconSize: L.point(38, 38),
    iconAnchor: L.point(19, 19),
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
    normal: { ativo: false, cor: '#159B67', opacidade: 0 },
    amarelo: { ativo: true, cor: '#F2B544', opacidade: 0.28 },
    laranja: { ativo: true, cor: '#F28C28', opacidade: 0.36 },
    vermelho: { ativo: true, cor: '#E5484D', opacidade: 0.45 },
  }[nivelAtivo];

  const relatosFiltrados = (relatos || []).filter((item) => {
    if (filtro === 'zonas') return false;
    if (filtro === 'avisos') return item.tipo === 'Chuva' || item.tipo === 'Via interditada';
    if (filtro === 'relatos') return item.tipo === 'Alagamento' || item.tipo === 'Deslizamento' || item.tipo === 'Queda de árvore';
    return true;
  });

  const mostrarZonas = filtro === 'zonas' || configRisco.ativo;
  const corCirculo = configRisco.ativo ? configRisco.cor : '#F28C28';
  const opacidadeCirculo = configRisco.ativo ? configRisco.opacidade : 0.24;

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
    html: `<div style="width:18px;height:18px;border-radius:9999px;background:#155EEF;border:3px solid #ffffff;box-shadow:0 0 0 6px rgba(21,94,239,0.28);"></div>`,
    iconSize: L.point(18, 18),
    iconAnchor: L.point(9, 9),
  });
  return (
    <div className="flex-1 flex flex-col min-h-[calc(100vh-76px)] relative pb-20 md:pb-0 overflow-x-hidden">
      <header className="bg-[#0B1F4D] text-white px-3.5 py-3 flex items-center justify-between gap-2 z-20 shadow-sm">
        <button
          type="button"
          onClick={() => setAba('inicio')}
          className="h-11 px-3 rounded-[12px] bg-white/10 active:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <ChevronLeft size={18} />
          <span>Início</span>
        </button>

        <div className="flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-[12px] px-2.5 h-11 min-w-0">
          <ShieldAlert size={15} className="text-[#16C7E8] shrink-0" />
          <select
            aria-label="Nível de atenção da Defesa Civil"
            value={nivelSimulado}
            onChange={(e) => setNivelSimulado(e.target.value)}
            className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer truncate"
          >
            <option value="auto" className="text-[#17243B]">Defesa Civil: Clima Real</option>
            <option value="amarelo" className="text-[#17243B]">Simular: Observação</option>
            <option value="laranja" className="text-[#17243B]">Simular: Atenção</option>
            <option value="vermelho" className="text-[#17243B]">Simular: Alerta Máximo</option>
          </select>
        </div>
      </header>

      <div className="flex-1 relative min-h-[430px]">
        <div className="absolute top-3 left-3 right-3 z-[500] flex items-center gap-1.5 bg-white/95 backdrop-blur-sm p-1.5 rounded-[16px] shadow-md border border-slate-200 overflow-x-auto">
          {[
            { id: 'todos', label: 'Todos' },
            { id: 'zonas', label: 'Zonas de Risco' },
            { id: 'avisos', label: 'Vias / Chuva' },
            { id: 'relatos', label: 'Relatos' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFiltro(tab.id)}
              className={`h-10 px-3.5 rounded-[12px] text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
                filtro === tab.id ? 'bg-[#155EEF] text-white shadow-xs' : 'text-[#66758A] active:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={centralizarNoUsuario}
          aria-label="Centralizar na minha localização"
          className="absolute bottom-5 right-3.5 z-[500] h-12 px-4 rounded-[14px] bg-[#0B1F4D] text-white font-bold text-xs shadow-lg border border-white/15 flex items-center gap-2 active:scale-95 transition cursor-pointer"
        >
          <Crosshair size={18} className="text-[#16C7E8]" />
          <span>Onde estou</span>
        </button>

        <MapContainer center={centroMapa} zoom={zoomMapa} className="w-full h-full min-h-[430px] z-0">
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ControladorMapa centro={centroMapa} zoom={zoomMapa} />

          {minhaPosicao && (
            <Marker position={minhaPosicao} icon={iconeUsuario}>
              <Popup><strong>Você está aqui</strong></Popup>
            </Marker>
          )}

          {mostrarZonas &&
            ZONAS_RISCO_JF.map((zona) => (
              <Circle
                key={zona.id}
                center={zona.coords}
                radius={zona.raio}
                pathOptions={{ color: corCirculo, fillColor: corCirculo, fillOpacity: opacidadeCirculo, weight: 2 }}
              >
                <Popup>
                  <div className="text-xs space-y-1">
                    <strong className="text-[#0B1F4D] block">{zona.nome}</strong>
                    <span className="font-bold text-[#C2650E] block">{zona.tipo}</span>
                    <p className="text-[#66758A] m-0">{zona.orientacao}</p>
                  </div>
                </Popup>
              </Circle>
            ))}

          {relatosFiltrados.map((item) => {
            if (!Array.isArray(item.coords) || item.coords.length < 2) return null;
            const fim = item.status?.startsWith('Finalizad') || item.status?.startsWith('Normalizado') || item.status?.startsWith('Encerrado');
            return (
              <Marker
                key={item.id}
                position={item.coords}
                icon={criarIconeMapa(item.tipo, fim)}
                eventHandlers={{ click: () => setRelatoAtivo(item) }}
              >
                <Popup>
                  <div className="text-xs space-y-1">
                    <strong className="text-[#17243B] block">{item.titulo || item.tipo}</strong>
                    <span className="text-[#66758A] block">{item.endereco || item.local}</span>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {relatoAtivo ? (
        <div className="bg-white border-t border-slate-200 rounded-t-[24px] p-4 shadow-2xl z-[600] space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-11 h-11 rounded-[14px] bg-[#EAF3FF] flex items-center justify-center shrink-0">
                {renderIcone ? renderIcone(relatoAtivo.tipo, 20) : <AlertTriangle size={20} className="text-[#155EEF]" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-extrabold text-[#17243B]">{relatoAtivo.titulo || relatoAtivo.tipo}</h3>
                  <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${
                    finalizado ? 'bg-[#159B67]/15 text-[#159B67]' : 'bg-[#F28C28]/15 text-[#C2650E]'
                  }`}>
                    {finalizado ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                    {relatoAtivo.status || 'Ativa'}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#66758A] mt-0.5">{relatoAtivo.endereco || relatoAtivo.local || relatoAtivo.regiao}</p>
                <span className="text-[11px] text-[#66758A] block mt-0.5">
                  {relatoAtivo.hora || 'Hoje'} {relatoAtivo.autorNome ? `• por ${relatoAtivo.autorNome}` : ''}
                </span>
              </div>
            </div>

            <button
              type="button"
              aria-label="Fechar detalhes"
              onClick={() => setRelatoAtivo(null)}
              className="w-10 h-10 rounded-[12px] bg-slate-100 flex items-center justify-center text-[#66758A] shrink-0 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {relatoAtivo.descricao && (
            <p className="text-xs text-[#17243B] bg-slate-50 border border-slate-200/70 rounded-[12px] p-3">
              {relatoAtivo.descricao}
            </p>
          )}

          {souAutorAtivo && (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {!finalizado && (
                <button
                  type="button"
                  onClick={marcarFinalizado}
                  className="h-[48px] rounded-[12px] bg-[#159B67] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 size={16} />
                  <span>Marcar Finalizada</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => excluirRelato && excluirRelato(relatoAtivo.id)}
                className={`h-[48px] rounded-[12px] bg-[#E5484D]/12 text-[#E5484D] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer ${finalizado ? 'col-span-2' : ''}`}
              >
                <Trash2 size={16} />
                <span>Excluir relato</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border-t border-slate-200 px-4 py-3 flex items-center justify-between gap-2 text-[11px] font-semibold text-[#66758A]">
          <span className="inline-flex items-center gap-1.5"><Layers size={14} className="text-[#155EEF]" /> Toque em um pino no mapa para ver detalhes</span>
          <span className="font-bold text-[#0B1F4D]">{relatosFiltrados.length} no mapa</span>
        </div>
      )}
    </div>
  );
}
