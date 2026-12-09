 import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import {
  ArrowLeft,
  Navigation,
  Search,
  MapPin,
  Camera,
  CheckCircle2,
  Waves,
  Trees,
  Mountain,
  Ban,
} from 'lucide-react';

const RUAS_PRINCIPAIS_JF = [
  { nome: 'Rua Joaquim Marques Coimbra', bairro: 'Marumbi', coords: [-21.7488, -43.3215] },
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
  { nome: 'Estrada Athos Branco da Rosa', bairro: 'Parque Serra Verde', coords: [-21.7532, -43.3228] },
  { nome: 'Rua Jorge Angel Livraga', bairro: 'Solidariedade', coords: [-21.7312, -43.3412] },
  { nome: 'Rua José Claro Dia', bairro: 'Dom Bosco', coords: [-21.7782, -43.3621] },
  { nome: 'Rua Ouro Fino', bairro: 'Bonfim', coords: [-21.7542, -43.3275] },
  { nome: 'Rua Cosette de Alencar', bairro: 'Morro da Glória', coords: [-21.7538, -43.3612] },
  { nome: 'Rua Maria Florice dos Santos', bairro: 'Três Moinhos', coords: [-21.7521, -43.3255] },
  { nome: 'Rua Missões', bairro: 'Meggliolário', coords: [-21.7485, -43.3265] },
  { nome: 'Rua João Luzia', bairro: 'Linhares', coords: [-21.7485, -43.3188] },
  { nome: 'Rua Tenente Lucas Drumond', bairro: 'Jardim Natal', coords: [-21.7265, -43.3742] },
  { nome: 'Rua Pretestato Silva', bairro: 'Santa Cecília', coords: [-21.7765, -43.3512] },
  { nome: 'Rua Artesão Antônio de Oliveira', bairro: 'Adolpho Vireque', coords: [-21.7845, -43.3685] },
  { nome: 'Rua Senador Feliciano Penna', bairro: 'Santa Terezinha', coords: [-21.7438, -43.3472] },
  { nome: 'Rua José Sobreira', bairro: 'Linhares', coords: [-21.7492, -43.3175] },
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
      zoom: 15,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const iconePino = L.divIcon({
      className: 'custom-pin-ajuste',
      html: '<div style="width:26px;height:26px;border-radius:9999px;background:#E5484D;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.35);"></div>',
      **`iconSize: [26, 26]`**,
      **`iconAnchor: [13, 13]`**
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
      miniMapRef.current.setView(coords, 15);
    }
  }, [coords]);

  useEffect(() => {
    const q = normalizar(endereco);
    if (q.length < 2) {
      setSugestoes([]);
      return;
    }
    const filtradas = RUAS_PRINCIPAIS_JF.filter(
      (r) => normalizar(r.nome).includes(q) || normalizar(r.bairro).includes(q)
    )
      .slice(0, 6)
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
    setStatusBusca('Buscando rua e bairro em Juiz de Fora...');

    try {
      const ruaSemPrefixo = ruaBusca
        .replace(/^(rua|avenida|av\.?|estrada|travessa|praça|praca)\s+/i, '')
        .trim();
      const viaCepUrl =
        'https://viacep.com.br' +
        encodeURIComponent(ruaSemPrefixo) +
        '/json/';
      const respCep = await fetch(viaCepUrl);
      const listaCep = await respCep.json();
      const primeiroCep = Array.isArray(listaCep) ? listaCep[0] : null;
      const bairroOficial = primeiroCep?.bairro || localMatch?.bairro || '';

      const consultaOsm = bairroOficial
        ? `${ruaBusca}, ${bairroOficial}, Juiz de Fora, MG, Brasil`
        : `${ruaBusca}, Juiz de Fora, MG, Brasil`;

      const nomUrl =
        'https://openstreetmap.org' +
        encodeURIComponent(consultaOsm);
      const respNom = await fetch(nomUrl);
      const listaNom = await respNom.json();
      const emJF = Array.isArray(listaNom)
        ? listaNom.find((it) => {
            const lat = Number(it.lat);
            const lon = Number(it.lon);
            return lat >= -21.95 && lat <= -21.55 && lon >= -43.6 && lon <= -43.15;
          })
        : null;

      if (emJF) {
        setCoords([Number(emJF.lat), Number(emJF.lon)]);
        if (bairroOficial) setBairroDetectado(bairroOficial);
        setStatusBusca(
          `Localizada: ${primeiroCep?.logradouro || ruaBusca}${bairroOficial ? ` - ${bairroOficial}` : ''}`
        );
        setSugestoes([]);
        return;
      }

      if (bairroOficial) {
        const respBairro = await fetch(
          'https://openstreetmap.org' +
            encodeURIComponent(`${bairroOficial}, Juiz de Fora, MG, Brasil`)
        );
        const listaBairro = await respBairro.json();
        if (Array.isArray(listaBairro) && listaBairro[0]) {
          setCoords([Number(listaBairro[0].lat), Number(listaBairro[0].lon)]);
          setBairroDetectado(bairroOficial);
          setStatusBusca(`Bairro localizado: ${bairroOficial} — toque na rua exata no mapa`);
          setSugestoes([]);
          return;
        }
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
      setStatusBusca('GPS indisponível neste aparelho — toque no mapa abaixo.');
      return;
    }
    setStatusBusca('Obtendo sua posição GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords([pos.coords.latitude, pos.coords.longitude]);
        if (!endereco) setEndereco('Localização atual (GPS)');
        setStatusBusca('Localização GPS capturada com sucesso!');
      },
      () => {
        setStatusBusca('Permissão de GPS negada — digite a rua ou toque no mapa.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);

    const agora = new Date();
    const hora = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const regiaoLimpa = String(regiaoSelecionada || '').replace('Juiz de Fora • ', '');
    const localFinal =
      bairroDetectado || (regiaoLimpa && regiaoLimpa !== 'Toda a Cidade' ? regiaoLimpa : 'Juiz de Fora');

    await aoEnviar({
      tipo,
      titulo: `${tipo} • ${endereco.trim() || localFinal}`,
      local: localFinal,
      endereco: endereco.trim() || localFinal,
      descricao: descricao.trim(),
      hora,
      status: 'Ativo',
      coords,
    });

    setEnviando(false);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 pt-5 pb-28 space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={aoVoltar}
          className="w-10 h-10 rounded-[14px] bg-white border border-slate-200 flex items-center justify-center text-[#0B1F4D] shadow-xs cursor-pointer"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-extrabold text-[#0B1F4D] leading-tight">Reportar Ocorrência</h1>
          <p className="text-xs font-medium text-[#66758A]">Ajude moradores a evitarem áreas de risco agora</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <section className="bg-white border border-slate-200/90 rounded-[20px] p-4 shadow-sm space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1F4D]">
            1. Qual ocorrência você está vendo?
          </h2>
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
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1F4D]">
              2. Onde está acontecendo?
            </h2>
            <span className="text-[11px] font-bold text-[#155EEF] truncate">{regiaoSelecionada}</span>
          </div>

          <button
            type="button"
            onClick={usarGps}
            className="w-full h-[46px] rounded-[14px] bg-[#EAF3FF] hover:bg-[#dcebff] border border-[#155EEF]/25 text-[#155EEF] font-extrabold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Navigation size={15} /> Usar minha localização (GPS)
          </button>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-3.5 text-[#66758A]" />
              <input
                type="text"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    buscarRuaExata(endereco);
                  }
                }}
                placeholder="Digite a rua, avenida ou bairro"
                className="w-full h-[46px] pl-10 pr-3 rounded-[14px] border border-slate-300 text-sm text-[#17243B] focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/20 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => buscarRuaExata(endereco)}
              disabled={buscandoRua}
              className="px-4 h-[46px] rounded-[14px] bg-[#0B1F4D] text-white font-bold text-xs shrink-0 cursor-pointer disabled:opacity-60"
            >
              {buscandoRua ? '...' : 'Localizar'}
            </button>
          </div>

          {statusBusca && (
            <p className="text-xs font-semibold text-[#159B67] flex items-center gap-1.5">
              <CheckCircle2 size={14} className="shrink-0" /> {statusBusca}
            </p>
          )}

          {sugestoes.length > 0 && (
            <div className="border border-slate-200 rounded-[14px] divide-y divide-slate-100 overflow-hidden bg-white shadow-sm">
              {sugestoes.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => selecionarSugestao(item)}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-bold text-[#17243B] hover:bg-[#EAF3FF] flex items-center gap-2 cursor-pointer"
                >
                  <MapPin size={14} className="text-[#155EEF] shrink-0" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          )}

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold text-[#66758A]">
              Confirmação automática no mapa (toque se precisar ajustar):
            </p>
            <div
              ref={miniMapContainerRef}
            <div
              ref={miniMapContainerRef}
              className="w-full h-48 rounded-[16px] overflow-hidden border border-slate-200 z-0"
            />
          </div>
        </section>

        <section className="bg-white border border-slate-200/90 rounded-[20px] p-4 shadow-sm space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1F4D]">
            3. Detalhes adicionais (opcional)
          </h2>

          <textarea
            rows={3}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Ex: Água subindo rápido perto da esquina, carros não estão passando..."
            className="w-full p-3.5 rounded-[14px] border border-slate-300 text-sm text-[#17243B] focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/20 focus:outline-none resize-none"
          />

          <label className="w-full h-12 rounded-[14px] border border-dashed border-slate-300 hover:border-[#155EEF] text-xs font-bold text-[#66758A] flex items-center justify-center gap-2 cursor-pointer">
            <Camera size={16} className="text-[#155EEF]" />
            <span>{fotoNome ? `Foto selecionada: ${fotoNome}` : 'Anexar foto do local'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setFotoNome(e.target.files?.[0]?.name || '')}
            />
          </label>
        </section>

        <button
          type="submit"
          disabled={enviando}
          className="w-full h-12 rounded-[16px] bg-[#155EEF] hover:bg-[#124ec9] text-white font-extrabold text-sm shadow-lg shadow-[#155EEF]/25 transition cursor-pointer disabled:opacity-60"
        >
          {enviando ? 'Enviando ocorrência...' : 'Reportar Ocorrência'}
        </button>
      </form>
    </div>
  );
}
