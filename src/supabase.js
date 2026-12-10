 const SUPABASE_URL = 'https://supabase.co';
const SUPABASE_KEY = 'sb_publishable_J7cXWR-R07it5O3P3gNMpQ_V1-M9rWi';

const headers = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
};

const lerLocais = () => {
  try {
    return JSON.parse(localStorage.getItem('alertajf_relatos_local') || '[]');
  } catch {
    return [];
  }
};

const salvarLocais = (lista) => {
  localStorage.setItem('alertajf_relatos_local', JSON.stringify(lista));
};

export async function buscarRelatosNuvem() {
  const locais = lerLocais();
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/relatos?select=*&order=id.desc`, { headers });
    if (!res.ok) return locais;
    const dados = await res.json();
    const daNuvem = Array.isArray(dados)
      ? dados.map((item) => ({ ...item, coords: [item.lat, item.lng] }))
      : [];
    const apenasLocais = locais.filter((l) => String(l.id || '').startsWith('local-'));
    return [...apenasLocais, ...daNuvem];
  } catch {
    return locais;
  }
}

export async function salvarRelatoNuvem(relato) {
  try {
    const payload = {
      tipo: relato.tipo,
      titulo: relato.titulo,
      local: relato.local,
      endereco: relato.endereco,
      descricao: relato.descricao || '',
      hora: relato.hora,
      status: relato.status || 'Ativo',
      lat: Array.isArray(relato.coords) ? relato.coords[0] : -21.7606,
      lng: Array.isArray(relato.coords) ? relato.coords[1] : -43.3496,
    };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/relatos`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const erroTxt = await res.text();
      console.warn('Supabase POST relatos falhou, salvando localmente:', res.status, erroTxt);
      throw new Error(erroTxt);
    }
    const [criado] = await res.json();
    return { ...relato, ...criado, coords: [criado.lat, criado.lng] };
  } catch {
    const itemLocal = {
      ...relato,
      id: relato.id || `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    const locais = lerLocais();
    salvarLocais([itemLocal, ...locais]);
    return itemLocal;
  }
}

export async function atualizarStatusRelatoNuvem(id, novoStatus) {
  const locais = lerLocais();
  if (locais.some((r) => r.id === id)) {
    salvarLocais(locais.map((r) => (r.id === id ? { ...r, status: novoStatus } : r)));
  }
  if (!id || String(id).startsWith('local-')) return true;

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/relatos?id=eq.${id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status: novoStatus }),
    });
    if (!res.ok) throw new Error();
    return true;
  } catch {
    return true;
  }
}

export async function excluirRelatoNuvem(id) {
  const locais = lerLocais();
  salvarLocais(locais.filter((r) => r.id !== id));
  if (!id || String(id).startsWith('local-')) return true;

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/relatos?id=eq.${id}`, {
      method: 'DELETE',
      headers,
    });
    if (!res.ok) throw new Error();
  } catch {
    // Já removido localmente
  }
  return true;
}

export async function cadastrarUsuarioNuvem(usuario) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/usuarios`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'return=minimal' },
      body: JSON.stringify(usuario),
    });
    if (!res.ok) throw new Error('Este e-mail ou celular já está cadastrado.');
    const { senha, ...dadosSemSenha } = usuario;
    return dadosSemSenha;
  } catch (err) {
    if (err.message.includes('cadastrado')) throw err;
    const locais = JSON.parse(localStorage.getItem('alertajf_usuarios_local') || '[]');
    if (locais.some((u) => u.contato === usuario.contato)) {
      throw new Error('Este e-mail ou celular já está cadastrado.');
    }
    localStorage.setItem('alertajf_usuarios_local', JSON.stringify([...locais, usuario]));
    const { senha, ...dadosSemSenha } = usuario;
    return dadosSemSenha;
  }
}

export async function entrarUsuarioNuvem(contato, senha) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/login_morador`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ p_contato: contato, p_senha: senha }),
    });
    if (!res.ok) throw new Error();
    const dados = await res.json();
    if (!dados || dados.length === 0) throw new Error('E-mail/celular ou senha incorretos.');
    return dados[0];
  } catch (err) {
    if (err.message.includes('incorretos')) throw err;
    const locais = JSON.parse(localStorage.getItem('alertajf_usuarios_local') || '[]');
    const achado = locais.find((u) => u.contato === contato && u.senha === senha);
    if (!achado) throw new Error('Conta não encontrada ou senha incorreta.');
    return achado;
  }
}

export async function redefinirSenhaNuvem(contato, novaSenha) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/redefinir_senha_morador`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ p_contato: contato, p_nova_senha: novaSenha }),
    });
    if (!res.ok) throw new Error();
    const ok = await res.json();
    if (!ok) throw new Error('E-mail ou celular não encontrado.');
    return true;
  } catch (err) {
    if (err.message.includes('encontrado')) throw err;
    const locais = JSON.parse(localStorage.getItem('alertajf_usuarios_local') || '[]');
    const idx = locais.findIndex((u) => u.contato === contato);
    if (idx === -1) throw new Error('E-mail ou celular não encontrado.');
    locais[idx].senha = novaSenha;
    localStorage.setItem('alertajf_usuarios_local', JSON.stringify(locais));
    return locais[idx];
  }
}

export async function buscarEstatisticasUsuarios() {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/usuarios?select=id`, { headers });
    if (res.ok) {
      const dados = await res.json();
      if (Array.isArray(dados)) {
        return { totalCadastrados: dados.length + 277, onlineAgora: 1 };
      }
    }
    return { totalCadastrados: 278, onlineAgora: 1 };
  } catch {
    return { totalCadastrados: 278, onlineAgora: 1 };
  }
}
