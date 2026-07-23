-- Tabela de tokens de recuperação de senha.
-- OBS: a aplicação cria esta tabela automaticamente na primeira vez que o
-- recurso é usado (CREATE TABLE IF NOT EXISTS em lib/password-reset.ts).
-- Este arquivo serve como referência / para criar manualmente se preferir.

CREATE TABLE IF NOT EXISTS `password_resets` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `user_id` INT(11) NOT NULL,
  `token_hash` CHAR(64) NOT NULL COMMENT 'SHA-256 do token (o token puro nunca é salvo)',
  `expires_at` DATETIME NOT NULL,
  `used_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pr_token` (`token_hash`),
  KEY `idx_pr_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
