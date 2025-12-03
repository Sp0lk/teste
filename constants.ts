
export const WEBHOOK_SITE_TOKEN = "74c65430-0c01-472e-b663-6d3bc2a3fae";
// IMPORTANT: We must use the /token/ endpoint to read requests via API
// We use sorting=newest to get the latest data first.
export const WEBHOOK_API_URL = `https://webhook.site/token/${WEBHOOK_SITE_TOKEN}/requests?sorting=newest`;

// Delay simulado para a visualização no navegador
export const SIMULATED_DELAY = 800;
