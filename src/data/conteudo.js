import media from './generated-media.json';

export const PALETA = {
  roxoProfundo: '#180526',
  roxoBase: '#220a38',
  roxoCard: '#250b3d',
  magentaEscuro: '#56165e',
  magentaVinho: '#5c0a35',
  rosaDestaque: '#ffb3c6',
  rosaNeon: '#ec4899',
  lilas: '#a855f7',
  offWhite: '#f8f3f7',
  grafite: '#141118',
};

export const PERFIL = {
  nome: 'Giovanna Lobo',
  nomeCompleto: 'Giovanna Lobo Caridade',
  titulo: 'Audiovisual, Vídeo & Marketing',
  cidade: 'Brasília - DF',
  slogan: 'Transformando visões em realidade.',
  fraseDestaque: 'Edição de vídeo, marketing digital, produção audiovisual e fotografia em projetos pensados do roteiro à entrega.',
  bioCurta:
    'Técnica em Áudio e Vídeo pelo IFB, graduanda em Comunicação Social – Audiovisual pela UnB e integrante da Pupila Audiovisual (Empresa Júnior da UnB). Meu trabalho vai além da fotografia: atuo com edição de vídeo, marketing, cobertura em tempo real, produção de conteúdos para redes sociais e registros fotográficos em eventos e ensaios.',
  formacao: [
    'Técnica em Áudio e Vídeo — IFB',
    'Comunicação Social: Audiovisual — UnB',
    'Pupila Audiovisual — Empresa Júnior da UnB',
  ],
  contatos: {
    whatsappNumero: '+55 61 99408-8137',
    whatsappUrl:
      'https://wa.me/5561994088137?text=Ol%C3%A1%20Giovanna!%20Visitei%20sua%20exposi%C3%A7%C3%A3o%203D%20e%20gostaria%20de%20conversar%20sobre%20um%20or%C3%A7amento.',
    instagramHandle: '@pictures_gl',
    instagramUrl: 'https://www.instagram.com/pictures_gl/',
    linkedinUrl: 'https://www.linkedin.com/in/giovanna-caridade-8955123a4/',
    email: 'giovannaloboav@gmail.com',
  },
  capa: {
    ...media.featured.capa,
    alt: 'Fotografia em destaque de Giovanna Lobo na entrada da exposição',
    legenda: 'Exposição Fotográfica & Audiovisual — Brasília, DF',
  },
  sobreFoto: {
    ...media.featured.sobre,
    alt: 'Retrato de Giovanna Lobo segurando sua câmera em produção audiovisual',
    legenda: 'Giovanna Lobo Caridade — Brasília, DF',
  },
};

const CASAMENTO_EXCLUIDAS = new Set(['profissional.jpg', 'sem título-13.jpg']);

function mapearFotos(chave, tituloBase) {
  const lista = (media.galleries[chave] || []).filter(
    (item) => !(chave === 'casamento' && CASAMENTO_EXCLUIDAS.has(item.sourceName.toLowerCase()))
  );
  return lista.map((item, idx) => ({
    ...item,
    titulo: `${tituloBase} #${String(idx + 1).padStart(2, '0')}`,
    alt: `${tituloBase} — fotografia ${idx + 1} por Giovanna Lobo`,
    legenda: `${tituloBase} (${idx + 1}/${lista.length}) • Giovanna Lobo`,
  }));
}

export const VIDEOS = [
  {
    id: 'reltratos-1',
    categoria: 'realtime',
    categoriaLabel: 'Cobertura Real Time',
    titulo: 'I RELtratos — 50 anos IREL/UnB (Parte 1)',
    descricao:
      'Cobertura real time para os Stories do evento acadêmico promovido pelo Centro Acadêmico de Relações Internacionais da UnB (2026).',
    src: '/assets/videos/reltratos-1.mp4',
    poster: media.posters['reltratos-1'],
  },
  {
    id: 'reltratos-2',
    categoria: 'realtime',
    categoriaLabel: 'Cobertura Real Time',
    titulo: 'I RELtratos — 50 anos IREL/UnB (Parte 2)',
    descricao:
      'Captação, edição e publicação em tempo real durante os painéis e bastidores dos 50 anos do IREL/UnB.',
    src: '/assets/videos/reltratos-2.mp4',
    poster: media.posters['reltratos-2'],
  },
  {
    id: 'frescatto-1',
    categoria: 'realtime',
    categoriaLabel: 'Cobertura Real Time',
    titulo: 'Ativação Frescatto — Super Sunshine Run (Parte 1)',
    descricao:
      'Cobertura real time para Stories da ativação da marca Frescatto durante a corrida no Super Adega Atacadista (2026).',
    src: '/assets/videos/frescatto-1.mp4',
    poster: media.posters['frescatto-1'],
  },
  {
    id: 'frescatto-2',
    categoria: 'realtime',
    categoriaLabel: 'Cobertura Real Time',
    titulo: 'Ativação Frescatto — Super Sunshine Run (Parte 2)',
    descricao:
      'Entregas dinâmicas em tempo real registrando público, ativações e energia da prova.',
    src: '/assets/videos/frescatto-2.mp4',
    poster: media.posters['frescatto-2'],
  },
  {
    id: 'vinheta-formatura',
    categoria: 'social',
    categoriaLabel: 'Vinheta & Redes Sociais',
    titulo: 'Vinheta Formatura',
    descricao: 'Abertura e identidade audiovisual dinâmica para celebração de formatura.',
    src: '/assets/videos/vinheta-formatura.mp4',
    poster: media.posters['vinheta-formatura'],
  },
  {
    id: 'animacao-up',
    categoria: 'social',
    categoriaLabel: 'Vinheta & Redes Sociais',
    titulo: 'Animação UP',
    descricao: 'Peça animada para redes sociais com foco em ritmo e clareza visual.',
    src: '/assets/videos/animacao-up.mp4',
    poster: media.posters['animacao-up'],
  },
  {
    id: 'natal-up',
    categoria: 'social',
    categoriaLabel: 'Vinheta & Redes Sociais',
    titulo: 'Vídeo de Natal UP',
    descricao: 'Campanha sazonal produzida para engajamento e posicionamento digital.',
    src: '/assets/videos/natal-up.mp4',
    poster: media.posters['natal-up'],
  },
  {
    id: 'social-qse',
    categoria: 'social',
    categoriaLabel: 'Vinheta & Redes Sociais',
    titulo: 'QSE.exp',
    descricao: 'Conteúdo vertical para redes sociais com cortes ágeis e estética editorial.',
    src: '/assets/videos/social-qse.mp4',
    poster: media.posters['social-qse'],
  },
  {
    id: 'social-0729',
    categoria: 'social',
    categoriaLabel: 'Vinheta & Redes Sociais',
    titulo: '0729',
    descricao: 'Produção audiovisual vertical pensada para retenção e atmosfera.',
    src: '/assets/videos/social-0729.mp4',
    poster: media.posters['social-0729'],
  },
];

export const CAPITULOS = [
  {
    id: 'capa',
    ordem: '01',
    nome: 'Entrada',
    titulo: 'Giovanna Lobo',
    subtitulo: 'Transformando visões em realidade.',
    descricao:
      'Uma exposição fotográfica e audiovisual interativa em Brasília-DF. Caminhe pelas salas e descubra cada história.',
    tipo: 'capa',
    t: 0.0,
    corAmbiente: '#180526',
    corLuz: '#ffb3c6',
  },
  {
    id: 'sobre',
    ordem: '02',
    nome: 'Sobre Mim',
    titulo: 'Trajetória & Olhar',
    subtitulo: 'Brasília-DF • IFB • UnB • Pupila Audiovisual',
    descricao: PERFIL.bioCurta,
    tipo: 'sobre',
    t: 0.11,
    corAmbiente: '#220a38',
    corLuz: '#f472b6',
  },
  {
    id: 'casamento',
    ordem: '03',
    nome: 'Casamento',
    titulo: 'Casamento',
    subtitulo: 'Histórias reais, luz afetiva e gestos irrepetíveis',
    descricao:
      'Sala clara com curadoria editorial de cerimônias e celebrações, valorizando emoção espontânea e composição delicada.',
    tipo: 'galeria',
    estiloSala: 'clara',
    t: 0.24,
    corAmbiente: '#38223d',
    corLuz: '#ffe4ec',
    fotos: mapearFotos('casamento', 'Casamento'),
  },
  {
    id: 'retrato',
    ordem: '04',
    nome: 'Retrato',
    titulo: 'Retrato',
    subtitulo: 'Corredor de luz natural e presença',
    descricao:
      'Ensaios individuais e editoriais que exploram expressão, textura e luz natural em grandes formatos.',
    tipo: 'galeria',
    estiloSala: 'retrato',
    t: 0.39,
    corAmbiente: '#2a1338',
    corLuz: '#ffd6e4',
    fotos: mapearFotos('retrato', 'Retrato'),
  },
  {
    id: 'intervencao',
    ordem: '05',
    nome: 'Intervenção Cultural',
    titulo: 'Intervenção Cultural',
    subtitulo: 'Cobertura documental • 2025',
    descricao:
      'Parede documental em monocromia que revela suas cores originais ao aproximar o olhar ou selecionar cada obra.',
    tipo: 'galeria',
    estiloSala: 'documental',
    t: 0.53,
    corAmbiente: '#16111c',
    corLuz: '#e2d4ec',
    fotos: mapearFotos('intervencao', 'Intervenção Cultural'),
  },
  {
    id: 'redbull',
    ordem: '06',
    nome: 'Red Bull UnB',
    titulo: 'Red Bull UnB',
    subtitulo: 'Energia, movimento e esporte universitário',
    descricao:
      'Quadros com resposta dinâmica ao movimento para traduzir velocidade, impacto e atmosfera de competição.',
    tipo: 'galeria',
    estiloSala: 'energia',
    t: 0.67,
    corAmbiente: '#220b36',
    corLuz: '#ff4da6',
    fotos: mapearFotos('redbull', 'Red Bull UnB'),
  },
  {
    id: 'meskla',
    ordem: '07',
    nome: 'Meskla 2026',
    titulo: 'Meskla 2026',
    subtitulo: 'Palco, público e bastidores • 2026',
    descricao:
      'Sala escura de festival com pôsteres iluminados por feixes de palco em magenta e violeta.',
    tipo: 'galeria',
    estiloSala: 'show',
    t: 0.80,
    corAmbiente: '#12041d',
    corLuz: '#ec4899',
    fotos: mapearFotos('meskla', 'Meskla 2026'),
  },
  {
    id: 'videos',
    ordem: '08',
    nome: 'Vídeos & Real Time',
    titulo: 'Cobertura Real Time & Vídeos',
    subtitulo: 'Estúdio de projeção • Stories, campanhas e vinhetas',
    descricao:
      'Telas 3D interativas com produções em tempo real e peças para redes sociais. Clique em uma tela para assistir.',
    tipo: 'videos',
    t: 0.91,
    corAmbiente: '#13051f',
    corLuz: '#a855f7',
    videos: VIDEOS,
  },
  {
    id: 'contato',
    ordem: '09',
    nome: 'Contato',
    titulo: 'Vamos Conversar?',
    subtitulo: 'Disponível para casamentos, ensaios, eventos e marcas em Brasília e região',
    descricao:
      'Escolha seu canal preferido abaixo para solicitar orçamento, verificar disponibilidade de datas ou trocar ideias.',
    tipo: 'contato',
    t: 1.0,
    corAmbiente: '#1a062b',
    corLuz: '#ffb3c6',
  },
];
