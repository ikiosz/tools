-- Criação do banco de dados
CREATE DATABASE IF NOT EXISTS rathena_tools DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rathena_tools;

-- Tabela de usuários (senha armazenada como hash bcrypt)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) DEFAULT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  is_premium TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  provider VARCHAR(50) DEFAULT NULL,
  provider_id VARCHAR(255) DEFAULT NULL,
  last_login DATETIME DEFAULT NULL,
  image_url VARCHAR(255) DEFAULT NULL,
  KEY idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Usuários de demonstração.
-- IMPORTANTE: gere os hashes com bcrypt e substitua abaixo. Os valores de
-- exemplo abaixo correspondem a "admin123" e "user123" hasheados (troque em produção).
INSERT INTO users (name, email, password, role, is_premium, created_at) VALUES
('Administrador', 'admin@example.com', '$2a$10$SUBSTITUA_POR_HASH_BCRYPT_REAL_ADMIN', 'admin', 1, NOW()),
('Usuário', 'user@example.com', '$2a$10$SUBSTITUA_POR_HASH_BCRYPT_REAL_USER', 'user', 0, NOW());

-- Tabela de arquivos (categoria via coluna category_id — 1:N)
CREATE TABLE IF NOT EXISTS files (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  access ENUM('free', 'apoiador') NOT NULL DEFAULT 'free',
  url VARCHAR(255) NOT NULL,
  image_url VARCHAR(255),
  type ENUM('file', 'image') NOT NULL DEFAULT 'file',
  category_id INT DEFAULT NULL,
  downloads INT NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_files_access (access),
  KEY fk_file_category (category_id)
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

-- Tabela de histórico de downloads
CREATE TABLE IF NOT EXISTS download_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  file_id INT NOT NULL,
  user_id INT NOT NULL,
  download_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (file_id) REFERENCES files(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  KEY idx_download_history_date (download_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de visitas
CREATE TABLE IF NOT EXISTS visits (
  id INT AUTO_INCREMENT PRIMARY KEY,
  visit_date DATETIME NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  user_agent VARCHAR(255) DEFAULT NULL,
  referrer VARCHAR(255) DEFAULT NULL,
  KEY idx_visit_date (visit_date),
  KEY idx_visits_ip_date (ip_address, visit_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
