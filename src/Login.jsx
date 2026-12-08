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
{ icone: , texto: 'Monitora as chuvas' },
{ icone: , texto: 'Fortalece a comunidade' },
{ icone: , texto: 'Contribui para a prevenção' },
{ icone: , texto: 'Uma cidade mais preparada' },
];
return (

AlertaJF


Informação por região. Cuidado com a cidade.
Acompanhe previsões de chuva, pontos de alagamento e avisos preventivos em tempo real nos bairros de Juiz de Fora.
{pilares.map((item, idx) => (

{item.icone}
{item.texto}

))}

{tela !== 'esqueci' ? (

<button type="button" onClick={() => { setTela('entrar'); setErro(''); setSucesso(''); }} className={flex-1 py-4 text-sm font-bold cursor-pointer ${tela === 'entrar' ? 'text-blue-700 border-b-2 border-blue-600 bg-white' : 'text-slate-500'}}>Entrar
<button type="button" onClick={() => { setTela('cadastrar'); setErro(''); setSucesso(''); }} className={flex-1 py-4 text-sm font-bold cursor-pointer ${tela === 'cadastrar' ? 'text-blue-700 border-b-2 border-blue-600 bg-white' : 'text-slate-500'}}>Criar conta

) : (

 Redefinir senha
<button type="button" onClick={() => { setTela('entrar'); setErro(''); }} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">Voltar

)}
{tela === 'cadastrar' && (
Seu nome
<input type="text" placeholder="Ex: Maria Silva" value={nome} onChange={(e) => setNome(e.target.value)} className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm text-slate-800 focus:border-blue-600 focus:outline-none" />

)}
E-mail ou Celular com DDD
{contato.includes('@') ?  : }
<input type="text" required placeholder="seu@email.com ou (32) 99999-8888" value={contato} onChange={(e) => setContato(e.target.value)} className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-300 text-sm text-slate-800 focus:border-blue-600 focus:outline-none" />

{tela === 'esqueci' ? 'Nova senha (mínimo 8 dígitos)' : 'Senha (mínimo 8 dígitos)'}
<span className={text-[11px] font-semibold ${senha.length >= 8 ? 'text-emerald-600' : 'text-slate-400'}}>{senha.length}/8 dígitos



<input type={mostrarSenha ? 'text' : 'password'} required placeholder="••••••••" value={senha} onChange={(e) => setSenha(e.target.value)} className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-300 text-sm text-slate-800 focus:border-blue-600 focus:outline-none" />
<button type="button" onClick={() => setMostrarSenha(!mostrarSenha)} className="absolute right-3.5 top-3.5 text-slate-400 cursor-pointer">{mostrarSenha ?  : }

{tela === 'entrar' && (

<button type="button" onClick={() => { setTela('esqueci'); setSenha(''); setErro(''); setSucesso(''); }} className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">
Esqueci minha senha


)}
{erro && {erro}}
{sucesso && {sucesso}}
{carregando ? 'Salvando...' : tela === 'esqueci' ? 'Salvar nova senha' : tela === 'cadastrar' ? 'Cadastrar e entrar' : 'Acessar AlertaJF'}

{totalCadastrados}{' '}
{totalCadastrados === 1 ? 'usuário cadastrado no AlertaJF' : 'usuários cadastrados no AlertaJF'}




Juiz de Fora é a nossa casa • Plataforma colaborativa • Não substitui os alertas oficiais da Defesa Civil (199)


);
}
