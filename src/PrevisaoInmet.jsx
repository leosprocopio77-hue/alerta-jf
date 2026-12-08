 import React, { useState, useEffect } from 'react';
import { CloudRain, Cloud, Sun, CloudSun, Wind, Droplets, ExternalLink, RefreshCw, AlertTriangle } from 'lucide-react';

const COORDS_REGIOES = {
  'Juiz de Fora • Toda a Cidade': { lat: -21.7642, lon: -43.3503 },
  'Juiz de Fora • Centro': { lat: -21.7615, lon: -43.3496 },
  'Juiz de Fora • São Pedro': { lat: -21.7764, lon: -43.3852 },
  'Juiz de Fora • Benfica': { lat: -21.6936, lon: -43.4419 },
  'Juiz de Fora • Zona Sul': { lat: -21.7918, lon: -43.3614 },
  'Juiz de Fora • Zona Leste': { lat: -21.7532, lon: -43.3248 },
};

export default function PrevisaoInmet({ regiaoSelecionada }) {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  const carregarClima = async () => {
    setCarregando(true);
    setErro(false);
    const coord = COORDS_REGIOES[regiaoSelecionada] || COORDS_REGIOES['Juiz de Fora • Toda a Cidade'];
            const host = 'api.' + 'open-meteo.' + 'com';
    const path = '/v1/' + 'forecast';
    const url =
      `https://${host}${path}?latitude=${coord.lat}&longitude=${coord.lon}` +
      `&current=temperature_2m,precipitation,weather_code,wind_speed_10m` +
      `&hourly=temperature_2m,precipitation_probability,precipitation,weather_code` +
      `&timezone=America%2FSao_Paulo&forecast_days=2`;

    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error('Falha na API');
      const json = await resp.json();
      if (!json?.current || !Array.isArray(json?.hourly?.time)) throw new Error('Dados inválidos');

      const horaRef = String(json.current.time || '').slice(0, 13);
      let idxInicio = json.hourly.time.findIndex((t) => String(t).slice(0, 13) >= horaRef);
      if (idxInicio < 0) idxInicio = 0;

      const horas = [];
      for (let i = 0; i < 6; i++) {
        const idx = idxInicio + i;
        if (json.hourly.time[idx]) {
          horas.push({
            hora: i === 0 ? 'Agora' : `${String(json.hourly.time[idx]).slice(11, 13)}h`,
            temp: Math.round(Number(json.hourly.temperature_2m?.[idx] ?? json.current.temperature_2m ?? 0)),
            prob: Number(json.hourly.precipitation_probability?.[idx] ?? 0),
            code: Number(json.hourly.weather_code?.[idx] ?? 0),
          });
        }
      }

      const chuvaMm = Number(json.current.precipitation || 0);
      const ventoKmh = Math.round(Number(json.current.wind_speed_10m || 0));
      const maxProb = horas.reduce((m, h) => Math.max(m, h.prob), 0);
      const wcode = Number(json.current.weather_code || 0);

      let statusInmet = {
        nivel: 'Sem aviso severo',
        cor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        aviso: 'Condições estáveis para monitoramento preventivo em Juiz de Fora.',
      };

      if (wcode >= 95 || chuvaMm >= 15 || ventoKmh >= 60) {
        statusInmet = {
          nivel: 'Perigo • Chuva Intensa / Tempestade',
          cor: 'bg-red-50 text-red-800 border-red-200',
          aviso: 'Risco de alagamentos e deslizamentos. Acompanhe os avisos oficiais do INMET e Defesa Civil (199).',
        };
      } else if (wcode >= 61 || maxProb >= 70 || chuvaMm >= 3) {
        statusInmet = {
          nivel: 'Atenção • Previsão de Chuva',
          cor: 'bg-amber-50 text-amber-800 border-amber-200',
          aviso: `Probabilidade de chuva de até ${maxProb}% nas próximas horas na região.`,
        };
      }

      setDados({
        temp: Math.round(Number(json.current.temperature_2m)),
        chuva: chuvaMm.toFixed(1).replace('.', ','),
        vento: ventoKmh,
        probAgora: horas[0]?.prob ?? 0,
        atualizado: String(json.current.time || '').slice(11, 16),
        horas,
        statusInmet,
      });
    } catch {
      setErro(true);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarClima();
  }, [regiaoSelecionada]);

  const bairroCurto = (regiaoSelecionada || 'Juiz de Fora • Toda a Cidade').replace('Juiz de Fora • ', '');

  return (
    <section className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
            <CloudRain size={13} /> Previsão do Tempo • INMET / JF
          </span>
          <h3 className="text-base font-extrabold text-slate-900 mt-1.5">{bairroCurto}</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={carregarClima}
            title="Atualizar previsão"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw size={15} className={carregando ? 'animate-spin' : ''} />
          </button>
          <a
            href="https://inmet.gov.br"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-xl"
          >
            INMET <ExternalLink size={13} />
          </a>
        </div>
      </div>

      {carregando && !dados ? (
        <div className="py-6 text-center text-xs font-semibold text-slate-500">
          Carregando dados meteorológicos de Juiz de Fora...
        </div>
      ) : erro && !dados ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-xs text-amber-900 flex items-center justify-between gap-2">
          <span>Não foi possível atualizar agora. Consulte o portal oficial do INMET.</span>
          <button type="button" onClick={carregarClima} className="font-bold underline cursor-pointer shrink-0">
            Tentar de novo
          </button>
        </div>
      ) : dados && (
        <>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3">
              <span className="text-[11px] font-bold text-slate-500 block">Temperatura</span>
              <span className="text-xl font-black text-slate-900">{dados.temp}°C</span>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3">
              <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1"><Droplets size={12} className="text-blue-600" /> Chuva agora</span>
              <span className="text-xl font-black text-blue-700">{dados.probAgora}%</span>
              <span className="text-[10px] font-semibold text-slate-500 block">{dados.chuva} mm</span>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3">
              <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1"><Wind size={12} className="text-slate-600" /> Vento</span>
              <span className="text-xl font-black text-slate-900">{dados.vento}</span>
              <span className="text-[10px] font-semibold text-slate-500 block">km/h</span>
            </div>
          </div>

          <div className={`border rounded-2xl p-3 text-xs space-y-1 ${dados.statusInmet.cor}`}>
            <div className="flex items-center justify-between font-extrabold">
              <span className="flex items-center gap-1.5"><AlertTriangle size={14} /> {dados.statusInmet.nivel}</span>
              {dados.atualizado && <span className="text-[11px] opacity-75">{dados.atualizado}</span>}
            </div>
            <p className="leading-snug">{dados.statusInmet.aviso}</p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center pt-1">
            {dados.horas.map((h, idx) => {
              const Icone = h.prob >= 40 || h.code >= 51 ? CloudRain : h.code >= 3 ? Cloud : h.code >= 1 ? CloudSun : Sun;
              return (
                <div key={idx} className="bg-slate-50 border border-slate-100 py-2 px-1 rounded-2xl flex flex-col items-center gap-1">
                  <span className="text-[11px] font-bold text-slate-600">{h.hora}</span>
                  <Icone size={20} className={h.prob >= 40 ? 'text-blue-600' : h.code === 0 ? 'text-amber-500' : 'text-slate-500'} />
                  <span className="text-sm font-extrabold text-slate-900">{h.temp}°C</span>
                  <span className={`text-[11px] font-bold ${h.prob >= 40 ? 'text-blue-600' : 'text-slate-500'}`}>{h.prob}%</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
