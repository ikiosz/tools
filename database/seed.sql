-- Inserir usuários de demonstração
-- Senhas: admin123, premium123, free123 (já com hash bcrypt)
INSERT INTO users (name, email, password, role, is_premium, created_at) VALUES
('Administrador', 'admin@example.com', '$2a$10$XFE/UzKIIQjxDKJpbjzQo.F.8m16Wt6.y9hKL.z.MmNgrY5G7Fwuy', 'admin', 1, NOW()),
('Usuário Premium', 'premium@example.com', '$2a$10$XFE/UzKIIQjxDKJpbjzQo.F.8m16Wt6.y9hKL.z.MmNgrY5G7Fwuy', 'user', 1, NOW()),
('Usuário Free', 'free@example.com', '$2a$10$XFE/UzKIIQjxDKJpbjzQo.F.8m16Wt6.y9hKL.z.MmNgrY5G7Fwuy', 'user', 0, NOW());

-- Inserir arquivos de demonstração
INSERT INTO files (name, description, access, url, image_url, type, upload_date, downloads) VALUES
('Guia de Instalação rAthena.pdf', 'Guia completo para instalação do emulador rAthena em Windows e Linux', 'free', '#', '/digital-document-icon.png', 'file', NOW(), 128),
('Scripts Premium Pack.zip', 'Pacote com 50 scripts premium para NPCs, quests e eventos especiais', 'apoiador', '#', '/zipper-closeup.png', 'file', NOW(), 45),
('Mapa Personalizado - Cidade Élfica', 'Mapa personalizado de uma cidade élfica com NPCs e quests', 'apoiador', '#', '/world-continents.png', 'image', NOW(), 32),
('Tutorial - Criando seu primeiro NPC', 'Tutorial passo a passo para criar seu primeiro NPC com diálogos e funções básicas', 'free', '#', '/coding-tutorial.png', 'file', NOW(), 95),
('Pack de Sprites Premium', 'Pacote com 100 sprites personalizados de alta qualidade para NPCs e monstros', 'apoiador', '#', '/forest-sprites-gathering.png', 'file', NOW(), 27);

-- Inserir emuladores
INSERT INTO emulators (id, name, description, github_url, website_url, forum_url, docs_url, stars, forks, language, last_update, status) VALUES
('rathena', 'rAthena (Brasil)', 'Um emulador de servidor Ragnarok Online de código aberto, escrito em C++. Suporta as versões mais recentes do jogo e possui uma comunidade ativa de desenvolvedores.', 'https://github.com/rathena/rathena', 'https://rathena.org', 'https://rathena.org/board', 'https://github.com/rathena/rathena/wiki', 1800, 1200, 'C++', '20/09/2024', 'active'),
('hercules', 'Hercules', 'Um emulador de servidor Ragnarok Online derivado do Athena, com foco em desempenho e estabilidade. Mantém compatibilidade com scripts e plugins do rAthena.', 'https://github.com/HerculesWS/Hercules', 'https://herc.ws', 'https://herc.ws/board', 'https://github.com/HerculesWS/Hercules/wiki', 1200, 800, 'C', '15/09/2024', 'active');

-- Inserir servidores
INSERT INTO servers (id, name, region, flag, last_update, download_url, official_site, status) VALUES
('bro', 'bRO (Brasil)', 'Brasil', '🇧🇷', '18/09/2024', 'https://playragnarokonlinebr.com/download', 'https://playragnarokonlinebr.com', 'online'),
('iro', 'iRO (Internacional)', 'Internacional', '🇺🇸', '16/09/2024', 'https://www.playragnarok.com/download/', 'https://www.playragnarok.com', 'online'),
('jro', 'jRO (Japão)', 'Japão', '🇯🇵', '16/09/2024', 'https://ragnarokonline.gungho.jp/gameguide/download/', 'https://ragnarokonline.gungho.jp', 'online'),
('kro', 'kRO (Coreia)', 'Coreia', '🇰🇷', '19/09/2024', 'https://ro.gnjoy.com/index.asp', 'https://ro.gnjoy.com', 'online');

-- Inserir categorias de arquivos
INSERT INTO file_categories (name, description) VALUES
('Tutoriais', 'Guias e tutoriais para ajudar no desenvolvimento'),
('Scripts', 'Scripts prontos para uso em servidores'),
('Mapas', 'Mapas personalizados para servidores'),
('Sprites', 'Sprites e gráficos personalizados'),
('Ferramentas', 'Utilitários e ferramentas para administração');

-- Relacionar arquivos com categorias
INSERT INTO file_category_relations (file_id, category_id) VALUES
(1, 1), -- Guia de Instalação -> Tutoriais
(2, 2), -- Scripts Premium Pack -> Scripts
(3, 3), -- Mapa Personalizado -> Mapas
(4, 1), -- Tutorial NPC -> Tutoriais
(5, 4); -- Pack de Sprites -> Sprites
