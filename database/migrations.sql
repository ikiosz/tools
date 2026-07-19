-- Migração de otimização e correções — Tools Help rAthena
-- Rode este script no banco de produção (MariaDB/MySQL).
-- Sintaxe "IF NOT EXISTS" para índices requer MariaDB 10.x (o dump é MariaDB).

USE rathena_tools;

-- 1) Índice composto para a checagem de "visita nas últimas 24h por IP"
--    (a rota /api/statistics/visit filtra por ip_address + visit_date).
CREATE INDEX IF NOT EXISTS idx_visits_ip_date ON visits (ip_address, visit_date);

-- 2) Índice em download_history.download_date para as estatísticas por período.
CREATE INDEX IF NOT EXISTS idx_download_history_date ON download_history (download_date);

-- 3) Garante o índice de acesso rápido por faixa de datas de login (se ainda não existir).
CREATE INDEX IF NOT EXISTS idx_user_login_history_login_date ON user_login_history (login_date);

-- Observação sobre senhas:
-- Não é possível re-hashear as senhas legadas em texto puro sem conhecê-las.
-- O login agora detecta senhas sem hash, valida uma última vez em texto puro e,
-- no primeiro login bem-sucedido, grava o hash bcrypt automaticamente
-- (ver lib/password.ts e lib/auth.ts). Assim a migração é gradual e transparente.
