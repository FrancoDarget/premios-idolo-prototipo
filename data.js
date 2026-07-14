/* ============================================================
   Premios Idolo — Mock backend (localStorage)
   This simulates a real backend for demo purposes:
   creators, accounts, votes (round 1 + round 2), visits.
   Nothing here touches a real server.
   ============================================================ */

const PI = (() => {

  const KEYS = {
    creators: 'pi_creators',
    users: 'pi_users',
    session: 'pi_session',
    phase: 'pi_phase',
    votes: 'pi_votes', // { email: { r1: {catId: creatorId}, r2: {catId: creatorId} } }
    visits: 'pi_visits', // { creatorId: count }
    seeded: 'pi_seeded_v4'
  };

  const CATEGORIES = [
    { id: 'gaming', name: 'Gaming & Streaming', color: 'var(--cat-1)' },
    { id: 'comedia', name: 'Comedia & Sketches', color: 'var(--cat-2)' },
    { id: 'lifestyle', name: 'Lifestyle & Moda', color: 'var(--cat-3)' },
    { id: 'educacion', name: 'Educación & Tech', color: 'var(--cat-4)' },
  ];

  // Perfiles de ejemplo: creadores de contenido reales, conocidos públicamente.
  // Las fotos son de Wikimedia Commons bajo licencia libre (CC BY / CC BY-SA).
  // Los votos y demás métricas son datos simulados para la maqueta, no reales.
  const CREATORS_SEED = [
    // Gaming & Streaming
    { id: 'c1', name: 'Ibai Llanos', handle: '@ibai', category: 'gaming',
      bio: 'Streamer y presentador español, referente del gaming y los grandes eventos en vivo en Twitch.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/As%C3%AD_fue_la_Presentaci%C3%B3n_de_la_Velada_del_A%C3%B1o_5_24.jpg/250px-As%C3%AD_fue_la_Presentaci%C3%B3n_de_la_Velada_del_A%C3%B1o_5_24.jpg',
      round1Votes: 2840, createdAt: '2026-05-02' },
    { id: 'c2', name: 'ElRubiusOMG', handle: '@elrubiusomg', category: 'gaming',
      bio: 'Uno de los creadores de habla hispana más veteranos, con contenido de gaming, humor y vlogs.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/El_Rubius_en_el_Festival_de_cinema_de_Sitges_2018_%28recorte%29.jpg/250px-El_Rubius_en_el_Festival_de_cinema_de_Sitges_2018_%28recorte%29.jpg',
      round1Votes: 2210, createdAt: '2026-05-02' },
    { id: 'c3', name: 'AuronPlay', handle: '@auronplay', category: 'gaming',
      bio: 'Streamer y creador español conocido por sus directos de reacciones, humor y gaming.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/AuronPlay_%282014%29.jpg/250px-AuronPlay_%282014%29.jpg',
      round1Votes: 1980, createdAt: '2026-05-03' },
    { id: 'c4', name: 'TheGrefg', handle: '@thegrefg', category: 'gaming',
      bio: 'Streamer y jugador de Fortnite, con una de las comunidades más grandes de Twitch en español.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/TheGrefg_en_el_torneo_de_p%C3%A1del_de_Ibai_%282021%29.png/250px-TheGrefg_en_el_torneo_de_p%C3%A1del_de_Ibai_%282021%29.png',
      round1Votes: 1540, createdAt: '2026-05-03' },
    { id: 'c5', name: 'Ninja', handle: '@ninja', category: 'gaming',
      bio: 'Streamer estadounidense, pionero del gaming competitivo transmitido en vivo.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Krystalogy%2C_Jess%2C_Ninja%2C_and_Typical_Gamer_relaxing_in_the_State_Farm_Gamerhood_%2852899874282%29_%283x4_cropped_on_Ninja_and_rotated%29.jpg/250px-Krystalogy%2C_Jess%2C_Ninja%2C_and_Typical_Gamer_relaxing_in_the_State_Farm_Gamerhood_%2852899874282%29_%283x4_cropped_on_Ninja_and_rotated%29.jpg',
      round1Votes: 1120, createdAt: '2026-05-04' },

    // Comedia & Sketches
    { id: 'c6', name: 'HolaSoyGerman', handle: '@holasoygerman', category: 'comedia',
      bio: 'Uno de los creadores de comedia y vlogs más influyentes en español.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/German_Garmendia_2023.png/250px-German_Garmendia_2023.png',
      round1Votes: 2390, createdAt: '2026-05-02' },
    { id: 'c7', name: 'Luisito Comunica', handle: '@luisitocomunica', category: 'comedia',
      bio: 'Creador de vlogs de viaje con un tono cercano y humorístico.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/De_clase_media_endeudada_a_empresario_exitoso_-_Marcas_Que_Impactan_Gran_Malo_con_LuisitoComunica.3.png/250px-De_clase_media_endeudada_a_empresario_exitoso_-_Marcas_Que_Impactan_Gran_Malo_con_LuisitoComunica.3.png',
      round1Votes: 2050, createdAt: '2026-05-03' },
    { id: 'c8', name: 'Werevertumorro', handle: '@werevertumorro', category: 'comedia',
      bio: 'Pionero del humor y los sketches en YouTube México.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Gaborever.jpg/250px-Gaborever.jpg',
      round1Votes: 1710, createdAt: '2026-05-03' },
    { id: 'c9', name: 'JuanpaZurita', handle: '@juanpazurita', category: 'comedia',
      bio: 'Creador de sketches y contenido de comedia para audiencias jóvenes.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Juanpa_Zurita_2019.jpg/250px-Juanpa_Zurita_2019.jpg',
      round1Votes: 1330, createdAt: '2026-05-04' },
    { id: 'c10', name: 'El Escorpión Dorado', handle: '@elescorpiondorado', category: 'comedia',
      bio: 'Personaje de comedia y entrevistas satíricas en formato de calle.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Alex_Montiel.jpg/250px-Alex_Montiel.jpg',
      round1Votes: 980, createdAt: '2026-05-04' },

    // Lifestyle & Moda
    { id: 'c11', name: 'Yuya', handle: '@yuyacst', category: 'lifestyle',
      bio: 'Pionera del contenido de belleza y lifestyle en español.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Mariand_Castrej%C3%B3n_Yuya_en_Guayaquil_2.jpg/250px-Mariand_Castrej%C3%B3n_Yuya_en_Guayaquil_2.jpg',
      round1Votes: 2560, createdAt: '2026-05-02' },
    { id: 'c12', name: 'Dulceida', handle: '@dulceida', category: 'lifestyle',
      bio: 'Referente de moda y lifestyle, con foco en diversidad e inclusión.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Malaga_Film_Festival_2025_-_Dulceida_%28cropped%29.jpg/250px-Malaga_Film_Festival_2025_-_Dulceida_%28cropped%29.jpg',
      round1Votes: 2130, createdAt: '2026-05-03' },
    { id: 'c13', name: 'Pautips', handle: '@pautips', category: 'lifestyle',
      bio: 'Creadora de contenido de belleza y estilo de vida.',
      photo: null,
      round1Votes: 1690, createdAt: '2026-05-03' },
    { id: 'c14', name: 'Kika Nieto', handle: '@kikanieto', category: 'lifestyle',
      bio: 'Creadora de contenido lifestyle y belleza para audiencia joven.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Kika_Nieto_KCA_Colombia_2016.png/250px-Kika_Nieto_KCA_Colombia_2016.png',
      round1Votes: 1240, createdAt: '2026-05-04' },
    { id: 'c15', name: 'Marina Yers', handle: '@marinayers', category: 'lifestyle',
      bio: 'Creadora de contenido de moda, música y lifestyle.',
      photo: null,
      round1Votes: 860, createdAt: '2026-05-04' },

    // Educación & Tech
    { id: 'c16', name: 'Mark Rober', handle: '@markrober', category: 'educacion',
      bio: 'Ex ingeniero de la NASA que hace ciencia aplicada y experimentos virales.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/Mark_Rober-_Close.png/250px-Mark_Rober-_Close.png',
      round1Votes: 2670, createdAt: '2026-05-02' },
    { id: 'c17', name: 'Veritasium', handle: '@veritasium', category: 'educacion',
      bio: 'Divulgación científica rigurosa con millones de suscriptores a nivel global.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Derek_Muller_Ted%40Syndey_2012_%28cropped%29.png/250px-Derek_Muller_Ted%40Syndey_2012_%28cropped%29.png',
      round1Votes: 2280, createdAt: '2026-05-03' },
    { id: 'c18', name: 'Dross Rotzank', handle: '@drossrotzank', category: 'educacion',
      bio: 'Contenido de curiosidades, misterio y divulgación en español.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/%C3%81ngel_David_Revilla_2019.png/250px-%C3%81ngel_David_Revilla_2019.png',
      round1Votes: 1950, createdAt: '2026-05-03' },
    { id: 'c19', name: 'QuantumFracture', handle: '@quantumfracture', category: 'educacion',
      bio: 'Divulgación de física y ciencia en español con un estilo directo.',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Jos%C3%A9_Luis_Crespo_-_Tabakalera_4.png/250px-Jos%C3%A9_Luis_Crespo_-_Tabakalera_4.png',
      round1Votes: 1480, createdAt: '2026-05-04' },
    { id: 'c20', name: 'Marcianophone', handle: '@marcianophone', category: 'educacion',
      bio: 'Canal de tecnología, reseñas de dispositivos y noticias del rubro en español.',
      photo: null,
      round1Votes: 1050, createdAt: '2026-05-04' },
  ];

  function buildSeedCreators() {
    return CREATORS_SEED.map(c => ({
      ...c,
      why: 'Postuló con su perfil público y quedó habilitado para competir según los criterios explicados en la página de Criterios: 100% voto de audiencia, sin comité ni curaduría previa.',
      round2Votes: 0,
    }));
  }

  function ensureSeed() {
    if (!localStorage.getItem(KEYS.seeded)) {
      localStorage.setItem(KEYS.creators, JSON.stringify(buildSeedCreators()));
      localStorage.setItem(KEYS.users, JSON.stringify([
        { email: 'demo@idolo.tv', name: 'Cuenta Demo', createdAt: '2026-06-01' }
      ]));
      localStorage.setItem(KEYS.phase, 'ronda1');
      localStorage.setItem(KEYS.votes, JSON.stringify({}));
      localStorage.setItem(KEYS.visits, JSON.stringify({}));
      localStorage.setItem(KEYS.seeded, '1');
    }
  }
  ensureSeed();

  function getCreators() {
    return JSON.parse(localStorage.getItem(KEYS.creators) || '[]');
  }
  function saveCreators(list) {
    localStorage.setItem(KEYS.creators, JSON.stringify(list));
  }
  function getCategories() { return CATEGORIES; }
  function getCategory(id) { return CATEGORIES.find(c => c.id === id); }

  function getPhase() { return localStorage.getItem(KEYS.phase) || 'ronda1'; }
  function setPhase(p) { localStorage.setItem(KEYS.phase, p); }

  function getUsers() { return JSON.parse(localStorage.getItem(KEYS.users) || '[]'); }
  function saveUsers(u) { localStorage.setItem(KEYS.users, JSON.stringify(u)); }

  function getSession() { return localStorage.getItem(KEYS.session); }
  function setSession(email) { localStorage.setItem(KEYS.session, email); }
  function clearSession() { localStorage.removeItem(KEYS.session); }

  function registerUser(name, email) {
    const users = getUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: 'Ya existe una cuenta con ese email.' };
    }
    users.push({ name, email, createdAt: new Date().toISOString().slice(0, 10) });
    saveUsers(users);
    setSession(email);
    return { ok: true };
  }

  function loginUser(email) {
    const users = getUsers();
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!found) return { ok: false, error: 'No encontramos una cuenta con ese email. Registrate primero.' };
    setSession(email);
    return { ok: true };
  }

  function registerCreator(data) {
    const creators = getCreators();
    const id = 'c' + Date.now();
    creators.push({
      id,
      name: data.name,
      handle: data.handle,
      category: data.category,
      bio: data.bio,
      why: data.why || 'Postulación enviada; en revisión por el comité curador según las bases públicas.',
      round1Votes: 0,
      round2Votes: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    saveCreators(creators);
    return id;
  }

  function getVotesLog() { return JSON.parse(localStorage.getItem(KEYS.votes) || '{}'); }
  function saveVotesLog(v) { localStorage.setItem(KEYS.votes, JSON.stringify(v)); }

  function hasVoted(round, categoryId) {
    const email = getSession();
    if (!email) return false;
    const log = getVotesLog();
    return !!(log[email] && log[email][round] && log[email][round][categoryId]);
  }

  function getVoteChoice(round, categoryId) {
    const email = getSession();
    if (!email) return null;
    const log = getVotesLog();
    return (log[email] && log[email][round] && log[email][round][categoryId]) || null;
  }

  function castVote(round, categoryId, creatorId) {
    const email = getSession();
    if (!email) return { ok: false, error: 'auth' };
    if (hasVoted(round, categoryId)) return { ok: false, error: 'already' };
    const log = getVotesLog();
    log[email] = log[email] || {};
    log[email][round] = log[email][round] || {};
    log[email][round][categoryId] = creatorId;
    saveVotesLog(log);

    const creators = getCreators();
    const c = creators.find(x => x.id === creatorId);
    if (c) {
      if (round === 'r1') c.round1Votes = (c.round1Votes || 0) + 1;
      else c.round2Votes = (c.round2Votes || 0) + 1;
      saveCreators(creators);
    }
    return { ok: true };
  }

  const FINALIST_COUNT = 3;
  function getFinalists(categoryId) {
    return getCreators()
      .filter(c => c.category === categoryId)
      .sort((a, b) => b.round1Votes - a.round1Votes)
      .slice(0, FINALIST_COUNT);
  }

  function getWinner(categoryId) {
    const finalists = getFinalists(categoryId).slice().sort((a, b) => b.round2Votes - a.round2Votes);
    return finalists[0] || null;
  }

  function getVisits() { return JSON.parse(localStorage.getItem(KEYS.visits) || '{}'); }
  function recordVisit(creatorId) {
    const v = getVisits();
    v[creatorId] = (v[creatorId] || 0) + 1;
    localStorage.setItem(KEYS.visits, JSON.stringify(v));
  }

  function resetDemo() {
    localStorage.removeItem(KEYS.seeded);
    localStorage.removeItem(KEYS.creators);
    localStorage.removeItem(KEYS.users);
    localStorage.removeItem(KEYS.session);
    localStorage.removeItem(KEYS.phase);
    localStorage.removeItem(KEYS.votes);
    localStorage.removeItem(KEYS.visits);
    ensureSeed();
  }

  return {
    KEYS, CATEGORIES,
    getCreators, saveCreators, getCategories, getCategory,
    getPhase, setPhase,
    getUsers, getSession, setSession, clearSession, registerUser, loginUser,
    registerCreator,
    hasVoted, getVoteChoice, castVote, getFinalists, getWinner,
    getVisits, recordVisit,
    resetDemo,
  };
})();
