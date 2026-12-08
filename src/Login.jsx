 import React, { useState, useEffect } from 'react';
import { Shield, Mail, Phone, Lock, Eye, EyeOff, ArrowRight, Umbrella, Users, ShieldCheck, BarChart3, KeyRound } from 'lucide-react';
import { cadastrarUsuarioNuvem, entrarUsuarioNuvem, redefinirSenhaNuvem, buscarEstatisticasUsuarios } from './supabase';

export default function Login({ aoEntrar }) {
  const [tela, setTela] = useState('entrar');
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
    <div className="min-h-screen relative flex flex-col justify-between bg-[#0B1F4D] font-sans overflow-y-auto">
      <div className="fixed inset-0 bg-gradient-to-br from-[#0B1F4D] via-[#0F2C6B] to-[#155EEF] z-0" />

      <div className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 py-8 md:py-12 flex flex-col lg:flex-row items-center justify-between gap-10">
        <div className="text-white max-w-xl text-center lg:text-left space-y-5">
          <div className="inline-flex items-center gap-3 bg-white/10 px-4 py-2.5 rounded-2xl border border-white/15 backdrop-blur-sm">
            <div className="bg-[#155EEF] p-2 rounded-xl shadow-sm">
              <Shield size={24} className="fill-[#16C7E8] text-white" />
            </div>
            <div className="text-left">
              <span className="text-xl font-extrabold tracking-tight block leading-none">AlertaJF</span>
              <span className="text-[11px] font-medium text-[#16C7E8]">Monitoramento comunitário • Juiz de Fora</span>
            </div>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
            Informação por região. <span className="text-[#16C7E8]">Cuidado com a cidade.</span>
          </h1>

          <p className="text-sm md:text-base text-blue-100 leading-relaxed">
            Informação, prevenção e segurança para Juiz de Fora. Acompanhe previsões de chuva, pontos de alagamento e avisos preventivos em tempo real.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2 text-left">
            {pilares.map((item, idx) => (
              <div key={idx} className="bg-white/10 border border-white/15 rounded-2xl p-3.5 flex items-center gap-3">
                <div className="bg-[#16C7E8]/20 text-[#16C7E8] p-2 rounded-xl shrink-0">{item.icone}</div>
                <span className="text-xs md:text-sm font-semibold text-white">{item.texto}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white w-full max-w-md rounded-[20px] shadow-2xl border border-slate-200/80 overflow-hidden shrink-0">
          {tela !== 'esqueci' ? (
            <div className="flex border-b border-slate-200 bg-[#EAF3FF]/50">
              <button
                type="button"
                onClick={() => { setTela('entrar'); setErro(''); setSucesso(''); }}
                className={`flex-1 h-[50px] text-sm font-bold cursor-pointer transition ${tela === 'entrar' ? 'text-[#155EEF] border-b-2 border-[#155EEF] bg-white' : 'text-[#66758A] hover:text-[#17243B]'}`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => { setTela('cadastrar'); setErro(''); setSucesso(''); }}
                className={`flex-1 h-[50px] text-sm font-bold cursor-pointer transition ${tela === 'cadastrar' ? 'text-[#155EEF] border-b-2 border-[#155EEF] bg-white' : 'text-[#66758A] hover:text-[#17243B]'}`}
              >
                Criar conta
              </button>
            </div>
          ) : (
            <div className="px-6 py-4 bg-[#EAF3FF] border-b border-blue-100 flex items-center justify-between">
              <span className="text-sm font-bold text-[#0B1F4D] flex items-center gap-2"><KeyRound size={16} /> Redefinir senha</span>
              <button type="button" onClick={() => { setTela('entrar'); setErro(''); }} className="text-xs font-bold text-[#155EEF] hover:underline cursor-pointer">Voltar</button>
            </div>
          )}

          <form onSubmit={enviarFormulario} className="p-6 space-y-4">
            {tela === 'cadastrar' && (
              <div>
                <label className="block text-xs font-bold text-[#17243B] mb-1.5">Seu nome</label>
                <input
                  type="text"
                  placeholder="Ex: Maria Silva"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full h-[48px] px-3.5 rounded-[12px] border border-slate-300 text-sm text-[#17243B] focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/20 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#17243B] mb-1.5">E-mail ou Celular com DDD</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3.5 text-[#66758A]">{contato.includes('@') ? <Mail size={18} /> : <Phone size={18} />}</span>
                <input
                  type="text"
                  required
                  placeholder="seu@email.com ou (32) 99999-8888"
                  value={contato}
                  onChange={(e) => setContato(e.target.value)}
                  className="w-full h-[48px] pl-10 pr-3.5 rounded-[12px] border border-slate-300 text-sm text-[#17243B] focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/20 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-[#17243B]">
                  {tela === 'esqueci' ? 'Nova senha (mínimo 8 dígitos)' : 'Senha (mínimo 8 dígitos)'}
                </label>
                <span className={`text-[11px] font-semibold ${senha.length >= 8 ? 'text-[#159B67]' : 'text-[#66758A]'}`}>{senha.length}/8 dígitos</span>
              </div>
              <div className="relative">
                <Lock size={18} className="absolute left-3.5 top-3.5 text-[#66758A]" />
                <input
                  type={mostrarSenha ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="w-full h-[48px] pl-10 pr-12 rounded-[12px] border border-slate-300 text-sm text-[#17243B] focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/20 focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Mostrar ou ocultar senha"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  className="absolute right-2 top-1 w-10 h-10 flex items-center justify-center text-[#66758A] hover:text-[#17243B] cursor-pointer"
                >
                  {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {tela === 'entrar' && (
                <div className="flex justify-end mt-1.5">
                  <button type="button" onClick={() => { setTela('esqueci'); setErro(''); setSucesso(''); }} className="text-xs font-bold text-[#155EEF] hover:underline py-1 cursor-pointer">
                    Esqueci minha senha
                  </button>
                </div>
              )}
            </div>
            {erro && <p className="text-xs font-semibold text-[#E5484D] bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-[12px]">{erro}</p>}
            {sucesso && <p className="text-xs font-semibold text-[#159B67] bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-[12px]">{sucesso}</p>}

            <button
              type="submit"
              disabled={carregando}
              className="w-full h-[52px] bg-[#155EEF] hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm rounded-[14px] shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>{carregando ? 'Aguarde...' : tela === 'cadastrar' ? 'Criar minha conta' : tela === 'esqueci' ? 'Salvar nova senha' : 'Entrar no AlertaJF'}</span>
              <ArrowRight size={18} />
            </button>

            <p className="text-[11px] text-center text-[#66758A] pt-1">
              Comunidade ativa: <strong className="text-[#17243B]">{totalCadastrados}</strong> {totalCadastrados === 1 ? 'morador conectado' : 'moradores conectados'} em Juiz de Fora
            </p>
          </form>
        </div>
      </div>

      <footer className="relative z-10 text-center py-4 text-[11px] text-blue-200/80">
        AlertaJF • Monitoramento comunitário • Juiz de Fora – MG
      </footer>
    </div>
  );
}

