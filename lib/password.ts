import bcrypt from "bcryptjs"

const SALT_ROUNDS = 10

// Detecta se a string já é um hash bcrypt ($2a$, $2b$ ou $2y$)
export function isHashed(value: string | null | undefined): boolean {
  return !!value && /^\$2[aby]\$/.test(value)
}

// Gera o hash de uma senha em texto puro
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS)
}

// Verifica uma senha. Compatível com senhas legadas em texto puro:
// se o valor armazenado não for um hash, faz comparação direta (uma vez),
// permitindo migração gradual para hash no primeiro login bem-sucedido.
export async function verifyPassword(plain: string, stored: string | null | undefined): Promise<boolean> {
  if (!stored) return false
  if (isHashed(stored)) {
    return bcrypt.compare(plain, stored)
  }
  // Senha legada sem hash
  return plain === stored
}
