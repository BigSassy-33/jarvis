const READ_ONLY_TITAN_TOOLS = new Set([
  'titan_health',
  'titan_execution_status',
]);

/**
 * TITAN exposes both read-only status tools and effectful command tools.
 * Health and execution-status reads remain available with writes disabled;
 * every other TITAN tool requires the explicit JARVIS write opt-in.
 */
export function isTitanToolAllowed(toolName, allowWrites = false) {
  return READ_ONLY_TITAN_TOOLS.has(String(toolName ?? ''))
    ? true
    : Boolean(allowWrites);
}
