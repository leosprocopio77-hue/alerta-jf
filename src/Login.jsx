 import React, { useState, useEffect } from 'react';
import { Shield, Mail, Phone, Lock, Eye, EyeOff, ArrowRight, Umbrella, Users, ShieldCheck, BarChart3, KeyRound } from 'lucide-react';
import { cadastrarUsuarioNuvem, entrarUsuarioNuvem, redefinirSenhaNuvem, buscarEstatisticasUsuarios } from './supabase';

export default function Login({ aoEntrar }) {
  const [tela, setTela] = useState('entrar'); // 'entrar' | 'cadastrar' | 'esqueci'
  const [nome, setNome] = useState('');
  const [contato, setContato] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [totalCadastrados, setTotalCadastrados] = useState(1);

  useEffect(() => {
    let ativo = true;
    const carregarUsuarios = async () => {
      const dados = await buscarEstatisticasUsuarios();
      if (ativo && dados?.totalCadastrados) {
        setTotalCadastrados(dados.totalCadastrados);
      }
    };
    carregarUsuarios();
    return () => { ativo = false; };
  }, []);

  const enviarFormulario = async (e) => {
    e.preventDefault();
    setErro('');
    setSucesso('');

    if (tela === 'cadastrar' && nome.trim().length < 2) {
      setErro('Informe seu nome completo.');
      return;
    }

    const limpo = contato.trim();
    const ehEmail = limpo.includes('@') && limpo.includes('.');
    const apenasNumeros = limpo.replace(/\D/g, '');
    const ehCelular = apenasNumeros.length >= 10 && apenasNumeros.length <= 11;

    if (!ehEmail && !ehCelular) {
      setErro('Digite um e-mail válido ou celular com DDD (ex: 32999998888).');
      return;
    }

    if (senha.length < 8) {
      setErro('A senha precisa ter no mínimo 8 dígitos.');
      return;
    }

    setCarregando(true);
    try {
      if (tela === 'esqueci') {
        await redefinirSenhaNuvem(limpo, senha);
        setSucesso('Nova senha salva com sucesso! Já pode acessar.');
        setTela('entrar');
        return;
      }

      const dadosUsuario = tela === 'cadastrar'
        ? await cadastrarUsuarioNuvem({ nome: nome.trim(), contato: limpo, senha, tipo: ehEmail ? 'E-mail' : 'Celular' })
        : await entrarUsuarioNuvem(limpo, senha);

      const sessao = { nome: dadosUsuario.nome, contato: dadosUsuario.contato, tipo: dadosUsuario.tipo };
      localStorage.setItem('alertajf_usuario', JSON.stringify(sessao));
      aoEntrar(sessao);
    } catch (err) {
      setErro(err.message || 'Não foi possível concluir. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  const pilares = [
    { icone: <Umbrella size={18} />, texto: 'Monitora as chuvas' },
    { icone: <Users size={18} />, texto: 'Fortalece a comunidade' },
    { icone: <ShieldCheck size={18} />, texto: 'Contribui para a prevenção' },
    { icone: <BarChart3 size={18} />, texto: 'Uma cidade mais preparada' },
  ];

  return (
    <div className="min-h-screen relative flex flex-col justify-between bg-slate-900 font-sans overflow-y-auto">
      <div className="fixed inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-slate-950 z-0" />

      <div className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 py-8 md:py-12 flex flex-col lg:flex-row items-center justify-between gap-10">
        <div className="text-white max-w-xl text-center lg:text-left space-y-5">
          <div className="inline-flex items-center gap-3 bg-white/10 px-4 py-2 rounded-2xl border border-white/15">
            <div className="bg-blue-600 p-2 rounded-xl"><Shield size={24} className="fill-sky-300 text-sky-300" /></div>
            <span className="text-2xl font-extrabold tracking-tight">AlertaJF</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
            Informação por região. <span className="text-sky-300">Cuidado com a cidade.</span>
          </h1>
          <p className="text-sm md:text-base text-blue-100 leading-relaxed">
            Acompanhe previsões de chuva, pontos de alagamento e avisos preventivos em tempo real nos bairros de Juiz de Fora.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2 text-left">
            {pilares.map((item, idx) => (
              <div key={idx} className="bg-white/10 border border-white/10 rounded-2xl p-3.5 flex items-center gap-3">
                <div className="bg-sky-400/20 text-sky-300 p-2 rounded-xl shrink-0">{item.icone}</div>
                <span className="text-xs md:text-sm font-semibold text-white">{item.texto}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden shrink-0">
          {tela !== 'esqueci' ? (
            <div className="flex border-b border-slate-200 bg-slate-50">
              <button type="button" onClick={() => { setTela('entrar'); setErro(''); setSucesso(''); }} className={`flex-1 py-4 text-sm font-bold cursor-pointer ${tela === 'entrar' ? 'text-blue-700 border-b-2 border-blue-600 bg-white' : 'text-slate-500'}`}>Entrar</button>
              <button type="button" onClick={() => { setTela('cadastrar'); setErro(''); setSucesso(''); }} className={`flex-1 py-4 text-sm font-bold cursor-pointer ${tela === 'cadastrar' ? 'text-blue-700 border-b-2 border-blue-600 bg-white' : 'text-slate-500'}`}>Criar conta</button>
            </div>
          ) : (
            <div className="px-6 py-4 bg-blue-50 border-b border-blue-100 flex items-center justify-between">
              <span className="text-sm font-bold text-blue-950 flex items-center gap-2"><KeyRound size={16} /> Redefinir senha</span>
              <button type="button" onClick={() => { setTela('entrar'); setErro(''); }} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">Voltar</button>
            </div>
          )}

          <form onSubmit={enviarFormulario} className="p-6 space-y-4">
            {tela === 'cadastrar' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Seu nome</label>
                <input type="text" placeholder="Ex: Maria Silva" value={nome} onChange={(e) => setNome(e.target.value)} className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm text-slate-800 focus:border-blue-600 focus:outline-none" />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">E-mail ou Celular com DDD</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3.5 text-slate-400">{contato.includes('@') ? <Mail size={18} /> : <Phone size={18} />}</span>
                <input type="text" required placeholder="seu@email.com ou (32) 99999-8888" value={contato} onChange={(e) => setContato(e.target.value)} className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-300 text-sm text-slate-800 focus:border-blue-600 focus:outline-none" />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  {tela === 'esqueci' ? 'Nova senha (mínimo 8 dígitos)' : 'Senha (mínimo 8 dígitos)'}
                </label>
                <span className={`text-[11px] font-semibold ${senha.length >= 8 ? 'text-emerald-600' : 'text-slate-400'}`}>{senha.length}/8 dígitos</span>
              </div>
              <div className="relative">
                <Lock size={18} className="absolute left-3.5 top-3.5 text-slate-400" />
                <input type={mostrarSenha ? 'text' : 'password'} required placeholder="••••••••" value={senha} onChange={(e) => setSenha(e.target.value)} className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-300 text-sm text-slate-800 focus:border-blue-600 focus:outline-none" />
                <button type="button" onClick={() => setMostrarSenha(!mostrarSenha)} className="absolute right-3.5 top-3.5 text-slate-400 cursor-pointer">{mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
              {tela === 'entrar' && (
                <div className="text-right mt-1.5">
                  <button type="button" onClick={() => { setTela('esqueci'); setSenha(''); setErro(''); setSucesso(''); }} className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">
                    Esqueci minha senha
                  </button>
                </div>
              )}
            </div>

            {erro && <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold p-3 rounded-xl">{erro}</div>}
            {sucesso && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold p-3 rounded-xl">{sucesso}</div>}

            <button type="submit" disabled={carregando} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60">
              <span>{carregando ? 'Salvando...' : tela === 'esqueci' ? 'Salvar nova senha' : tela === 'cadastrar' ? 'Cadastrar e entrar' : 'Acessar AlertaJF'}</span>
              <ArrowRight size={18} />
            </button>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-2 text-xs font-semibold text-slate-600">
              <Users size={15} className="text-blue-600" />
              <span>
                <strong className="font-extrabold text-blue-950">{totalCadastrados}</strong>{' '}
                {totalCadastrados === 1 ? 'usuário cadastrado no AlertaJF' : 'usuários cadastrados no AlertaJF'}
              </span>
            </div>
          </form>
        </div>
      </div>
 <footer className="relative z-10 text-center text-[11px] text-blue-200/70 py-3 px-4">
        Juiz de Fora é a nossa casa • Plataforma colaborativa • Não substitui os alertas oficiais da Defesa Civil (199)
      </footer>
    </div>
  );
}
