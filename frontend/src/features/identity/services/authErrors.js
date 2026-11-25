// Error thrown by the auth API, carrying the backend's ApiError fields.
export class AuthApiError extends Error {
    constructor(status, code, message) {
        super(message);
        this.name = "AuthApiError";
        this.status = status;
        this.code = code;
    }
}

// Turns any error into a message that is safe to show the user.
export function toUserMessage(error) {
    if (error instanceof AuthApiError) {
        if (error.status === 401) return "Invalid email or password.";
        if (error.status === 403) return "This account is inactive. Contact an administrator.";
        if (error.status === 409) return "An account with this email already exists.";
        if (error.status === 400) return error.message || "Please check the form and try again.";
    }
    return "Something went wrong. Please try again.";
}
