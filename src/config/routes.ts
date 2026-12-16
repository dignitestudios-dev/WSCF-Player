export const PUBLIC_ROUTES = [
  "/",
  "/auth/login",
  "/auth/member-login",
  "/auth/forgot-password",
  "/auth/players-rating-lookup",
  "/auth/verify-email",
  "/auth/verify-email-prompt",
  "/auth/set-new-password",
  "/auth/register",
  "/auth/register-coach",
  "/auth/membership-validation", // redirects to the payment page
  "/membership/payment",
  "/auth/tournament-participants",
  "/membership/success",
  "/membership/cancel",
];
// /players is the picker and the add-a-child flow: both need an account,
// neither is the dashboard.
export const PROTECTED_ROUTES = ["/dashboard", "/players"];
export const AUTH_REDIRECT = "/auth/login";
export const MEMBER_LOGIN_ROUTE = "/auth/member-login";
export const BECOME_MEMBER_ROUTE = "/auth/register";
export const COACH_REGISTER_ROUTE = "/auth/register-coach";
export const MY_TEAM_ROUTE = "/dashboard/team";
export const FORGOT_PASSWORD_ROUTE = "/auth/forgot-password";
export const PLAYERS_RATING_ROUTE = "/auth/players-rating-lookup";
export const DASHBOARD_PLAYERS_RATING_ROUTE = "/dashboard/players-rating-lookup";
export const TOURNAMENT_PARTICIPANTS_ROUTE = "/auth/tournament-participants";
export const PLAYER_PROFILE_ROUTE = "/auth/player-profile";
export const DASHBOARD_PLAYER_PROFILE_ROUTE = "/dashboard/player-profile";

export function getPlayerProfileRoute(id: string) {
  return `${PLAYER_PROFILE_ROUTE}/${id}`;
}

export function getDashboardPlayerProfileRoute(id: string) {
  return `${DASHBOARD_PLAYER_PROFILE_ROUTE}/${id}`;
}
// Where the link in the verification email lands, signed in or not.
export const VERIFY_EMAIL_ROUTE = "/auth/verify-email";
// The skippable "verify your email" step shown once, after the first payment.
export const VERIFY_EMAIL_PROMPT_ROUTE = "/auth/verify-email-prompt";
export const MEMBERSHIP_PAYMENT_ROUTE = "/membership/payment";
export {
  SELECT_PLAYER_ROUTE,
  ADD_PLAYER_ROUTE,
} from "@/features/players/routes";
export {
  MEMBERSHIP_SUCCESS_ROUTE,
  MEMBERSHIP_CANCEL_ROUTE,
} from "@/features/membership/constants/routes";
export const SET_NEW_PASSWORD_ROUTE = "/auth/set-new-password";
export const DEFAULT_REDIRECT = "/dashboard";
export const SETTINGS_ROUTE = "/dashboard/settings";
export const MY_PROFILE_ROUTE = "/dashboard/my-profile";
export const REGISTERED_TOURNAMENTS_ROUTE = "/dashboard/registered-tournaments";
export const DASHBOARD_TOURNAMENTS_ROUTE = "/dashboard/tournaments";
export const MY_HISTORY_ROUTE = "/dashboard/my-history";
export const DASHBOARD_CHANGE_PASSWORD_ROUTE = "/dashboard/change-password";
export const DASHBOARD_TOURNAMENT_DETAILS_ROUTE = "/dashboard/tournaments";
export const DASHBOARD_TOURNAMENT_PARTICIPANTS_ROUTE = "/dashboard/tournament-participants";

export function getTournamentDetailsRoute(id: string, from?: "dashboard" | "registered") {
  const base = `${DASHBOARD_TOURNAMENT_DETAILS_ROUTE}/${id}`;
  if (!from) return base;
  return `${base}?from=${from}`;
}

export function getTournamentRegisteredPlayersRoute(tournamentId: string) {
  // The page lives in app/dashboard/tournaments/[id]/players. This used to end
  // in /participants, a route that does not exist, so "View All" — which only
  // appears once a tournament has more than one page of players — led to a 404.
  return `${DASHBOARD_TOURNAMENT_DETAILS_ROUTE}/${tournamentId}/players`;
}

export function getDashboardTournamentParticipantsRoute(tournamentId?: string) {
  if (!tournamentId) return DASHBOARD_TOURNAMENT_PARTICIPANTS_ROUTE;
  return getTournamentRegisteredPlayersRoute(tournamentId);
}

// Add as the project grows:
// export const ROLE_ROUTES: Record<string, string[]> = { "/admin": ["admin"] };
// export const ONBOARDING_ROUTE = "/onboarding";
// export const MAINTENANCE_ROUTE = "/maintenance";
