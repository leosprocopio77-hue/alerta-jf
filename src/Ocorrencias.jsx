 import React, { useState } from 'react';
import {
  AlertTriangle,
  Search,
  MapPin,
  Clock,
  CheckCircle2,
  Trash2,
  Plus,
  UserCheck,
} from 'lucide-react';

export default function Ocorrencias({
  usuario,
  relatos = [],
  relatoAtivo,
  setRelatoAtivo,
  setAba,
  renderIcone,
  alterarStatusRelato,
  excluirRelato,
}) {
  const [filtroStatus, setFiltroStatus] = useState('Todas');
  const [busca, setBusca] = useState('');

  const normalizar = (txt) =>
    String(txt || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

  const relatosFiltrados = relatos.filter((item) => {
    const statusItem = item.status || 'Ativo';
    const isFinalizada = statusItem === 'Finalizada' || statusItem === 'Resolvido';

    if (filtroStatus === 'Em andamento' && isFinalizada) return false;
    if (filtroStatus === 'Finalizadas' && !isFinalizada) return false;

    if (busca.trim()) {
      const q = normalizar(busca);
      const alvo = normalizar(`${item.tipo} ${item.titulo} ${item.local} ${item.endereco} ${item.descricao}`);
      if (!alvo.includes(q)) return false;
    }
    return true;
  });

  const totalAtivas = relatos.filter(
    (r) => r.status !== 'Finalizada' && r.status !== 'Resolvido'
  ).length;
  const totalFinalizadas = relatos.length - totalAtivas;

  return (
    <div className="max-w-3xl mx-auto px-4 pt-5 pb-28 space-y-5">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#0B1F4D] leading-tight">Ocorrências</h1>
          <p className="text-xs font-medium text-[#66758A]">
            {totalAtivas} em andamento • {totalFinalizadas} finalizada(s)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAba('relatar')}
          className="h-[42px] px-4 rounded-[14px] bg-[#155EEF] hover:bg-[#124ec9] text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
        >
          <Plus size={16} /> Nova ocorrência
        </button>
      </div>

      {/* Busca e Filtros */}
      <div className="bg-white border border-slate-200/90 rounded-[20px] p-3.5 shadow-xs space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-3 text-[#66758A]" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Filtrar por rua, bairro ou tipo..."
            className="w-full h-[40px] pl-10 pr-3 rounded-[12px] border border-slate-200 text-xs font-medium text-[#17243B] focus:border-[#155EEF] focus:outline-none"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto">
          {['Todas', 'Em andamento', 'Finalizadas'].map((abaFiltro) => {
            const ativo = filtroStatus === abaFiltro;
            return (
              <button
                key={abaFiltro}
                type="button"
                onClick={() => setFiltroStatus(abaFiltro)}
                className={`px-3.5 py-2 rounded-[12px] text-xs font-extrabold transition cursor-pointer shrink-0 ${
                  ativo
                    ? 'bg-[#0B1F4D] text-white'
                    : 'bg-slate-100 text-[#66758A] hover:bg-slate-200/70'
                }`}
              >
                {abaFiltro}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lista de Cards de Ocorrências */}
      {relatosFiltrados.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-[20px] p-8 text-center space-y-2 shadow-xs">
          <AlertTriangle size={28} className="mx-auto text-[#66758A]" />
          <p className="text-sm font-extrabold text-[#0B1F4D]">Nenhuma ocorrência encontrada</p>
          <p className="text-xs text-[#66758A]">
            Tente mudar o filtro acima ou registre um novo alerta para Juiz de Fora.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {relatosFiltrados.map((item) => {
            const isFinalizada = item.status === 'Finalizada' || item.status === 'Resolvido';
            const selecionado = relatoAtivo?.id === item.id;
            const podeGerenciar =
              !item.autorContato ||
              item.autorContato === usuario?.contato ||
              usuario?.isAdmin;

            return (
              <div
                key={item.id || `${item.titulo}-${item.hora}`}
                onClick={() => setRelatoAtivo && setRelatoAtivo(item)}
                className={`bg-white rounded-[20px] p-4 border-2 transition shadow-xs space-y-3 ${
                  selecionado
                    ? 'border-[#155EEF] ring-2 ring-[#155EEF]/10'
                    : 'border-slate-200/90 hover:border-slate-300'
                }`}
              >
                {/* Topo do Card */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-[14px] bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0">
                      {renderIcone ? renderIcone(item.tipo, 22) : <AlertTriangle size={22} />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-[#0B1F4D]">{item.tipo}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                            isFinalizada
                              ? 'bg-[#159B67]/15 text-[#159B67]'
                              : 'bg-[#F28C28]/15 text-[#D97706]'
                          }`}
                        >
                          {isFinalizada ? 'Finalizada' : 'Em andamento'}
                        </span>
                      </div>

                      <p className="text-xs font-bold text-[#17243B] flex items-center gap-1">
                        <MapPin size={13} className="text-[#155EEF] shrink-0" />
                        <span>{item.endereco || item.local || 'Juiz de Fora'}</span>
                      </p>

                      {item.local && item.endereco && item.local !== item.endereco && (
                        <p className="text-[11px] font-semibold text-[#66758A]">
                          Bairro: {item.local}
                        </p>
                      )}
                    </div>
                  </div>

                  <span className="text-[11px] font-bold text-[#66758A] flex items-center gap-1 shrink-0">
                    <Clock size={12} /> {item.hora || 'Agora'}
                  </span>
                </div>

                {/* Descrição */}
                {item.descricao && (
                  <p className="text-xs text-[#17243B] bg-slate-50 rounded-[12px] p-3 border border-slate-100 leading-relaxed">
                    {item.descricao}
                  </p>
                )}

                {/* Autor + Ações (Em andamento / Finalizada / Excluir) */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#66758A] flex items-center gap-1">
                    <UserCheck size={13} className="text-[#155EEF]" />
                    Relatado por {item.autorNome || 'Morador'}
                  </span>

                  {podeGerenciar && item.id && (
                    <div
                      className="flex flex-wrap items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => alterarStatusRelato(item.id, 'Em andamento')}
                        className={`px-2.5 py-1.5 rounded-[10px] text-[11px] font-extrabold transition cursor-pointer ${
                          !isFinalizada
                            ? 'bg-[#F28C28] text-white shadow-xs'
                            : 'bg-slate-100 text-[#66758A] hover:bg-slate-200'
                        }`}
                      >
                        Em andamento
                      </button>

                      <button
                        type="button"
                        onClick={() => alterarStatusRelato(item.id, 'Finalizada')}
                        className={`px-2.5 py-1.5 rounded-[10px] text-[11px] font-extrabold flex items-center gap-1 transition cursor-pointer ${
                          isFinalizada
                            ? 'bg-[#159B67] text-white shadow-xs'
                            : 'bg-slate-100 text-[#66758A] hover:bg-slate-200'
                        }`}
                      >
                        <CheckCircle2 size={12} /> Finalizada
                      </button>

                      <button
                        type="button"
                        onClick={() => excluirRelato(item.id)}
                        className="px-2.5 py-1.5 rounded-[10px] text-[11px] font-extrabold bg-[#E5484D]/10 text-[#E5484D] hover:bg-[#E5484D] hover:text-white flex items-center gap-1 transition cursor-pointer"
                      >
                        <Trash2 size={12} /> Excluir
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
