 import React, { useState } from 'react';
import { Waves, Trees, Mountain, Ban, MapPin, Crosshair, Camera, AlertTriangle } from 'lucide-react';

const COORDENADAS_BAIRROS = {
  'Juiz de Fora • Toda a Cidade': [-21.7642, -43.3503],
  'Juiz de Fora • Centro': [-21.7618, -43.3496],
  'Juiz de Fora • São Pedro': [-21.7765, -43.3725],
  'Juiz de Fora • Benfica': [-21.7254, -43.3752],
  'Juiz de Fora • Zona Sul': [-21.7912, -43.3568],
  'Juiz de Fora • Zona Leste': [-21.7589, -43.3285],
};

export default function Relatar({ regiaoSelecionada, aoVoltar, aoEnviar }) {
  const [tipo, setTipo] = useState('Alagamento');
  const [endereco, setEndereco] = useState('');
  const [descricao, setDescricao] = useState('');
  const [coords, setCoords] = useState(COORDENADAS_BAIRROS[regiaoSelecionada] || [-21.7642, -43.3503]);
  const [gpsStatus, setGpsStatus] = useState('');
  const [fotoNome, setFotoNome] = useState('');
  const [buscandoLocal, setBuscandoLocal] = useState(false);

  const tipos = [
    { nome: 'Alagamento', icone: <Waves size={28} className="text-blue-700" /> },
    { nome: 'Queda de árvore', icone: <Trees size={28} className="text-emerald-800" /> },
    { nome: 'Deslizamento', icone: <Mountain size={28} className="text-amber-800" /> },
    { nome: 'Via interditada', icone: <Ban size={28} className="text-red-600" /> },
  ];

        const [localConfirmado, setLocalConfirmado] = useState('');

  const buscarCoordenadasRuaJF = async (textoRua) => {
    const limpo = textoRua.trim();
    if (!limpo) return null;

    const semNumero = limpo.replace(/,?\s*\d+.*$/, '').trim();
    const tentativas = limpo === semNumero ? [limpo] : [limpo, semNumero];

    for (const termo of tentativas) {
      // 1) Photon Komoot (rápido, sem bloqueio CORS, priorizando coordenadas de Juiz de Fora)
      try {
        const qPhoton = encodeURIComponent(`${termo}, Juiz de Fora, MG`);
        const respP = await fetch(`https://komoot.io{qPhoton}&lat=-21.7642&lon=-43.3503&limit=5`);
        if (respP.ok) {
          const dadosP = await respP.json();
          const feat = dadosP?.features?.find((f) => {
            const [lon, lat] = f.geometry?.coordinates || [];
            const cidade = String(f.properties?.city || f.properties?.county || '').toLowerCase();
            return (
              lat >= -22.05 && lat <= -21.50 &&
              lon >= -43.65 && lon <= -43.10 &&
              (!cidade || cidade.includes('juiz de fora'))
            );
          });
          if (feat) {
            const [lon, lat] = feat.geometry.coordinates;
            const props = feat.properties || {};
            const bairro = props.district || props.suburb || props.locality || '';
            const ruaOficial = props.name || termo;
            return { coords: [lat, lon], bairro, resumo: [ruaOficial, bairro].filter(Boolean).join(' • ') };
          }
        }
      } catch {}

      // 2) Nominatim OpenStreetMap com viewbox corrigido (minLon, minLat, maxLon, maxLat)
      try {
        const qNom = encodeURIComponent(`${termo}, Juiz de Fora, Minas Gerais, Brasil`);
        const urlNom = `https://openstreetmap.org{qNom}`;
        const respN = await fetch(urlNom);
        if (respN.ok) {
          const dadosN = await respN.json();
          if (Array.isArray(dadosN) && dadosN[0]?.lat && dadosN[0]?.lon) {
            const addr = dadosN[0].address || {};
            const bairro = addr.suburb || addr.neighbourhood || addr.quarter || addr.city_district || '';
            const ruaOficial = addr.road || termo;
            return {
              coords: [parseFloat(dadosN[0].lat), parseFloat(dadosN[0].lon)],
              bairro,
              resumo: [ruaOficial, bairro].filter(Boolean).join(' • '),
            };
          }
        }
      } catch {}
    }

    return null;
  };

  const verificarEnderecoDigitado = async () => {
    if (!endereco.trim() || gpsStatus.includes('capturada')) return;
    setBuscandoLocal(true);
    const res = await buscarCoordenadasRuaJF(endereco.trim());
    setBuscandoLocal(false);
    if (res?.coords) {
      setCoords(res.coords);
      setLocalConfirmado(res.resumo || endereco.trim());
    } else {
      setLocalConfirmado('Rua não localizada automaticamente — toque em GPS ou informe o bairro (ex.: Rua Goiás, São Bernardo)');
    }
  };

  const usarLocalizacao = () => {
    setGpsStatus('Capturando GPS de alta precisão...');
    setLocalConfirmado('');
    if (!navigator.geolocation) {
      setGpsStatus('GPS indisponível neste aparelho.');
      return;
    }
    setBuscandoLocal(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setCoords([lat, lon]);
        try {
          const resp = await fetch(`https://openstreetmap.org{lat}&lon=${lon}`);
          const info = await resp.json();
          const rua = info?.address?.road || info?.address?.pedestrian || '';
          const bairro = info?.address?.suburb || info?.address?.neighbourhood || '';
          const textoAuto = [rua, bairro].filter(Boolean).join(' - ');
          if (textoAuto && !endereco.trim()) setEndereco(textoAuto);
        } catch {}
        setBuscandoLocal(false);
        setGpsStatus(`Localização exata do telefone capturada! (±${Math.round(pos.coords.accuracy)}m)`);
      },
      () => {
        setBuscandoLocal(false);
        setGpsStatus('Permissão de GPS negada. Ative a localização do celular ou digite a rua.');
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const enviar = async (e) => {
    e.preventDefault();
    if (!endereco.trim() || buscandoLocal) return;

    setBuscandoLocal(true);
    let coordsFinais = coords;
    let bairroFinal = (regiaoSelecionada || 'Juiz de Fora • Toda a Cidade').replace('Juiz de Fora • ', '');

    if (!gpsStatus.includes('capturada')) {
      const resultado = await buscarCoordenadasRuaJF(endereco.trim());
      if (resultado?.coords) {
        coordsFinais = resultado.coords;
        if (resultado.bairro) bairroFinal = resultado.bairro;
      }
    }
    setBuscandoLocal(false);

    const agora = new Date();
    const horaInicio = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;

    aoEnviar({
      id: Date.now(),
      tipo,
      titulo: `Relato de ${tipo.toLowerCase()}`,
      local: bairroFinal,
      endereco: endereco.trim(),
      descricao: descricao.trim(),
      hora: horaInicio,
      status: 'Aguardando verificação',
      coords: coordsFinais,
    });
  };

  return (
    <div className="p-4 md:p-8 pb-24 space-y-5">
      <header className="flex items-center justify-between border-b border-slate-200 pb-3">
        <button type="button" onClick={aoVoltar} className="text-slate-700 font-bold text-xl cursor-pointer px-2">&lsaquo;</button>
        <h2 className="font-bold text-blue-950 text-lg">Relatar ocorrência</h2>
        <span className="w-6" />
      </header>

      <form onSubmit={enviar} className="space-y-5">
        <div>
          <label className="block text-sm font-bold text-blue-950 mb-2.5">Tipo de ocorrência</label>
          <div className="grid grid-cols-2 gap-3">
            {tipos.map((item) => {
              const ativo = tipo === item.nome;
              return (
                <button
                  key={item.nome}
                  type="button"
                  onClick={() => setTipo(item.nome)}
                  className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition cursor-pointer ${
                    ativo
                      ? 'border-blue-600 bg-blue-50/70 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  {item.icone}
                  <span className="text-xs md:text-sm font-bold text-slate-900">{item.nome}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <label className="block text-sm font-bold text-blue-950">Local da ocorrência</label>
          <div className="relative">
            <MapPin size={18} className="absolute left-3.5 top-3.5 text-slate-400" />
                        <input
              type="text"
              required
              placeholder="Ex.: Rua Goiás 233, São Bernardo"
              value={endereco}
              onBlur={verificarEnderecoDigitado}
              onChange={(e) => { setEndereco(e.target.value); if (gpsStatus) setGpsStatus(''); if (localConfirmado) setLocalConfirmado(''); }}
              className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
            />
          </div>
          {localConfirmado && <p className="text-xs text-emerald-700 font-semibold px-1">📍 {localConfirmado}</p>}


          <button
            type="button"
            onClick={usarLocalizacao}
            disabled={buscandoLocal}
            className="w-full py-2.5 px-4 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-50 disabled:opacity-60 text-blue-700 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <Crosshair size={16} /> Usar minha localização exata (GPS)
          </button>
          {gpsStatus && <p className="text-xs text-blue-700 font-semibold text-center">{gpsStatus}</p>}
        </div>

        <div>
          <label className="block text-sm font-bold text-blue-950 mb-1.5">Descreva o que aconteceu</label>
          <textarea
            rows={3}
            placeholder="Conte detalhes sobre a ocorrência... (ex.: rua, ponto de referência, situação)"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-blue-950 mb-1.5">Adicionar foto (opcional)</label>
          <label className="border-2 border-dashed border-slate-300 rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 bg-white hover:border-blue-400 cursor-pointer">
            <Camera size={24} className="text-slate-400" />
            <span className="text-xs font-semibold text-slate-600">
              {fotoNome ? `Foto selecionada: ${fotoNome}` : 'Toque para adicionar foto'}
            </span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setFotoNome(e.target.files?.[0]?.name || '')} />
          </label>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5">
          <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-slate-900">Não se exponha ao risco para registrar.</p>
            <p className="text-amber-800">Sua segurança vem primeiro.</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={buscandoLocal}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl shadow-md transition cursor-pointer"
        >
          {buscandoLocal ? 'Localizando ponto exato no mapa...' : 'Enviar relato'}
        </button>
      </form>
    </div>
  );
}
