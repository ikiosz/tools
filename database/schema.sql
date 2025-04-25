-- Criação do banco de dados
CREATE DATABASE IF NOT EXISTS rathena_tools DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rathena_tools;

-- Tabela de usuários (sem criptografia de senha)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  is_premium TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inserir usuários de demonstração (sem hash)
INSERT INTO users (name, email, password, role, is_premium, created_at) VALUES
('Administrador', 'admin@example.com', 'admin123', 'admin', 1, NOW()),
('Usuário', 'user@example.com', 'user123', 'user', 0, NOW());

-- Tabela de arquivos
CREATE TABLE IF NOT EXISTS files (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  access ENUM('free', 'apoiador') NOT NULL DEFAULT 'free',
  url VARCHAR(255) NOT NULL,
  image_url VARCHAR(255),
  type ENUM('file', 'image') NOT NULL DEFAULT 'file',
  upload_date DATETIME NOT NULL,
  downloads INT NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de emuladores
CREATE TABLE IF NOT EXISTS emulators (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  github_url VARCHAR(255) NOT NULL,
  website_url VARCHAR(255),
  forum_url VARCHAR(255),
  docs_url VARCHAR(255),
  stars INT NOT NULL DEFAULT 0,
  forks INT NOT NULL DEFAULT 0,
  language VARCHAR(50) NOT NULL,
  last_update VARCHAR(50) NOT NULL,
  status ENUM('active', 'maintenance', 'deprecated') NOT NULL DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de servidores
CREATE TABLE IF NOT EXISTS servers (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  region VARCHAR(100) NOT NULL,
  flag VARCHAR(10) NOT NULL,
  last_update VARCHAR(50) NOT NULL,
  download_url VARCHAR(255),
  official_site VARCHAR(255),
  status ENUM('online', 'maintenance', 'unknown') NOT NULL DEFAULT 'unknown',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de comentários para arquivos
CREATE TABLE IF NOT EXISTS file_comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  file_id INT NOT NULL,
  user_id INT NOT NULL,
  comment TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (file_id) REFERENCES files(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de categorias de arquivos
CREATE TABLE IF NOT EXISTS file_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de relação entre arquivos e categorias
CREATE TABLE IF NOT EXISTS file_category_relations (
  file_id INT NOT NULL,
  category_id INT NOT NULL,
  PRIMARY KEY (file_id, category_id),
  FOREIGN KEY (file_id) REFERENCES files(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES file_categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de histórico de downloads
CREATE TABLE IF NOT EXISTS download_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  file_id INT NOT NULL,
  user_id INT NOT NULL,
  download_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (file_id) REFERENCES files(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
