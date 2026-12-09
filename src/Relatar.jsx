 import React, { useState, useEffect, useRef } from 'react';
import {
  Waves,
  Trees,
  Mountain,
  Ban,
  Crosshair,
  Search,
  MapPin,
  Camera,
  ChevronLeft,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import L from 'leaflet';

const RUAS_PRINCIPAIS_JF = [
  { nome: 'Rua Joaquim Marques Coimbra', bairro: 'Marumbi', coords: [-21.7478, -43.3142] },
  { nome: 'Rua Antônio Ribeiro de Almeida', bairro: 'Linhares', coords: [-21.7495, -43.3182] },
  { nome: 'Rua Benjamin Constant', bairro: 'Centro', coords: [-21.7634, -43.3468] },
  { nome: 'Estrada Engenheiro Gentil Forn', bairro: 'Morro da Glória', coords: [-21.7518, -43.3662] },
  { nome: 'Rua Luiz Zuddio', bairro: 'Serro Azul', coords: [-21.7412, -43.3845] },
  { nome: 'Rua Luiz Rocha', bairro: 'Eldorado', coords: [-21.7375, -43.3541] },
  { nome: 'Rua Antônio Chimico Corrêa', bairro: 'Bom Clima', coords: [-21.7341, -43.3298] },
  { nome: 'Rua Luiz José Esteves', bairro: 'São Bernardo', coords: [-21.7495, -43.3324] },
  { nome: 'Rua Carlos Alves', bairro: 'Bonfim', coords: [-21.7556, -43.3292] },
  { nome: 'Rua Dr. Geraldo Paleta', bairro: 'Santa Rita', coords: [-21.7589, -43.3258] },
  { nome: 'Rua Miguel Jacob', bairro: 'Grajaú', coords: [-21.7615, -43.3285] },
  { nome: 'Rua João Luiz Alves', bairro: 'Vila Ideal', coords: [-21.7712, -43.3364] },
  { nome: 'Rua Antônio Hespanhol Celeste', bairro: 'Jardim Olímpia', coords: [-21.7785, -43.3392] },
  { nome: 'Rua Dr. Augusto Eckmann', bairro: 'Jardim Natal', coords: [-21.7248, -43.3765] },
  { nome: 'Rua Bernardo Mascarenhas', bairro: 'Fábrica', coords: [-21.7425, -43.3618] },
  { nome: 'Estrada Athos Branco da Rosa', bairro: 'Parque Serra Verde', coords: [-21.7689, -43.3115] },
  { nome: 'Rua Jorge Angel Livraga', bairro: 'Solidariedade', coords: [-21.7312, -43.3412] },
  { nome: 'Rua José Claro Dia', bairro: 'Dom Bosco', coords: [-21.7782, -43.3621] },
  { nome: 'Rua Ouro Fino', bairro: 'Bonfim', coords: [-21.7542, -43.3275] },
  { nome: 'Rua Cosette de Alencar', bairro: 'Morro da Glória', coords: [-21.7538, -43.3612] },
  { nome: 'Rua Maria Florice dos Santos', bairro: 'Três Moinhos', coords: [-21.7521, -43.3198] },
  { nome: 'Rua Missões', bairro: 'Meggliolário', coords: [-21.7485, -43.3265] },
  { nome: 'Rua João Luzia', bairro: 'Linhares', coords: [-21.7456, -43.3098] },
  { nome: 'Rua Tenente Lucas Drumond', bairro: 'Jardim Natal', coords: [-21.7265, -43.3742] },
  { nome: 'Rua Pretestato Silva', bairro: 'Santa Cecília', coords: [-21.7765, -43.3512] },
  { nome: 'Rua Artesão Antônio de Oliveira', bairro: 'Adolpho Vireque', coords: [-21.7845, -43.3685] },
  { nome: 'Rua Senador Feliciano Penna', bairro: 'Santa Terezinha', coords: [-21.7438, -43.3472] },
  { nome: 'Rua José Sobreira', bairro: 'Linhares', coords: [-21.7441, -43.3062] },
  { nome: 'Avenida Rio Branco', bairro: 'Centro', coords: [-21.7606, -43.3496] },
  { nome: 'Avenida Brasil', bairro: 'Centro', coords: [-21.7582, -43.3452] },
  { nome: 'Avenida Presidente Itamar Franco', bairro: 'São Mateus', coords: [-21.7718, -43.3585] },
  { nome: 'Avenida Getúlio Vargas', bairro: 'Centro', coords: [-21.7621, -43.3478] },
  { nome: 'Rua Halfeld', bairro: 'Centro', coords: [-21.7612, -43.3489] },
  { nome: 'Avenida Presidente Costa e Silva', bairro: 'São Pedro', coords: [-21.7762, -43.3768] },
  { nome: 'Avenida Juscelino Kubitschek', bairro: 'Benfica', coords: [-21.7015, -43.4182] },
];

const normalizar = (txt) =>
  String(txt || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

export default function Relatar({ regiaoSelecionada, aoVoltar, aoEnviar }) {
  const [tipo, setTipo] = useState('Alagamento');
  const [endereco, setEndereco] = useState('');
  const [bairroDetectado, setBairroDetectado] = useState('');
  const [descricao, setDescricao] = useState('');
  const [coords, setCoords] = useState([-21.7606, -43.3496]);
  const [sugestoes, setSugestoes] = useState([]);
  const [statusBusca, setStatusBusca] = useState('');
  const [buscandoRua, setBuscandoRua] = useState(false);
  const [fotoNome, setFotoNome] = useState('');
  const [enviando, setEnviando] = useState(false);

  const miniMapContainerRef = useRef(null);
  const miniMapRef = useRef(null);
  const markerRef = useRef(null);

  const tipos = [
    { nome: 'Alagamento', icone: <Waves size={22} className="text-[#155EEF]" /> },
    { nome: 'Queda de árvore', icone: <Trees size={22} className="text-[#159B67]" /> },
    { nome: 'Deslizamento', icone: <Mountain size={22} className="text-[#F28C28]" /> },
    { nome: 'Via interditada', icone: <Ban size={22} className="text-[#E5484D]" /> },
  ];

  useEffect(() => {
    if (!miniMapContainerRef.current || miniMapRef.current) return;

    const map = L.map(miniMapContainerRef.current, {
      center: coords,
      zoom: 16,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const iconePino = L.divIcon({
      className: 'custom-pin-ajuste',
      html: '<div style="width:26px;height:26px;border-radius:9999px;background:#E5484D;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.35);"></div>',
      iconSize:[26, 26],
      iconAnchor:[13, 13],
    });

    const marker = L.marker(coords, { draggable: true, icon: iconePino }).addTo(map);
    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      setCoords([pos.lat, pos.lng]);
    });

    map.on('click', (e) => {
      marker.setLatLng(e.latlng);
      setCoords([e.latlng.lat, e.latlng.lng]);
    });

    miniMapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      miniMapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (miniMapRef.current && markerRef.current) {
      markerRef.current.setLatLng(coords);
      miniMapRef.current.setView(coords, 17);
    }
  }, [coords]);

  useEffect(() => {
    const q = normalizar(endereco);
    if (q.length < 3) {
      setSugestoes([]);
      return;
    }
    const filtradas = RUAS_PRINCIPAIS_JF.filter(
      (r) => normalizar(r.nome).includes(q) || normalizar(r.bairro).includes(q)
    )
      .slice(0, 5)
      .map((r) => ({
        label: `${r.nome} - ${r.bairro}`,
        bairro: r.bairro,
        coords: r.coords,
      }));
    setSugestoes(filtradas);
  }, [endereco]);

    const buscarRuaExata = async (textoBusca) => {
    const limpo = String(textoBusca || endereco).trim();
    if (limpo.length < 3) {
      setStatusBusca('Digite o nome da rua ou bairro para localizar.');
      return;
    }

    const ruaBusca = limpo.split(' - ')[0].trim();
    const q = normalizar(ruaBusca);
    const localMatch = RUAS_PRINCIPAIS_JF.find(
      (r) => normalizar(r.nome).includes(q) || q.includes(normalizar(r.nome))
    );

    setBuscandoRua(true);
    setStatusBusca('Buscando ponto exato da rua em Juiz de Fora...');
     try {
      const photonUrl = 'https://komoot.io' + encodeURIComponent(ruaBusca + ', Juiz de Fora, MG') + '&lat=-21.7606&lon=-43.3496&limit=5';
     `${ruaBusca} Juiz de Fora MG`
   )}&lat=-21.7606&lon=-43.3496&limit=5`;
   const respPhoton = await fetch(photonUrl);
   const dataPhoton = await respPhoton.json();
   const feat = Array.isArray(dataPhoton?.features)
     ? dataPhoton.features.find((f) => {
         const [lon, lat] = f.geometry?.coordinates || [];
         return lat >= -21.95 && lat <= -21.55 && lon >= -43.6 && lon <= -43.15;
       })
     : null;

   if (feat) {
     const [lon, lat] = feat.geometry.coordinates;
     setCoords([Number(lat), Number(lon)]);
     setStatusBusca(`Localizada: ${ruaBusca} - Juiz de Fora`);
     setSugestoes([]);
     return;
   }

      const consulta = localMatch
        ? `${localMatch.nome}, ${localMatch.bairro}, Juiz de Fora, MG, Brasil`
        : `${ruaBusca}, Juiz de Fora, MG, Brasil`;

      const url = `https://openstreetmap.org{encodeURIComponent(
        consulta
      )}`;
      const resp = await fetch(url);
      const lista = await resp.json();

      const emJF = Array.isArray(lista)
        ? lista.find((it) => {
            const lat = Number(it.lat);
            const lon = Number(it.lon);
            return lat >= -21.95 && lat <= -21.55 && lon >= -43.6 && lon <= -43.15;
          }) || lista[0]
        : null;

      if (emJF) {
        setCoords([Number(emJF.lat), Number(emJF.lon)]);
        if (localMatch) setBairroDetectado(localMatch.bairro);
        setStatusBusca(
          `Localizada: ${localMatch ? `${localMatch.nome} - ${localMatch.bairro}` : emJF.display_name.split(',').slice(0, 2).join(',')}`
        );
        setSugestoes([]);
        return;
      }
    } catch {
      // usa fallback local abaixo
    } finally {
      setBuscandoRua(false);
    }

    if (localMatch) {
      setCoords([...localMatch.coords]);
      setBairroDetectado(localMatch.bairro);
      setStatusBusca(`Localizada: ${localMatch.nome} - ${localMatch.bairro}`);
      setSugestoes([]);
    } else {
      setStatusBusca('Rua não encontrada — toque no ponto exato no mapa abaixo.');
    }
  };

  const selecionarSugestao = (item) => {
    setEndereco(item.label);
    if (item.bairro) setBairroDetectado(item.bairro);
    setSugestoes([]);
    buscarRuaExata(item.label);
  };

  const usarGps = () => {
    if (!navigator.geolocation) {
      setStatusBusca('GPS indisponível neste navegador.');
      return;
    }
    setStatusBusca('Obtendo localização atual...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setCoords([lat, lon]);
        setStatusBusca('Localização confirmada pelo GPS.');
        try {
          const resp = await fetch(
            `https://arcgis.com{lon},${lat}`
          );
          const data = await resp.json();
          const addr = data?.address;
          if (addr) {
            const rua = addr.Address || addr.ShortLabel || 'Localização via GPS';
            const bairro = addr.Neighborhood || addr.District || '';
            setEndereco(`${rua}${bairro ? ` - ${bairro}` : ''}`);
            if (bairro) setBairroDetectado(bairro);
          }
        } catch {
          if (!endereco) setEndereco(`GPS (${lat.toFixed(4)}, ${lon.toFixed(4)})`);
        }
      },
      () => setStatusBusca('Não foi possível acessar o GPS. Digite a rua abaixo.'),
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
      await aoEnviar({
        tipo,
        titulo: tipo,
        endereco: endereco.trim(),
        local: endereco.trim(),
        bairro: bairroDetectado,
        regiao: regiaoSelecionada,
        descricao: descricao.trim(),
        coords,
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

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-3.5 text-[#66758A]" />
              <input
                type="text"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                onBlur={() => buscarRuaExata(endereco)}
                placeholder="Digite a rua, avenida ou bairro..."
                className="w-full h-[48px] pl-10 pr-3 rounded-[12px] border border-slate-200 bg-slate-50 text-sm text-[#17243B] focus:bg-white focus:border-[#155EEF] focus:outline-none"
              />
            </div>
            <button
              type="button"
              disabled={buscandoRua}
              onClick={() => buscarRuaExata(endereco)}
              className="h-[48px] px-4 rounded-[12px] bg-[#0B1F4D] active:bg-[#155EEF] disabled:opacity-60 text-white font-extrabold text-xs shrink-0 cursor-pointer"
            >
              {buscandoRua ? '...' : 'Localizar'}
            </button>
          </div>

          {statusBusca && (
            <p className="text-[11px] font-semibold text-[#159B67] flex items-center gap-1.5">
              <CheckCircle2 size={14} className="shrink-0" /> <span>{statusBusca}</span>
            </p>
          )}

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

          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-[#66758A]">
              Confirmação automática no mapa (toque se precisar ajustar):
            </p>
            <div
              ref={miniMapContainerRef}
              className="w-full h-48 rounded-[14px] border border-slate-200 overflow-hidden z-0"
            />
          </div>
        </section>

        <section className="bg-white border border-slate-200/90 rounded-[20px] p-4 shadow-sm space-y-3">
          <label className="text-xs font-extrabold uppercase tracking-wide text-[#0B1F4D] block">
            3. Detalhes adicionais (opcional)
          </label>
          <textarea
            rows={3}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Ex.: Trecho totalmente interditado por deslizamento. Desvio pela Rua Sebastião Rodrigues..."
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
