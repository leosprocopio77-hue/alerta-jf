 import React, { useState, useEffect } from 'react';
import { Waves, Trees, Mountain, Ban, MapPin, Crosshair, Camera, AlertTriangle, Search, CheckCircle2 } from 'lucide-react';

const COORDENADAS_BAIRROS = {
  'Juiz de Fora • Toda a Cidade': [-21.7642, -43.3503],
  'Juiz de Fora • Centro': [-21.7618, -43.3496],
  'Juiz de Fora • São Pedro': [-21.7765, -43.3725],
  'Juiz de Fora • Benfica': [-21.6936, -43.4419],
  'Juiz de Fora • Zona Sul': [-21.7912, -43.3568],
  'Juiz de Fora • Zona Leste': [-21.7589, -43.3285],
};

const RUAS_PRINCIPAIS_JF = [
  { nome: 'Rua Goiás', bairro: 'São Bernardo', coords: [-21.7556, -43.3341] },
  { nome: 'Avenida Rio Branco', bairro: 'Centro', coords: [-21.7615, -43.3496] },
  { nome: 'Av Rio Branco', bairro: 'Centro', coords: [-21.7615, -43.3496] },
  { nome: 'Avenida Brasil', bairro: 'Centro', coords: [-21.7568, -43.3435] },
  { nome: 'Av Brasil', bairro: 'Centro', coords: [-21.7568, -43.3435] },
  { nome: 'Avenida Presidente Itamar Franco', bairro: 'São Mateus', coords: [-21.7715, -43.3522] },
  { nome: 'Av Independência', bairro: 'São Mateus', coords: [-21.7715, -43.3522] },
  { nome: 'Avenida Getúlio Vargas', bairro: 'Centro', coords: [-21.7582, -43.3478] },
  { nome: 'Rua Halfeld', bairro: 'Centro', coords: [-21.7608, -43.3485] },
  { nome: 'Rua Batista de Oliveira', bairro: 'Centro', coords: [-21.7625, -43.3475] },
  { nome: 'Rua Santo Antônio', bairro: 'Centro', coords: [-21.7632, -43.3505] },
  { nome: 'Rua São Mateus', bairro: 'São Mateus', coords: [-21.7728, -43.3522] },
  { nome: 'Rua Espírito Santo', bairro: 'Centro', coords: [-21.7642, -43.3503] },
  { nome: 'Rua Santa Rita', bairro: 'Centro', coords: [-21.7622, -43.3488] },
  { nome: 'Avenida Olegário Maciel', bairro: 'Paineiras', coords: [-21.7675, -43.3565] },
  { nome: 'Avenida Presidente Costa e Silva', bairro: 'São Pedro', coords: [-21.7765, -43.3725] },
  { nome: 'Avenida Juscelino Kubitschek', bairro: 'Benfica', coords: [-21.6936, -43.4419] },
  { nome: 'Av JK', bairro: 'Benfica', coords: [-21.6936, -43.4419] },
  { nome: 'Avenida Deusdedith Salgado', bairro: 'Teixeiras', coords: [-21.7912, -43.3568] },
  { nome: 'Rua Bernardo Mascarenhas', bairro: 'Fábrica', coords: [-21.7445, -43.3625] },
  { nome: 'Rua Henrique Burnier', bairro: 'Mariano Procópio', coords: [-21.7475, -43.3578] },
  { nome: 'Rua Cesário Alvim', bairro: 'São Bernardo', coords: [-21.7568, -43.3375] },
  { nome: 'Rua Fausto Machado', bairro: 'São Bernardo', coords: [-21.7542, -43.3352] },
];

const BAIRROS_CONHECIDOS_JF = [
  { nome: 'São Bernardo', coords: [-21.7546, -43.3372] },
  { nome: 'Santa Rita', coords: [-21.7652, -43.3318] },
  { nome: 'Manoel Honório', coords: [-21.7535, -43.3412] },
  { nome: 'Bairu', coords: [-21.7518, -43.3378] },
  { nome: 'Progresso', coords: [-21.7565, -43.3268] },
  { nome: 'Linhares', coords: [-21.7515, -43.3212] },
  { nome: 'Bonfim', coords: [-21.7612, -43.3335] },
  { nome: 'Vitorino Braga', coords: [-21.7685, -43.3375] },
  { nome: 'Vila Ideal', coords: [-21.7815, -43.3410] },
  { nome: 'Olavo Costa', coords: [-21.7842, -43.3435] },
  { nome: 'Centro', coords: [-21.7618, -43.3496] },
  { nome: 'Granbery', coords: [-21.7672, -43.3455] },
  { nome: 'São Mateus', coords: [-21.7728, -43.3522] },
  { nome: 'Alto dos Passos', coords: [-21.7768, -43.3528] },
  { nome: 'Cascatinha', coords: [-21.7865, -43.3612] },
  { nome: 'Teixeiras', coords: [-21.7888, -43.3555] },
  { nome: 'Ipiranga', coords: [-21.7965, -43.3522] },
  { nome: 'Santa Luzia', coords: [-21.7988, -43.3485] },
  { nome: 'Dom Bosco', coords: [-21.7712, -43.3615] },
  { nome: 'São Pedro', coords: [-21.7765, -43.3725] },
  { nome: 'Aeroporto', coords: [-21.7852, -43.3855] },
  { nome: 'Borboleta', coords: [-21.7798, -43.3822] },
  { nome: 'Mariano Procópio', coords: [-21.7475, -43.3578] },
  { nome: 'Fábrica', coords: [-21.7445, -43.3625] },
  { nome: 'Industrial', coords: [-21.7165, -43.4015] },
  { nome: 'Benfica', coords: [-21.6936, -43.4419] },
  { nome: 'Nova Era', coords: [-21.7045, -43.4285] },
  { nome: 'Santa Cruz', coords: [-21.6825, -43.4522] },
  { nome: 'Barbosa Lage', coords: [-21.7125, -43.4185] },
  { nome: 'Poço Rico', coords: [-21.7658, -43.3402] },
  { nome: 'Costa Carvalho', coords: [-21.7695, -43.3328] },
];

const normalizar = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function Relatar({ regiaoSelecionada, aoVoltar, aoEnviar }) {
  const [tipo, setTipo] = useState('Alagamento');
  const [endereco, setEndereco] = useState('');
  const [descricao, setDescricao] = useState('');
  const [coords, setCoords] = useState(COORDENADAS_BAIRROS[regiaoSelecionada] || [-21.7642, -43.3503]);
  const [bairroDetectado, setBairroDetectado] = useState('');
  const [sugestoes, setSugestoes] = useState([]);
  const [localConfirmado, setLocalConfirmado] = useState('');
  const [gpsStatus, setGpsStatus] = useState('');
  const [fotoNome, setFotoNome] = useState('');
  const [enviando, setEnviando] = useState(false);

  const tipos = [
    { nome: 'Alagamento', icone: <Waves size={28} className="text-blue-700" /> },
    { nome: 'Queda de árvore', icone: <Trees size={28} className="text-emerald-800" /> },
    { nome: 'Deslizamento', icone: <Mountain size={28} className="text-amber-800" /> },
    { nome: 'Via interditada', icone: <Ban size={28} className="text-red-600" /> },
  ];

  const buscarLocalInstantaneo = (texto) => {
    const apenasVia = texto.split(/[,-]/)[0].replace(/\s+\d+.*$/, '').trim();
    const viaNorm = normalizar(apenasVia);
    if (viaNorm.length < 3) return [];

    const achados = [];
    RUAS_PRINCIPAIS_JF.forEach((r) => {
      const rNorm = normalizar(r.nome);
      if (rNorm.includes(viaNorm) || viaNorm.includes(rNorm)) {
        const label = `${r.nome} - ${r.bairro}`;
        if (!achados.some((a) => a.label === label)) {
          achados.push({ label, rua: r.nome, bairro: r.bairro, coords: r.coords });
        }
      }
    });
    return achados;
  };
  const buscarRedeComTimeout = async (texto) => {
    const apenasVia = texto.split(/[,-]/)[0].replace(/\s+\d+.*$/, '').trim();
    if (apenasVia.length < 3) return [];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    try {
      const q = encodeURIComponent(`${apenasVia} Juiz de Fora`);
      const resp = await fetch(`https://komoot.io{q}&lat=-21.7642&lon=-43.3503&limit=5`, {
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!resp.ok) return [];
      const data = await resp.json();
      const lista = [];
      (data?.features || []).forEach((f) => {
        const [lon, lat] = f.geometry?.coordinates || [];
        const props = f.properties || {};
        const ehCentro = Math.abs(lat - -21.7642) < 0.0005 && Math.abs(lon - -43.3503) < 0.0005;
        if (!ehCentro && lat >= -22.05 && lat <= -21.50 && lon >= -43.65 && lon <= -43.10) {
          const rua = props.name || apenasVia;
          const bairro = props.district || props.suburb || props.locality || '';
          const label = [rua, bairro].filter(Boolean).join(' - ');
          if (!lista.some((i) => i.label === label)) {
            lista.push({ label, rua, bairro, coords: [lat, lon] });
          }
        }
      });
      return lista;
    } catch {
      clearTimeout(timer);
      return [];
    }
  };

  useEffect(() => {
    if (!endereco.trim() || endereco.trim().length < 3 || localConfirmado) {
      setSugestoes([]);
      return;
    }
    const locais = buscarLocalInstantaneo(endereco);
    setSugestoes(locais);
    if (locais.length > 0) return;

    const timer = setTimeout(async () => {
      const daRede = await buscarRedeComTimeout(endereco);
      if (daRede.length > 0) setSugestoes(daRede);
    }, 300);
    return () => clearTimeout(timer);
  }, [endereco, localConfirmado]);

  const selecionarSugestao = (item) => {
    const matchNum = endereco.match(/\d+/);
    const numDigitado = matchNum ? ` ${matchNum[0]}` : '';
    const textoFinal = `${item.rua}${numDigitado}${item.bairro ? ` - ${item.bairro}` : ''}`;
    setEndereco(textoFinal);
    setCoords(item.coords);
    if (item.bairro) setBairroDetectado(item.bairro);
    setLocalConfirmado(item.label);
    setSugestoes([]);
  };

  const usarLocalizacao = () => {
    setGpsStatus('Capturando GPS...');
    setLocalConfirmado('');
    setSugestoes([]);
    if (!navigator.geolocation) {
      setGpsStatus('GPS indisponível neste aparelho.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setCoords([lat, lon]);
        setGpsStatus(`Localização exata capturada! (±${Math.round(pos.coords.accuracy)}m)`);
        try {
          const resp = await fetch(`https://openstreetmap.org{lat}&lon=${lon}`);
          const info = await resp.json();
          const rua = info?.address?.road || info?.address?.pedestrian || '';
          const bairro = info?.address?.suburb || info?.address?.neighbourhood || '';
          if (bairro) setBairroDetectado(bairro);
          const textoAuto = [rua, bairro].filter(Boolean).join(' - ');
          if (textoAuto && !endereco.trim()) setEndereco(textoAuto);
        } catch {}
      },
      () => setGpsStatus('Permissão de GPS negada. Digite a rua ou bairro acima.'),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };

  const enviar = async (e) => {
    e.preventDefault();
    if (!endereco.trim() || enviando) return;

    setEnviando(true);
    let coordsFinais = coords;
    let bairroFinal = bairroDetectado || (regiaoSelecionada || 'Juiz de Fora • Toda a Cidade').replace('Juiz de Fora • ', '');

    if (!gpsStatus.includes('capturada') && !localConfirmado) {
      const instantaneos = buscarLocalInstantaneo(endereco.trim());
      if (instantaneos[0]) {
        coordsFinais = instantaneos[0].coords;
        bairroFinal = instantaneos[0].bairro;
      } else {
        const rede = await buscarRedeComTimeout(endereco.trim());
        if (rede[0]) {
          coordsFinais = rede[0].coords;
          if (rede[0].bairro) bairroFinal = rede[0].bairro;
        } else {
          const textoNorm = normalizar(endereco);
          const bairroMatch = BAIRROS_CONHECIDOS_JF.find((b) => textoNorm.includes(normalizar(b.nome)));
          if (bairroMatch) {
            coordsFinais = bairroMatch.coords;
            bairroFinal = bairroMatch.nome;
          }
        }
      }
    }

    const agora = new Date();
    const horaInicio = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;

    try {
      await aoEnviar({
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
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="p-4 md:p-8 pb-24 max-w-2xl mx-auto space-y-5">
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
                    ativo ? 'border-blue-600 bg-blue-50/70 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  {item.icone}
                  <span className="text-xs md:text-sm font-bold text-slate-900">{item.nome}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5 relative">
          <label className="block text-sm font-bold text-blue-950">Local da ocorrência</label>
          <div className="relative">
            <MapPin size={18} className="absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              required
              placeholder="Digite a rua e bairro (ex.: Rua Goiás 233, São Bernardo)"
              value={endereco}
              onChange={(e) => {
                setEndereco(e.target.value);
                setLocalConfirmado('');
                setBairroDetectado('');
                if (gpsStatus) setGpsStatus('');
              }}
              className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
            />
          </div>

          {sugestoes.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden divide-y divide-slate-100">
              {sugestoes.map((sug, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selecionarSugestao(sug)}
                  className="w-full text-left px-3.5 py-2.5 text-xs hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
                >
                  <Search size={14} className="text-blue-600 shrink-0" />
                  <span className="font-bold text-slate-800">{sug.label}</span>
                </button>
              ))}
            </div>
          )}

          {localConfirmado && (
            <p className="text-xs text-emerald-700 font-bold flex items-center gap-1.5 px-1">
              <CheckCircle2 size={14} /> Local confirmado no mapa: {localConfirmado}
            </p>
          )}

          <button
            type="button"
            onClick={usarLocalizacao}
            className="w-full py-2.5 px-4 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <Crosshair size={16} /> Usar minha localização exata (GPS)
          </button>
          {gpsStatus && <p className="text-xs text-blue-700 font-semibold text-center">{gpsStatus}</p>}
        </div>

        <div>
          <label className="block text-sm font-bold text-blue-950 mb-1.5">Descreva o que aconteceu</label>
          <textarea
            rows={3}
            placeholder="Conte detalhes sobre a ocorrência... (ex.: ponto de referência, situação)"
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
            <p className="font-bold text-slate-900">Não se exponha ao risco para registrar</p>
            <p className="text-slate-600 mt-0.5">Em caso de emergência, ligue 199 (Defesa Civil) ou 193 (Bombeiros).</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-extrabold text-sm shadow-sm cursor-pointer"
        >
          {enviando ? 'Registrando relato...' : 'Enviar relato'}
        </button>
      </form>
    </div>
  );
}
