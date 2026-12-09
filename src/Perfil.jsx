 import React, { useState } from 'react';
import { PhoneCall, LogOut, KeyRound, Eye, EyeOff, CheckCircle2, Shield, UserCheck, ShoppingBag, ExternalLink } from 'lucide-react';
import { redefinirSenhaNuvem } from './supabase';

const LINK_GRUPO_OFERTAS = 'https://whatsapp.com/channel/0029Vb9DLv3Lo4hbdf5LeL0G';

const EMERGENCIAS_JF = [
  { nome: 'Defesa Civil JF', desc: 'Alagamentos, encostas e vistorias 24h', numero: '199' },
  { nome: 'Corpo de Bombeiros', desc: 'Resgates e emergências graves', numero: '193' },
  { nome: 'SAMU • Urgência Médica', desc: 'Atendimento pré-hospitalar 24h', numero: '192' },
  { nome: 'Polícia Militar', desc: 'Bloqueios e segurança pública', numero: '190' },
];

export default function Perfil({ usuario, sairDaConta }) {
  const [novaSenha, setNovaSenha] = useState('');
  const [mostrar, setMostrar] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });

  const alterarSenha = async (e) => {
    e.preventDefault();
    setMensagem({ tipo: '', texto: '' });

    if (novaSenha.length < 8) {
      setMensagem({ tipo: 'erro', texto: 'A nova senha precisa ter no mínimo 8 dígitos.' });
      return;
    }

    setSalvando(true);
    try {
      await redefinirSenhaNuvem(usuario.contato, novaSenha);
      setNovaSenha('');
      setMensagem({ tipo: 'ok', texto: 'Senha alterada com sucesso!' });
    } catch (err) {
      setMensagem({ tipo: 'erro', texto: err.message || 'Erro ao alterar senha.' });
    } finally {
      setSalvando(false);
    }
  };

  const inicial = String(usuario?.nome || 'M').trim().charAt(0).toUpperCase();

  return (
    <div className="w-full max-w-3xl mx-auto px-3.5 sm:px-6 pt-3 pb-28 space-y-4 overflow-x-hidden">
      <header className="bg-gradient-to-r from-[#0B1F4D] to-[#122D6E] text-white rounded-[20px] p-4 shadow-sm flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-[14px] bg-[#155EEF] border border-white/15 flex items-center justify-center text-lg font-extrabold text-white shrink-0">
            {inicial}
          </div>
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#16C7E8]">
              <UserCheck size={12} /> {usuario?.tipo || 'Morador'}
            </span>
            <h1 className="text-base font-extrabold truncate">{usuario?.nome}</h1>
            <p className="text-xs text-blue-100/80 truncate">{usuario?.contato}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={sairDaConta}
          className="h-11 px-3.5 rounded-[12px] bg-[#E5484D]/20 active:bg-[#E5484D]/30 border border-[#E5484D]/40 text-white text-xs font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <LogOut size={15} />
          <span>Sair</span>
        </button>
      </header>

      <section className="bg-gradient-to-br from-[#0B1F4D] to-[#155EEF] text-white rounded-[20px] p-4 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[#16C7E8]">
              <ShoppingBag size={13} /> Apoie o AlertaJF • 100% Gratuito
            </span>
            <h2 className="text-base font-extrabold leading-snug">Grupo de Ofertas e Achadinhos no WhatsApp</h2>
            <p className="text-xs text-blue-100/90 leading-relaxed">
              O acesso ao AlertaJF é totalmente gratuito para toda Juiz de Fora. Entre no nosso grupo oficial de ofertas selecionadas para economizar e ajudar a manter o projeto no ar!
            </p>
          </div>
        </div>

        <a
          href={LINK_GRUPO_OFERTAS}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-[50px] rounded-[14px] bg-[#159B67] active:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition"
        >
          <span>Entrar no Grupo de Ofertas (WhatsApp)</span>
          <ExternalLink size={16} />
        </a>
      </section>

      {usuario?.tipo !== 'Visitante' && (
        <form onSubmit={alterarSenha} className="bg-white border border-slate-200/90 rounded-[20px] p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-[#0B1F4D] flex items-center gap-1.5">
              <KeyRound size={15} className="text-[#155EEF]" /> Alterar senha de acesso
            </h2>
            <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
              novaSenha.length >= 8 ? 'bg-[#159B67]/15 text-[#159B67]' : 'bg-slate-100 text-[#66758A]'
            }`}>
              {novaSenha.length}/8 dígitos
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="relative">
              <input
                type={mostrar ? 'text' : 'password'}
                placeholder="Nova senha (mínimo 8 dígitos)"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                className="w-full h-[48px] px-3.5 pr-11 rounded-[12px] border border-slate-200 bg-slate-50 text-sm text-[#17243B] focus:bg-white focus:border-[#155EEF] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Mostrar ou ocultar senha"
                onClick={() => setMostrar(!mostrar)}
                className="absolute right-2 top-1 w-10 h-10 flex items-center justify-center text-[#66758A] cursor-pointer"
              >
                {mostrar ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={salvando}
              className="w-full h-[48px] rounded-[12px] bg-[#155EEF] active:bg-blue-700 disabled:opacity-60 text-white font-extrabold text-xs cursor-pointer"
            >
              {salvando ? 'Salvando nova senha...' : 'Salvar nova senha'}
            </button>
          </div>

          {mensagem.texto && (
            <p className={`text-xs font-bold flex items-center gap-1.5 ${
              mensagem.tipo === 'ok' ? 'text-[#159B67]' : 'text-[#E5484D]'
            }`}>
              {mensagem.tipo === 'ok' && <CheckCircle2 size={14} />} {mensagem.texto}
            </p>
          )}
        </form>
      )}

      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-extrabold uppercase tracking-wide text-[#0B1F4D] flex items-center gap-1.5">
            <Shield size={15} className="text-[#E5484D]" /> Emergência • Juiz de Fora
          </h2>
          <span className="text-[11px] font-semibold text-[#66758A]">Toque para ligar</span>
        </div>

        {EMERGENCIAS_JF.map((item) => (
          <div key={item.numero} className="bg-white border border-slate-200/90 rounded-[18px] p-3.5 shadow-xs flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#17243B]">{item.nome}</p>
              <p className="text-xs text-[#66758A]">{item.desc}</p>
            </div>
            <a
              href={`tel:${item.numero}`}
              className="h-[46px] px-4 rounded-[12px] bg-[#E5484D] active:bg-red-700 text-white font-extrabold text-sm flex items-center gap-1.5 shrink-0 shadow-xs"
            >
              <PhoneCall size={16} />
              <span>{item.numero}</span>
            </a>
          </div>
        ))}
      </section>
    </div>
  );
}
