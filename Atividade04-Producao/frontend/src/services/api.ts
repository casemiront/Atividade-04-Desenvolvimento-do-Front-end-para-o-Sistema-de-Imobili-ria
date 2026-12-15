// A única camada que conhece HTTP. Não grava credenciais em disco ou no navegador.
let authorization = '';
let onUnauthorized = () => {};
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public campos: Record<string, string> = {},
  ) {
    super(message);
  }
}
export function basic(login: string, senha: string) {
  const bytes = new TextEncoder().encode(`${login}:${senha}`);
  return 'Basic ' + btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''));
}
export function setAuth(value: string) {
  authorization = value;
}
export function setUnauthorizedHandler(fn: () => void) {
  onUnauthorized = fn;
}
export async function api<T>(
  route: string,
  options: { method?: string; body?: unknown; signal?: AbortSignal; auth?: string } = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch('/api' + route, {
      method: options.method || 'GET',
      credentials: 'omit',
      cache: 'no-store',
      signal: options.signal,
      headers: {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        Authorization: options.auth ?? authorization,
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError(
      0,
      'Não foi possível conectar ao sistema. Confira se a API está iniciada e tente novamente.',
    );
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && options.auth === undefined) onUnauthorized();
    const fallback =
      response.status === 403
        ? 'Você não tem permissão para esta operação.'
        : response.status === 401
          ? 'Login ou senha inválidos.'
          : 'Não foi possível concluir. Tente novamente.';
    throw new ApiError(response.status, data?.mensagem || fallback, data?.campos || {});
  }
  if (data === null)
    throw new ApiError(
      0,
      'A API retornou uma resposta inesperada. Confira a conexão com o servidor.',
    );
  return data as T;
}
