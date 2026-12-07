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
    return dados.map((item) => ({
      ...item,
      coords: [item.lat, item.lng],
    }));
  } catch {
    return null;
  }
}

export async function salvarRelatoNuvem(relato) {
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
  if (!res.ok) throw new Error('Erro ao salvar relato');
  const [criado] = await res.json();
  return { ...criado, coords: [criado.lat, criado.lng] };
}

export async function cadastrarUsuarioNuvem(usuario) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/usuarios`, {
    method: 'POST',
    headers,
    body: JSON.stringify(usuario),
  });
  if (!res.ok) throw new Error('Este e-mail ou celular já está cadastrado.');
  const [criado] = await res.json();
  return criado;
}

export async function entrarUsuarioNuvem(contato, senha) {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/usuarios?contato=eq.${encodeURIComponent(contato)}&senha=eq.${encodeURIComponent(senha)}&select=*`,
    { headers }
  );
  if (!res.ok) throw new Error('Erro ao conectar com o servidor.');
  const dados = await res.json();
  if (!dados || dados.length === 0) throw new Error('E-mail/celular ou senha incorretos.');
  return dados[0];
}
