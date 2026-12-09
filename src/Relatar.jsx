 import React, { useState, useEffect } from 'react';
import { Waves, Trees, Mountain, Ban, MapPin, Crosshair, Camera, AlertTriangle, Search, CheckCircle2, ChevronLeft } from 'lucide-react';

const COORDENADAS_BAIRROS = {
  'Juiz de Fora • Toda a Cidade': [-21.7642, -43.3503],
  'Juiz de Fora • Centro': [-21.7618, -43.3496],
  'Juiz de Fora • São Pedro': [-21.7765, -43.3725],
  'Juiz de Fora • Benfica': [-21.6936, -43.4419],
  'Juiz de Fora • Zona Sul': [-21.7912, -43.3568],
  'Juiz de Fora • Zona Leste': [-21.7589, -43.3285],
};

const RUAS_PRINCIPAIS_JF = [
  // Interdições recentes e ocorrências (Relatório PJF / Defesa Civil)
  { nome: 'Rua Joaquim Marques Coimbra', bairro: 'Marumbi', coords: [-21.7512, -43.3145] },
  { nome: 'Rua Antônio Ribeiro de Almeida', bairro: 'Linhares', coords: [-21.7508, -43.3195] },
  { nome: 'Rua Benjamin Constant', bairro: 'Centro', coords: [-21.7595, -43.3472] },

  // Vias com histórico de interdição / encostas em Juiz de Fora
  { nome: 'Estrada Engenheiro Gentil Forn', bairro: 'Morro da Glória / Vale do Ipê', coords: [-21.7565, -43.3635] },
  { nome: 'Rua Luiz Zuddio', bairro: 'Serro Azul', coords: [-21.7735, -43.3812] },
  { nome: 'Rua Luiz Rocha', bairro: 'Eldorado', coords: [-21.7458, -43.3325] },
  { nome: 'Rua Antônio Chimico Corrêa', bairro: 'Bom Clima', coords: [-21.7385, -43.3385] },
  { nome: 'Rua Luiz José Esteves', bairro: 'São Bernardo', coords: [-21.7552, -43.3338] },
  { nome: 'Rua Carlos Alves', bairro: 'Bonfim', coords: [-21.7618, -43.3325] },
  { nome: 'Rua Dr. Geraldo Paleta', bairro: 'Santa Rita', coords: [-21.7662, -43.3305] },
  { nome: 'Rua Miguel Jacob', bairro: 'Grajaú', coords: [-21.7585, -43.3265] },
  { nome: 'Rua João Luiz Alves', bairro: 'Vila Ideal', coords: [-21.7822, -43.3405] },
  { nome: 'Rua Antônio Hespanhol Celeste', bairro: 'Jardim Olímpia', coords: [-21.7945, -43.3465] },
  { nome: 'Rua Dr. Augusto Eckmann', bairro: 'Jardim Natal', coords: [-21.7245, -43.3865] },
  { nome: 'Rua Bernardo Mascarenhas', bairro: 'Fábrica - Curva da Miséria', coords: [-21.7445, -43.3625] },
  { nome: 'Estrada Athos Branco da Rosa', bairro: 'Parque Serra Verde', coords: [-21.7745, -43.3185] },
  { nome: 'Rua Jorge Angel Livraga', bairro: 'Solidariedade', coords: [-21.7795, -43.3245] },
  { nome: 'Rua José Claro Dia', bairro: 'Dom Bosco', coords: [-21.7715, -43.3622] },
  { nome: 'Rua Ouro Fino', bairro: 'Bonfim', coords: [-21.7625, -43.3315] },
  { nome: 'Rua Cosette de Alencar', bairro: 'Morro da Glória', coords: [-21.7568, -43.3565] },
  { nome: 'Rua Maria Florice dos Santos', bairro: 'Três Moinhos', coords: [-21.7545, -43.3245] },
  { nome: 'Rua Missões', bairro: 'Meggliolário', coords: [-21.7415, -43.3445] },
  { nome: 'Rua João Luzia', bairro: 'Linhares / Três Moinhos', coords: [-21.7525, -43.3228] },
  { nome: 'Rua Tenente Lucas Drumond', bairro: 'Jardim Natal', coords: [-21.7262, -43.3882] },
  { nome: 'Rua Pretestato Silva', bairro: 'Santa Cecília', coords: [-21.7785, -43.3468] },
  { nome: 'Rua Artesão Antônio de Oliveira', bairro: 'Adolpho Vireque', coords: [-21.7712, -43.3945] },
  { nome: 'Rua Senador Feliciano Penna', bairro: 'Santa Terezinha', coords: [-21.7465, -43.3442] },
  { nome: 'Rua José Sobreira', bairro: 'Linhares', coords: [-21.7512, -43.3188] },

  // Corredores e vias principais já cadastradas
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
   { nome: 'Marumbi', coords: [-21.7512, -43.3145] },
  { nome: 'Eldorado', coords: [-21.7458, -43.3325] },
  { nome: 'Bom Clima', coords: [-21.7385, -43.3385] },
  { nome: 'Grajaú', coords: [-21.7585, -43.3265] },
  { nome: 'Jardim Natal', coords: [-21.7245, -43.3865] },
  { nome: 'Três Moinhos', coords: [-21.7545, -43.3245] },
  { nome: 'Santa Terezinha', coords: [-21.7465, -43.3442] },
  { nome: 'Santa Cecília', coords: [-21.7785, -43.3468] },
  { nome: 'Morro da Glória', coords: [-21.7568, -43.3565] },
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
    { nome: 'Alagamento', icone: <Waves size={26} className="text-[#155EEF]" /> },
    { nome: 'Queda de árvore', icone: <Trees size={26} className="text-[#159B67]" /> },
    { nome: 'Deslizamento', icone: <Mountain size={26} className="text-[#F28C28]" /> },
    { nome: 'Via interditada', icone: <Ban size={26} className="text-[#E5484D]" /> },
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
      const host = 'photon.' + 'komoot.' + 'io';
      const resp = await fetch(`https://${host}/api/?q=${q}&lat=-21.7642&lon=-43.3503&limit=5`, {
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
    setLocalConfirmado(textoFinal);
    setSugestoes([]);
  };

  const usarGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('GPS indisponível neste navegador.');
      return;
    }
    setGpsStatus('Obtendo localização atual...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setCoords([lat, lon]);
        try {
          const resp = await fetch(`https://openstreetmap.org{lat}&lon=${lon}`);
          const data = await resp.json();
          const addr = data?.address || {};
          const rua = addr.road || addr.pedestrian || 'Localização via GPS';
          const num = addr.house_number ? ` ${addr.house_number}` : '';
          const bairro = addr.suburb || addr.neighbourhood || addr.city_district || '';
          const texto = `${rua}${num}${bairro ? ` - ${bairro}` : ''}`;
          setEndereco(texto);
          if (bairro) setBairroDetectado(bairro);
          setLocalConfirmado(texto);
          setGpsStatus('Localização confirmada pelo GPS.');
        } catch {
          const texto = `GPS (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
          setEndereco(texto);
          setLocalConfirmado(texto);
          setGpsStatus('Coordenadas GPS capturadas.');
        }
      },
      () => setGpsStatus('Não foi possível acessar o GPS. Digite a rua ou bairro abaixo.'),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

     const handleSubmit = async (e) => {
    e.preventDefault();
    if (!endereco.trim()) {
      alert('Informe a rua, ponto de referência ou use o botão de GPS.');
      return;
    }

    setEnviando(true);
    try {
      let coordsFinais = coords;

      if (!gpsStatus) {
        try {
          const ruaLimpa = endereco.split(' - ')[0].trim();
          const query = encodeURIComponent(`${ruaLimpa}, Juiz de Fora, MG`);
          const url = `https://komoot.io{query}&lat=-21.7606&lon=-43.3496&limit=3`;
          const resp = await fetch(url);
          const data = await resp.json();
          const features = Array.isArray(data?.features) ? data.features : [];
          const emJF = features.find((f) => {
            const [lon, lat] = f.geometry?.coordinates || [];
            return lat >= -21.90 && lat <= -21.60 && lon >= -43.55 && lon <= -43.20;
          });
          if (emJF) {
            const [lon, lat] = emJF.geometry.coordinates;
            coordsFinais = [lat, lon];
          }
        } catch {
          // Mantém coords da sugestão se offline
        }
      }

      await aoEnviar({
        tipo,
        titulo: tipo,
        endereco: endereco.trim(),
        local: endereco.trim(),
        bairro: bairroDetectado,
        regiao: regiaoSelecionada,
        descricao: descricao.trim(),
        coords: coordsFinais,
        fotoNome,
      });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-3.5 sm:px-6 pt-3 pb-28 space-y-4 overflow-x-hidden">
      <header className="bg-[#0B1F4D] text-white rounded-[20px] p-4 flex items-center justify-between gap-2 shadow-sm">
        <button
          type="button"
          onClick={aoVoltar}
          className="h-11 px-3 rounded-[12px] bg-white/10 active:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <ChevronLeft size={18} />
          <span>Voltar</span>
        </button>
        <div className="text-right">
          <span className="text-[11px] font-semibold text-[#16C7E8] block">Comunidade Juiz de Fora</span>
          <h1 className="text-base font-extrabold tracking-tight">Reportar Ocorrência</h1>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <section className="bg-white border border-slate-200/90 rounded-[20px] p-4 shadow-sm space-y-3">
          <label className="text-xs font-extrabold uppercase tracking-wide text-[#0B1F4D] block">
            1. Qual ocorrência você está vendo?
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {tipos.map((item) => {
              const ativo = tipo === item.nome;
              return (
                <button
                  key={item.nome}
                  type="button"
                  onClick={() => setTipo(item.nome)}
                  className={`min-h-[86px] rounded-[16px] p-3 border-2 flex flex-col items-center justify-center gap-2 text-center transition cursor-pointer ${
                    ativo
                      ? 'bg-[#EAF3FF] border-[#155EEF] text-[#0B1F4D] shadow-xs'
                      : 'bg-slate-50/70 border-slate-200 text-[#66758A] active:bg-slate-100'
                  }`}
                >
                  {item.icone}
                  <span className="text-xs font-extrabold leading-tight">{item.nome}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-slate-200/90 rounded-[20px] p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-extrabold uppercase tracking-wide text-[#0B1F4D]">
              2. Onde está acontecendo?
            </label>
            <span className="text-[11px] font-bold text-[#155EEF] truncate">{regiaoSelecionada}</span>
          </div>

          <button
            type="button"
            onClick={usarGps}
            className="w-full h-[48px] rounded-[12px] bg-[#EAF3FF] active:bg-blue-100 border border-blue-200 text-[#155EEF] font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <Crosshair size={17} />
            <span>Usar minha localização (GPS)</span>
          </button>

          {gpsStatus && (
            <p className="text-[11px] font-semibold text-[#159B67] flex items-center gap-1.5">
              <CheckCircle2 size={14} /> {gpsStatus}
            </p>
          )}

          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-3.5 text-[#66758A]" />
            <input
              type="text"
              value={endereco}
              onChange={(e) => {
                setEndereco(e.target.value);
                setLocalConfirmado('');
              }}
              placeholder="Digite a rua, avenida ou bairro..."
              className="w-full h-[48px] pl-10 pr-3 rounded-[12px] border border-slate-200 bg-slate-50 text-sm text-[#17243B] focus:bg-white focus:border-[#155EEF] focus:outline-none"
            />
          </div>

          {sugestoes.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-[14px] shadow-md divide-y divide-slate-100 overflow-hidden">
              {sugestoes.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => selecionarSugestao(s)}
                  className="w-full min-h-[46px] px-3.5 py-2.5 text-left text-xs font-bold text-[#17243B] active:bg-[#EAF3FF] flex items-center gap-2 cursor-pointer"
                >
                  <MapPin size={15} className="text-[#155EEF] shrink-0" />
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200/90 rounded-[20px] p-4 shadow-sm space-y-3">
          <label className="text-xs font-extrabold uppercase tracking-wide text-[#0B1F4D] block">
            3. Detalhes adicionais (opcional)
          </label>
          <textarea
            rows={3}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Ex.: Água cobrindo metade da roda, trânsito parado nos dois sentidos..."
            className="w-full rounded-[12px] border border-slate-200 bg-slate-50 p-3 text-sm text-[#17243B] focus:bg-white focus:border-[#155EEF] focus:outline-none"
          />

          <label className="w-full h-[46px] rounded-[12px] border border-dashed border-slate-300 bg-slate-50 active:bg-slate-100 px-3.5 flex items-center justify-center gap-2 text-xs font-bold text-[#66758A] cursor-pointer">
            <Camera size={16} className="text-[#155EEF]" />
            <span>{fotoNome ? `Foto anexada: ${fotoNome}` : 'Anexar foto do local (opcional)'}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => setFotoNome(e.target.files?.[0]?.name || '')}
            />
          </label>
        </section>

        <div className="bg-[#F28C28]/12 border border-[#F28C28]/35 rounded-[14px] p-3 flex items-start gap-2.5 text-[11px] text-[#17243B]">
          <AlertTriangle size={16} className="text-[#C2650E] shrink-0 mt-0.5" />
          <span>Em risco imediato de vida ou deslizamento, ligue <strong>199 (Defesa Civil)</strong> ou <strong>193 (Bombeiros)</strong>.</span>
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="w-full h-[52px] rounded-[14px] bg-[#155EEF] active:bg-blue-700 disabled:opacity-60 text-white font-extrabold text-sm shadow-md cursor-pointer"
        >
          {enviando ? 'Publicando ocorrência...' : 'Reportar Ocorrência'}
        </button>
      </form>
    </div>
  );
}
