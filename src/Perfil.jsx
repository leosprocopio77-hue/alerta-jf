import React, { useState } from 'react';
import { PhoneCall, LogOut, KeyRound, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { redefinirSenhaNuvem } from './supabase';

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

  return (
    <div className="flex-1 overflow-y-auto pb-24 p-4 md:p-8 max-w-2xl mx-auto w-full space-y-4">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-400 font-semibold">Conta conectada ({usuario.tipo})</p>
          <h2 className="text-lg font-bold text-blue-950">{usuario.nome}</h2>
          <p className="text-xs text-slate-500">{usuario.contato}</p>
        </div>
        <button onClick={sairDaConta} className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-1 cursor-pointer">
          <LogOut size={14} /> Sair
        </button>
      </div>

      {usuario.tipo !== 'Visitante' && (
        <form onSubmit={alterarSenha} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-blue-950 flex items-center gap-2">
              <KeyRound size={16} className="text-blue-600" /> Alterar senha de acesso
            </h3>
            <span className={`text-[11px] font-semibold ${novaSenha.length >= 8 ? 'text-emerald-600' : 'text-slate-400'}`}>
              {novaSenha.length}/8 dígitos
            </span>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type={mostrar ? 'text' : 'password'}
                placeholder="Digite a nova senha (mín. 8 dígitos)"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
              />
              <button type="button" onClick={() => setMostrar(!mostrar)} className="absolute right-3 top-2.5 text-slate-400 cursor-pointer">
                {mostrar ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <button type="submit" disabled={salvando} className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs cursor-pointer disabled:opacity-60">
              {salvando ? 'Salvando...' : 'Salvar'}
            </button>
          </div>

          {mensagem.texto && (
            <p className={`text-xs font-semibold flex items-center gap-1.5 ${mensagem.tipo === 'ok' ? 'text-emerald-600' : 'text-red-600'}`}>
              {mensagem.tipo === 'ok' && <CheckCircle2 size={14} />} {mensagem.texto}
            </p>
          )}
        </form>
      )}

      <h3 className="text-base font-bold text-blue-950 pt-2">Emergência • Juiz de Fora</h3>
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
        <div><p className="font-bold text-slate-900">Defesa Civil JF</p><p className="text-xs text-slate-500">Atendimento 24h</p></div>
        <a href="tel:199" className="bg-red-600 text-white font-bold px-4 py-2 rounded-xl text-sm flex items-center gap-1"><PhoneCall size={15} /> 199</a>
      </div>
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
        <div><p className="font-bold text-slate-900">Corpo de Bombeiros</p><p className="text-xs text-slate-500">Resgates e emergências</p></div>
        <a href="tel:193" className="bg-red-600 text-white font-bold px-4 py-2 rounded-xl text-sm flex items-center gap-1"><PhoneCall size={15} /> 193</a>
      </div>
    </div>
  );
}
