const baseUrl = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "")
const tokenKey = "dosa-token"
const userKey = "dosa-user"

export interface AuthUser {
  id: number
  name: string
  email: string
}

export interface AuthPatient {
  id: number
  name: string
  age?: number | null
}

export interface AuthProfile {
  id: number
  name: string
  age?: number | null
  type: "person" | "animal"
  species?: string | null
}

export interface AuthResponse {
  token: string
  user: AuthUser
  patient?: AuthPatient | null
  profile?: AuthProfile | null
}

export interface AuthMe {
  user: AuthUser
  patient: AuthPatient | null
  profile?: AuthProfile | null
}

export class ApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message)
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(tokenKey)
  } catch (error) {
    console.error("Não foi possível acessar a sessão.", error)
    return null
  }
}

export function saveSession(session: AuthResponse) {
  if (!session.token || !session.user || typeof session.user.id !== "number") {
    throw new ApiError("A resposta de autenticação é inválida.")
  }
  try {
    localStorage.setItem(userKey, JSON.stringify(session.user))
    localStorage.setItem(tokenKey, session.token)
  } catch (error) {
    clearSession()
    console.error("Não foi possível salvar a sessão.", error)
    throw new ApiError("Não foi possível salvar a sessão neste navegador.")
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(tokenKey)
    localStorage.removeItem(userKey)
  } catch (error) {
    console.error("Não foi possível limpar a sessão.", error)
  }
}

export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown; public?: boolean } = {},
): Promise<T> {
  const token = options.public ? null : getToken()
  let response: Response
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: options.method ?? "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
    })
  } catch (error) {
    console.error("Falha ao conectar à API.", error)
    throw new ApiError("Não foi possível conectar à API. Verifique sua conexão e tente novamente.")
  }

  if (response.status === 401 && !options.public && getToken() === token) {
    clearSession()
    window.dispatchEvent(new Event("dosa:session-expired"))
  }
  if (!response.ok) {
    const data: unknown = await response.json().catch(() => null)
    const message = data && typeof data === "object" && "message" in data && typeof data.message === "string"
      ? data.message
      : "Não foi possível concluir a operação. Tente novamente."
    throw new ApiError(message, response.status)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}
