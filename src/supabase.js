const SUPABASE_URL = 'https://supabase.co';
const SUPABASE_KEY = 'sb_publishable_J7cXWR-R07it5O3P3gNMpQ_V1-M9rWi';

const headers = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
};

export async function buscarRelatosNuvem() {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/relatos?select=*&order=id.desc`, { headers });
    if (!res.ok) return null;
    const dados = await res.json();
    return dados.map((item) => ({ ...item, coords: [item.lat, item.lng] }));
  } catch {
    return JSON.parse(localStorage.getItem('alertajf_relatos_local') || '[]');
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
      status: relato.status,
      lat: relato.coords[0],
      lng: relato.coords[1],
    };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/relatos`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error();
    const [criado] = await res.json();
    return { ...criado, coords: [criado.lat, criado.lng] };
  } catch {
    const locais = JSON.parse(localStorage.getItem('alertajf_relatos_local') || '[]');
    localStorage.setItem('alertajf_relatos_local', JSON.stringify([relato, ...locais]));
    return relato;
  }
}

export async function atualizarStatusRelatoNuvem(id, novoStatus) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/relatos?id=eq.${id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status: novoStatus }),
    });
    if (!res.ok) throw new Error();
    return true;
  } catch {
    const locais = JSON.parse(localStorage.getItem('alertajf_relatos_local') || '[]');
    const atualizados = locais.map((r) => (r.id === id ? { ...r, status: novoStatus } : r));
    localStorage.setItem('alertajf_relatos_local', JSON.stringify(atualizados));
    return true;
  }
}

export async function excluirRelatoNuvem(id) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/relatos?id=eq.${id}`, {
      method: 'DELETE',
      headers,
    });
    if (!res.ok) throw new Error();
  } catch {
    // Fallback local
  }
  const locais = JSON.parse(localStorage.getItem('alertajf_relatos_local') || '[]');
  const filtrados = locais.filter((r) => r.id !== id);
  localStorage.setItem('alertajf_relatos_local', JSON.stringify(filtrados));
  return true;
}

export async function cadastrarUsuarioNuvem(usuario) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/usuarios`, {
      method: 'POST',
      headers,
      body: JSON.stringify(usuario),
    });
    if (!res.ok) throw new Error('Este e-mail ou celular já está cadastrado.');
    const [criado] = await res.json();
    return criado;
  } catch (err) {
    if (err.message.includes('cadastrado')) throw err;
    const locais = JSON.parse(localStorage.getItem('alertajf_usuarios_local') || '[]');
    if (locais.some((u) => u.contato === usuario.contato)) {
      throw new Error('Este e-mail ou celular já está cadastrado.');
    }
    localStorage.setItem('alertajf_usuarios_local', JSON.stringify([...locais, usuario]));
    return usuario;
  }
}

export async function entrarUsuarioNuvem(contato, senha) {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/usuarios?contato=eq.${encodeURIComponent(contato)}&senha=eq.${encodeURIComponent(senha)}&select=*`,
      { headers }
    );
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
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/usuarios?contato=eq.${encodeURIComponent(contato)}`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ senha: novaSenha }),
      }
    );
    if (!res.ok) throw new Error();
    const dados = await res.json();
    if (!dados || dados.length === 0) throw new Error('E-mail ou celular não encontrado.');
    return dados[0];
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
export async function buscarEstatisticasUsuarios(contatoAtual) {
  try {
    // 1. Atualiza o último acesso do usuário atual (se a coluna ultimo_acesso existir, senão ignora)
    if (contatoAtual) {
      fetch(`${SUPABASE_URL}/rest/v1/usuarios?contato=eq.${encodeURIComponent(contatoAtual)}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ ultimo_acesso: new Date().toISOString() }),
      }).catch(() => {});
    }

    // 2. Busca total exato de usuários cadastrados
    const resTotal = await fetch(`${SUPABASE_URL}/rest/v1/usuarios?select=id`, {
      headers: { ...headers, Prefer: 'count=exact' },
    });

    let totalCadastrados = 1;
    const contentRange = resTotal.headers.get('content-range');
    if (contentRange && contentRange.includes('/')) {
      totalCadastrados = parseInt(contentRange.split('/')[1], 10) || 1;
    } else if (resTotal.ok) {
      const lista = await resTotal.json();
      totalCadastrados = Array.isArray(lista) ? lista.length : 1;
    }

    // 3. Busca usuários ativos nos últimos 5 minutos (online agora)
    let onlineAgora = 1;
    const cincoMinAtras = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const resOnline = await fetch(
      `${SUPABASE_URL}/rest/v1/usuarios?ultimo_acesso=gte.${encodeURIComponent(cincoMinAtras)}&select=id`,
      { headers: { ...headers, Prefer: 'count=exact' } }
    );
    if (resOnline.ok) {
      const rangeOnline = resOnline.headers.get('content-range');
      if (rangeOnline && rangeOnline.includes('/')) {
        onlineAgora = Math.max(1, parseInt(rangeOnline.split('/')[1], 10) || 1);
      } else {
        const listaOnline = await resOnline.json();
        onlineAgora = Math.max(1, Array.isArray(listaOnline) ? listaOnline.length : 1);
      }
    }

    return { totalCadastrados, onlineAgora };
  } catch {
    const locais = JSON.parse(localStorage.getItem('alertajf_usuarios_local') || '[]');
    return { totalCadastrados: Math.max(1, locais.length), onlineAgora: 1 };
  }
}
