// Interface para tipos de NPCs
export interface NpcType {
  id: string
  name: string
  category: string
  sprite: string
  alternativeSprites?: string[]
  dialogues: string[]
  description: string
  keywords: string[]
}

// Interface para categorias de NPCs
export interface NpcCategory {
  id: string
  name: string
  description: string
}

// Categorias de NPCs
export const NPC_CATEGORIES: NpcCategory[] = [
  {
    id: "merchant",
    name: "Comerciantes",
    description: "NPCs que vendem itens e serviços",
  },
  {
    id: "kafra",
    name: "Kafras",
    description: "NPCs que oferecem serviços de armazenamento e teleporte",
  },
  {
    id: "quest",
    name: "NPCs de Quest",
    description: "NPCs que oferecem missões e recompensas",
  },
  {
    id: "guild",
    name: "NPCs de Guilda",
    description: "NPCs relacionados a guildas e castelos",
  },
  {
    id: "job",
    name: "NPCs de Classe",
    description: "NPCs relacionados a mudanças de classe e habilidades",
  },
  {
    id: "event",
    name: "NPCs de Evento",
    description: "NPCs para eventos especiais e sazonais",
  },
  {
    id: "utility",
    name: "NPCs Utilitários",
    description: "NPCs com funções diversas como cura, buffs, etc.",
  },
  {
    id: "custom",
    name: "NPCs Personalizados",
    description: "NPCs com funções personalizadas",
  },
]

// Biblioteca expandida de tipos de NPCs
export const NPC_TYPES: Record<string, NpcType> = {
  // Comerciantes
  merchant: {
    id: "merchant",
    name: "Comerciante Geral",
    category: "merchant",
    sprite: "4_M_MERCHANT",
    alternativeSprites: ["4_M_01", "4_M_02", "4_M_03", "4_M_04", "4_M_MERCHANT_01", "4_M_MERCHANT_02"],
    dialogues: [
      "Bem-vindo à minha loja! O que deseja comprar hoje?",
      "Tenho os melhores itens da cidade! Dê uma olhada!",
      "Preços imbatíveis! Só aqui você encontra!",
      "Olá aventureiro! Veja meus produtos de alta qualidade!",
      "Compre agora e leve uma oferta especial!",
    ],
    description: "Um comerciante geral que vende itens diversos",
    keywords: ["loja", "comprar", "vender", "comerciante", "mercador", "itens", "produtos"],
  },
  weapon_merchant: {
    id: "weapon_merchant",
    name: "Vendedor de Armas",
    category: "merchant",
    sprite: "4_M_WEAPONSHOP",
    alternativeSprites: ["4_M_WEAPONDEALER", "4_M_MERCHANT_01"],
    dialogues: [
      "As melhores armas de Rune-Midgard estão aqui!",
      "Procurando uma arma nova? Tenho exatamente o que você precisa!",
      "Armas de qualidade para aventureiros de todos os níveis!",
      "Da adaga mais simples à espada mais poderosa, tenho tudo aqui!",
      "Minhas armas são forjadas pelos melhores ferreiros do reino!",
    ],
    description: "Um comerciante especializado em armas",
    keywords: ["arma", "espada", "lança", "adaga", "machado", "arco", "ferreiro"],
  },
  armor_merchant: {
    id: "armor_merchant",
    name: "Vendedor de Armaduras",
    category: "merchant",
    sprite: "4_M_REIDIN_KURS",
    alternativeSprites: ["4_M_DYEMAKER", "4_F_DYEMAKER"],
    dialogues: [
      "Proteja-se com as melhores armaduras!",
      "Uma boa defesa é tão importante quanto um bom ataque!",
      "Armaduras de qualidade para todos os tipos de aventureiros!",
      "Não saia para aventuras sem uma boa proteção!",
      "Minhas armaduras já salvaram muitas vidas!",
    ],
    description: "Um comerciante especializado em armaduras e equipamentos defensivos",
    keywords: ["armadura", "escudo", "proteção", "defesa", "equipamento"],
  },
  potion_merchant: {
    id: "potion_merchant",
    name: "Vendedor de Poções",
    category: "merchant",
    sprite: "4_M_ALCHE_A",
    alternativeSprites: ["4_F_ALCHE", "4_M_ALCHE_B", "4_M_ALCHE_C"],
    dialogues: [
      "Poções frescas! Acabei de preparar!",
      "Nunca saia em uma aventura sem minhas poções!",
      "Poções de cura, mana, força e muito mais!",
      "Minhas poções podem salvar sua vida em momentos críticos!",
      "Alquimia da mais alta qualidade!",
    ],
    description: "Um comerciante especializado em poções e itens alquímicos",
    keywords: ["poção", "elixir", "alquimia", "cura", "mana", "hp", "sp"],
  },
  food_merchant: {
    id: "food_merchant",
    name: "Vendedor de Comida",
    category: "merchant",
    sprite: "4_M_BAKER",
    alternativeSprites: ["4_F_BAKER", "4_M_CHEF"],
    dialogues: [
      "Comida fresca e deliciosa! Venha provar!",
      "Nada melhor que uma boa refeição antes de uma aventura!",
      "Meus pratos dão energia extra para suas jornadas!",
      "Experimente minha especialidade do dia!",
      "Comida caseira com ingredientes selecionados!",
    ],
    description: "Um comerciante que vende comidas e bebidas",
    keywords: ["comida", "bebida", "refeição", "prato", "chef", "cozinheiro", "padeiro"],
  },

  // Kafras
  kafra: {
    id: "kafra",
    name: "Funcionária Kafra",
    category: "kafra",
    sprite: "4_F_KAFRA1",
    alternativeSprites: ["4_F_KAFRA2", "4_F_KAFRA3", "4_F_KAFRA4", "4_F_KAFRA5", "4_F_KAFRA6", "4_F_KAFRA7"],
    dialogues: [
      "Bem-vindo ao Serviço Kafra! Como posso ajudá-lo hoje?",
      "Serviço Kafra, sempre ao seu dispor!",
      "Precisa armazenar itens ou teleportar? Estou aqui para ajudar!",
      "A Corporação Kafra agradece sua preferência!",
      "Nossos serviços são os mais confiáveis de Rune-Midgard!",
    ],
    description: "Uma funcionária da Corporação Kafra que oferece serviços diversos",
    keywords: ["kafra", "armazenamento", "teleporte", "salvar", "corporação", "serviço"],
  },

  // NPCs de Quest
  quest_giver: {
    id: "quest_giver",
    name: "Aventureiro",
    category: "quest",
    sprite: "4_M_BARDSINGER",
    alternativeSprites: ["4_M_BARD", "4_F_DANCER", "4_M_SAGE_A", "4_M_SAGE_B", "4_F_SAGE"],
    dialogues: [
      "Olá aventureiro! Preciso da sua ajuda com uma missão importante.",
      "Você parece forte! Poderia me ajudar com um problema?",
      "Estou procurando alguém corajoso para uma missão. Interessado?",
      "Tenho uma tarefa que requer habilidades especiais. Você parece ser a pessoa certa!",
      "Uma recompensa generosa aguarda quem me ajudar com esta missão!",
    ],
    description: "Um NPC que oferece missões e recompensas",
    keywords: ["quest", "missão", "tarefa", "aventura", "recompensa", "ajuda"],
  },
  village_chief: {
    id: "village_chief",
    name: "Chefe da Vila",
    category: "quest",
    sprite: "4_M_ORIENT01",
    alternativeSprites: ["4_M_MANAGER", "4_M_MAYOR", "4_M_SAGE_C"],
    dialogues: [
      "Como líder desta vila, peço sua ajuda com um problema sério.",
      "Nossa comunidade está enfrentando dificuldades e precisamos de um herói.",
      "Você parece ser um aventureiro capaz. Temos uma situação que requer sua atenção.",
      "Em nome de todos os moradores, solicito sua assistência.",
      "Se você nos ajudar, a vila inteira ficará em dívida com você.",
    ],
    description: "Um líder de vila que oferece missões importantes",
    keywords: ["chefe", "líder", "vila", "aldeia", "comunidade", "problema"],
  },

  // NPCs Utilitários
  healer: {
    id: "healer",
    name: "Curandeiro",
    category: "utility",
    sprite: "4_F_PRIEST",
    alternativeSprites: ["4_M_PRIEST", "4_F_ACOLYTE", "4_M_ACOLYTE"],
    dialogues: [
      "Que a luz divina cure suas feridas!",
      "Precisa de cura? Estou aqui para ajudar!",
      "Deixe-me restaurar sua saúde, aventureiro!",
      "Minhas habilidades de cura estão à sua disposição.",
      "Que as bênçãos divinas estejam com você!",
    ],
    description: "Um NPC que oferece serviços de cura",
    keywords: ["cura", "saúde", "ferida", "hp", "vida", "sacerdote", "acolito"],
  },
  blacksmith: {
    id: "blacksmith",
    name: "Ferreiro",
    category: "utility",
    sprite: "4_M_BLACKSMITH",
    alternativeSprites: ["4_F_BLACKSMITH", "1_M_SMITH"],
    dialogues: [
      "Precisa de armas ou armaduras? Eu forjo as melhores!",
      "Posso melhorar seu equipamento com minhas habilidades de ferraria!",
      "Minhas criações são conhecidas em todo o reino!",
      "Traga-me os materiais certos e forjarei algo incrível para você!",
      "Nenhum metal é difícil demais para meu martelo!",
    ],
    description: "Um ferreiro que forja e melhora equipamentos",
    keywords: ["ferreiro", "forja", "arma", "armadura", "equipamento", "refinar", "melhorar"],
  },
  alchemist: {
    id: "alchemist",
    name: "Alquimista",
    category: "utility",
    sprite: "4_M_ALCHE_A",
    alternativeSprites: ["4_F_ALCHE", "4_M_ALCHE_B", "4_M_ALCHE_C"],
    dialogues: [
      "Poções, elixires e muito mais! O que você procura?",
      "Minhas poções podem curar qualquer mal!",
      "Precisa de algo especial? Posso criar com minha alquimia!",
      "A ciência da alquimia é fascinante, não acha?",
      "Com os ingredientes certos, posso criar maravilhas!",
    ],
    description: "Um alquimista que cria poções e itens especiais",
    keywords: ["alquimista", "poção", "elixir", "mistura", "ingrediente", "química"],
  },

  // NPCs de Classe
  job_changer: {
    id: "job_changer",
    name: "Mestre de Classes",
    category: "job",
    sprite: "4_M_JOB_KNIGHT",
    alternativeSprites: ["4_M_JOB_WIZARD", "4_M_JOB_HUNTER", "4_M_JOB_PRIEST", "4_F_JOB_KNIGHT"],
    dialogues: [
      "Está pronto para avançar em sua jornada como aventureiro?",
      "Vejo potencial em você para se tornar algo maior!",
      "O caminho que escolher definirá seu destino.",
      "Cada classe tem seus próprios poderes e responsabilidades.",
      "Escolha sabiamente, pois esta decisão moldará sua aventura.",
    ],
    description: "Um NPC que permite mudar de classe",
    keywords: ["classe", "job", "mudança", "evolução", "habilidade", "profissão"],
  },
  skill_trainer: {
    id: "skill_trainer",
    name: "Instrutor de Habilidades",
    category: "job",
    sprite: "4_M_JOB_WIZARD",
    alternativeSprites: ["4_F_JOB_WIZARD", "4_M_SAGE_A", "4_F_SAGE"],
    dialogues: [
      "Deseja aprender novas habilidades? Estou aqui para ensinar!",
      "O conhecimento é poder, e eu tenho muito a compartilhar.",
      "Com treinamento adequado, você pode desbloquear seu verdadeiro potencial.",
      "Minhas técnicas foram passadas por gerações de mestres.",
      "Aprender é um processo contínuo. Vamos começar?",
    ],
    description: "Um NPC que ensina habilidades e técnicas",
    keywords: ["habilidade", "skill", "treino", "aprender", "ensinar", "técnica"],
  },

  // NPCs de Evento
  santa: {
    id: "santa",
    name: "Papai Noel",
    category: "event",
    sprite: "4_M_SANTA",
    alternativeSprites: ["4_F_SANTA"],
    dialogues: [
      "Ho ho ho! Feliz Natal, aventureiro!",
      "Você foi um bom aventureiro este ano?",
      "Tenho presentes especiais para quem me ajudar!",
      "O espírito natalino está no ar! Não consegue sentir?",
      "Ajude-me a espalhar a alegria do Natal por todo o reino!",
    ],
    description: "Um NPC de evento de Natal",
    keywords: ["natal", "presente", "festa", "celebração", "inverno", "neve"],
  },
  halloween: {
    id: "halloween",
    name: "Mestre do Halloween",
    category: "event",
    sprite: "4_M_HALLOWEEN",
    alternativeSprites: ["4_F_HALLOWEEN", "4_M_HALLO"],
    dialogues: [
      "Muahahaha! Bem-vindo ao Halloween mais assustador de todos!",
      "Doces ou travessuras? A escolha é sua!",
      "As criaturas da noite estão à solta! Tenha cuidado!",
      "Quer participar do nosso festival macabro?",
      "Fantasmas, bruxas e monstros... todos estão celebrando esta noite!",
    ],
    description: "Um NPC de evento de Halloween",
    keywords: ["halloween", "assustador", "doces", "travessuras", "fantasma", "bruxa", "monstro"],
  },

  // NPCs de Guilda
  guild_manager: {
    id: "guild_manager",
    name: "Gerente de Guilda",
    category: "guild",
    sprite: "4_M_GUILDMAN",
    alternativeSprites: ["4_F_GUILDWOMAN", "4_M_MANAGER"],
    dialogues: [
      "Bem-vindo ao Salão das Guildas! Como posso ajudá-lo hoje?",
      "Deseja criar uma guilda? Está no lugar certo!",
      "Guildas são fundamentais para a cooperação entre aventureiros.",
      "Gerenciar uma guilda é uma grande responsabilidade.",
      "Unidos somos mais fortes! Este é o lema das guildas.",
    ],
    description: "Um NPC que gerencia assuntos relacionados a guildas",
    keywords: ["guilda", "clã", "grupo", "aliança", "castelo", "guerra"],
  },
  castle_guardian: {
    id: "castle_guardian",
    name: "Guardião do Castelo",
    category: "guild",
    sprite: "4_M_KNIGHT_A",
    alternativeSprites: ["4_M_KNIGHT_B", "4_F_KNIGHT", "4_M_GUARDIAN"],
    dialogues: [
      "Halt! Este castelo pertence à guilda [Nome da Guilda]!",
      "Apenas membros autorizados podem entrar neste castelo.",
      "Estou aqui para proteger este castelo com minha vida!",
      "Este castelo foi conquistado com sangue e honra.",
      "Desafiantes devem provar seu valor na Guerra do Emperium!",
    ],
    description: "Um NPC que guarda castelos de guildas",
    keywords: ["castelo", "guardião", "protetor", "guerra", "emperium", "defesa"],
  },

  // NPCs Personalizados
  custom_npc: {
    id: "custom_npc",
    name: "NPC Personalizado",
    category: "custom",
    sprite: "4_M_YOUNGKNIGHT",
    alternativeSprites: ["4_F_YOUNGKNIGHT", "4_M_REDSWORD", "4_F_REDSWORD"],
    dialogues: [
      "Olá aventureiro! Sou um NPC personalizado.",
      "Estou aqui para ajudar com funções especiais!",
      "Meu criador me programou para tarefas específicas.",
      "Precisa de algo diferente? Estou à disposição!",
      "Sou único em todo o reino de Rune-Midgard!",
    ],
    description: "Um NPC personalizado com funções específicas",
    keywords: ["personalizado", "especial", "único", "função", "específico"],
  },
}

// Função para obter um NPC aleatório de uma categoria
export function getRandomNpcFromCategory(category: string): NpcType {
  const npcsInCategory = Object.values(NPC_TYPES).filter((npc) => npc.category === category)
  if (npcsInCategory.length === 0) {
    return NPC_TYPES.custom_npc // Fallback para NPC personalizado
  }
  return npcsInCategory[Math.floor(Math.random() * npcsInCategory.length)]
}

// Função para obter um sprite aleatório para um tipo de NPC
export function getRandomSpriteForNpcType(npcType: NpcType): string {
  if (!npcType.alternativeSprites || npcType.alternativeSprites.length === 0) {
    return npcType.sprite
  }

  const allSprites = [npcType.sprite, ...npcType.alternativeSprites]
  return allSprites[Math.floor(Math.random() * allSprites.length)]
}

// Função para detectar o tipo de NPC com base em palavras-chave no prompt
export function detectNpcTypeFromPrompt(prompt: string): string {
  const promptLower = prompt.toLowerCase()

  // Verificar cada tipo de NPC
  for (const [id, npcType] of Object.entries(NPC_TYPES)) {
    // Verificar se alguma palavra-chave do NPC está no prompt
    if (npcType.keywords.some((keyword) => promptLower.includes(keyword))) {
      return id
    }
  }

  // Verificar categorias gerais
  if (promptLower.includes("loja") || promptLower.includes("vend") || promptLower.includes("compra")) {
    return "merchant"
  }

  if (promptLower.includes("kafra") || promptLower.includes("armazen") || promptLower.includes("teleport")) {
    return "kafra"
  }

  if (promptLower.includes("quest") || promptLower.includes("missão") || promptLower.includes("tarefa")) {
    return "quest_giver"
  }

  if (promptLower.includes("cura") || promptLower.includes("heal") || promptLower.includes("vida")) {
    return "healer"
  }

  if (promptLower.includes("classe") || promptLower.includes("job") || promptLower.includes("profissão")) {
    return "job_changer"
  }

  if (promptLower.includes("natal") || promptLower.includes("presente") || promptLower.includes("noel")) {
    return "santa"
  }

  if (promptLower.includes("halloween") || promptLower.includes("bruxa") || promptLower.includes("fantasma")) {
    return "halloween"
  }

  if (promptLower.includes("guilda") || promptLower.includes("clã") || promptLower.includes("aliança")) {
    return "guild_manager"
  }

  // Se não encontrar nenhum tipo específico, retornar NPC personalizado
  return "custom_npc"
}

// Função para integrar com a API Divine Pride e obter sprites reais
export async function getNpcSpriteFromDivinePride(spriteId: string): Promise<string | null> {
  try {
    // Verificar se o spriteId é válido
    if (!spriteId || typeof spriteId !== "string") {
      return null
    }

    // Construir URL da imagem
    const imageUrl = `https://static.divine-pride.net/images/npcsprites/${spriteId}.gif`

    // Verificar se a imagem existe
    const response = await fetch(imageUrl, { method: "HEAD" })

    if (response.ok) {
      return imageUrl
    }

    return null
  } catch (error) {
    console.error(`Erro ao buscar sprite do NPC ${spriteId}:`, error)
    return null
  }
}

// Função para obter um diálogo aleatório para um tipo de NPC
export function getRandomDialogueForNpcType(npcType: NpcType): string {
  if (!npcType.dialogues || npcType.dialogues.length === 0) {
    return "Olá aventureiro! Como posso ajudá-lo hoje?"
  }

  return npcType.dialogues[Math.floor(Math.random() * npcType.dialogues.length)]
}
