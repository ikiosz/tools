import crypto from "crypto"
import { queryPool } from "@/lib/db"

// Tempo de validade do link de recuperação (em minutos).
export const RESET_TOKEN_TTL_MINUTES = 60

let tableEnsured = false

// Cria a tabela de tokens sob demanda (idempotente). Assim o recurso funciona
// mesmo sem rodar uma migration manual.
export async function ensurePasswordResetTable() {
  if (tableEnsured) return
  await queryPool(
    `CREATE TABLE IF NOT EXISTS password_resets (
      id INT(11) NOT NULL AUTO_INCREMENT,
      user_id INT(11) NOT NULL,
      token_hash CHAR(64) NOT NULL,
      expires_at DATETIME NOT NULL,
      used_at DATETIME DEFAULT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_pr_token (token_hash),
      KEY idx_pr_user (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  )
  tableEnsured = true
}

// Guardamos apenas o hash SHA-256 do token no banco. Se o banco vazar,
// os tokens ainda não são utilizáveis (não dá pra reverter o hash).
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex")
}

// Gera um token novo para o usuário e invalida os anteriores ainda pendentes.
export async function createResetToken(userId: number): Promise<string> {
  await ensurePasswordResetTable()

  const token = crypto.randomBytes(32).toString("hex")
  const tokenHash = hashToken(token)

  // Invalida qualquer link anterior que ainda esteja pendente.
  await queryPool(
    "UPDATE password_resets SET used_at = UTC_TIMESTAMP() WHERE user_id = ? AND used_at IS NULL",
    [userId]
  )

  // A expiração é calculada e comparada em UTC no próprio banco, evitando
  // qualquer problema de fuso horário entre Node e o servidor MySQL.
  await queryPool(
    `INSERT INTO password_resets (user_id, token_hash, expires_at)
     VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? MINUTE))`,
    [userId, tokenHash, RESET_TOKEN_TTL_MINUTES]
  )

  return token
}

export type ConsumeResult =
  | { ok: true; id: number; userId: number }
  | { ok: false; reason: "invalid" | "used" | "expired" }

// Valida um token. NÃO marca como usado (isso é feito só após trocar a senha).
export async function validateResetToken(token: string): Promise<ConsumeResult> {
  await ensurePasswordResetTable()

  const tokenHash = hashToken(token)
  const rows = (await queryPool(
    `SELECT id, user_id, used_at, (expires_at < UTC_TIMESTAMP()) AS is_expired
     FROM password_resets WHERE token_hash = ? LIMIT 1`,
    [tokenHash]
  )) as any[]

  if (rows.length === 0) return { ok: false, reason: "invalid" }

  const row = rows[0]
  if (row.used_at) return { ok: false, reason: "used" }
  if (Number(row.is_expired) === 1) return { ok: false, reason: "expired" }

  return { ok: true, id: row.id, userId: row.user_id }
}

export async function markTokenUsed(id: number) {
  await queryPool("UPDATE password_resets SET used_at = UTC_TIMESTAMP() WHERE id = ?", [id])
}
