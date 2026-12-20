/* ------------------------------------------------------------------ */
/* Environment bridge                                                 */
/* ------------------------------------------------------------------ */
/* process.env only exists on the server. Client bundles must never     */
/* embed secret payment keys, so this helper resolves to undefined in   */
/* the browser. Payment mode for the client comes from Vite's           */
/* import.meta.env.VITE_* variables instead.                            */
/* ------------------------------------------------------------------ */

declare const process: { env?: Record<string, string> } | undefined;

export const nodeEnv: Record<string, string> | undefined =
  typeof process !== "undefined" ? process.env : undefined;
