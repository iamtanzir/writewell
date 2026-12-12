/**
 * CSS that hides the attribution badge the web host injects outside the app
 * root. It is kept in one place so the portable source archive can drop it
 * (the badge only exists on the hosted deployment, see scripts/package-source.sh).
 */
export const HOST_BADGE_CSS =
  "#lovable-badge{display:none!important;visibility:hidden!important;pointer-events:none!important}";
