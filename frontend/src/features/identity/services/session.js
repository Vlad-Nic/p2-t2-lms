// Keeps the logged-in session for this browser tab only (sessionStorage):
// it disappears when the tab closes. Never log the token.
const KEY = "lms.session";

export function saveSession({ accessToken, user }) {
    sessionStorage.setItem(KEY, JSON.stringify({ accessToken, user }));
}

export function loadSession() {
    try {
        return JSON.parse(sessionStorage.getItem(KEY));
    } catch {
        return null;
    }
}

export function clearSession() {
    sessionStorage.removeItem(KEY);
}
