const PLACEHOLDER_PREFIXES = ['gsk_your', 'your_pinecone', 'hf_your', 'pcsk_demo'];

/**
 * Returns true when a credential is empty or still the placeholder value
 * shipped in .env.example (e.g. "gsk_your_groq_api_key_here").
 */
export function isPlaceholderValue(value: string | undefined | null): boolean {
  const trimmed = (value || '').trim();
  if (!trimmed) return true;
  const lowered = trimmed.toLowerCase();
  return PLACEHOLDER_PREFIXES.some((prefix) => lowered.startsWith(prefix));
}
