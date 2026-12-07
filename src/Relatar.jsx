import React, { useState } from 'react';
import { AlertTriangle, Navigation, Camera, Waves, Trees, Mountain, Ban } from 'lucide-react';

export default function Relatar({ regiaoSelecionada, aoVoltar, aoEnviar }) {
  const [tipoForm, setTipoForm] = useState('Alagamento');
  const [enderecoForm, setEnderecoForm] = useState('');
  const [descricaoForm, setDescricaoForm] = useState('');
  const [fotoNome, setFotoNome] = useState('');
  const [coordenadaForm, setCoordenadaForm] = useState([-21.7642, -43.3503]);

  const usarMinhaLocalizacao = () => {
    if (!navigator.geolocation) {
      setEnderecoForm('Centro - Próximo à Av. Rio Branco');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoordenadaForm([pos.coords.latitude, pos.coords.longitude]);
        setEnderecoForm(`Localização atual (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`);
      },
      () => {
        setCoordenadaForm([-21.7642, -43.3503]);
        setEnderecoForm('Centro - Juiz de Fora (Localização aproximada)');
      }
    );
  };

  const enviar = (e) => {
    e.preventDefault();
    if (!enderecoForm.trim()) return;
    aoEnviar({
      id: Date.now(),
      tipo: tipoForm,
      titulo: `Relato de ${tipoForm.toLowerCase()}`,
      local: regiaoSelecionada.replace('Juiz de Fora • ', ''),
      endereco: enderecoForm,
      descricao: descricaoForm,
      hora: `Hoje • ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
      status: 'Aguardando verificação',
      coords: coordenadaForm,
    });
  };

  const opcoes = [
    { nome: 'Alagamento', icone: <Waves size={24} className="text-blue-600" /> },
    { nome: 'Queda de árvore', icone: <Trees size={24} className="text-emerald-700" /> },
    { nome: 'Deslizamento', icone: <Mountain size={24} className="text-amber-700" /> },
    { nome: 'Via interditada', icone: <Ban size={24} className="text-red-600" /> },
  ];

  return (
    <div className="flex-1 overflow-y-auto pb-20 bg-white">
      <header className="px-4 py-3.5 flex items-center justify-between border-b border-slate-200 sticky top-0 bg-white z-10">
        <button onClick={aoVoltar} className="text-slate-700 font-bold text-xl">&lsaquo;</button>
        <h2 className="font-bold text-slate-900 text-base">Relatar ocorrência</h2>
        <span className="w-4"></span>
      </header>

      <form onSubmit={enviar} className="p-4 space-y-4">
        <div>
          <label className="block text-sm font-bold text-slate-800 mb-2">Tipo de ocorrência</label>
          <div className="grid grid-cols-2 gap-2.5">
            {opcoes.map((op) => (
              <button
                type="button"
                key={op.nome}
                onClick={() => setTipoForm(op.nome)}
                className={`p-3.5 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                  tipoForm === op.nome ? 'border-blue-600 bg-blue-50 font-bold text-blue-950' : 'border-slate-200 text-slate-700'
                }`}
              >
                {op.icone}
                <span className="text-xs">{op.nome}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1.5">Local da ocorrência</label>
          <input
            type="text"
            required
            placeholder="Endereço, bairro ou ponto de referência"
            value={enderecoForm}
            onChange={(e) => setEnderecoForm(e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-800"
          />
          <button
            type="button"
            onClick={usarMinhaLocalizacao}
            className="mt-2 w-full py-2.5 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center gap-1.5 border border-blue-200 cursor-pointer"
          >
            <Navigation size={14} /> Usar minha localização
          </button>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1.5">Descreva o que aconteceu</label>
          <textarea
            rows="3"
            placeholder="Conte detalhes sobre a ocorrência"
            value={descricaoForm}
            onChange={(e) => setDescricaoForm(e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-800"
          ></textarea>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1.5">Adicionar foto (opcional)</label>
          <label className="border-2 border-dashed border-slate-300 rounded-xl p-4 flex flex-col items-center justify-center text-slate-500 cursor-pointer">
            <Camera size={24} className="text-slate-400 mb-1" />
            <span className="text-xs font-medium">{fotoNome || 'Toque para adicionar foto'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setFotoNome(e.target.files?.[0]?.name || '')} />
          </label>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5">
          <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-700">
            <strong>Não se exponha ao risco para registrar.</strong> Sua segurança vem primeiro.
          </p>
        </div>

        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md cursor-pointer">
          Enviar relato
        </button>
      </form>
    </div>
  );
}
