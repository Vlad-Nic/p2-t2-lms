import { AuthApiError } from "../services/authErrors.js";

// Same users as backend data-dev.sql. Password for all: Password123!
export const MOCK_PASSWORD = "Password123!";
export const mockUsers = [
    { id: 1, email: "admin1@lms.dev", firstName: "Alice", lastName: "Admin", roles: ["ADMIN", "TRAINER"], active: true },
    { id: 3, email: "trainer1@lms.dev", firstName: "Tina", lastName: "Turner", roles: ["TRAINER"], active: true },
    { id: 7, email: "learner1@lms.dev", firstName: "Liam", lastName: "Lopez", roles: ["LEARNER"], active: true },
    { id: 15, email: "inactive@lms.dev", firstName: "Ivan", lastName: "Inactive", roles: ["LEARNER"], active: false },
];

// Mock with the same shape as httpAuthApi, so pages can't tell the difference.
export const mockAuthApi = {
    async login({ email, password }) {
        const user = mockUsers.find((u) => u.email === email);
        if (!user || password !== MOCK_PASSWORD) {
            throw new AuthApiError(401, "INVALID_CREDENTIALS", "Invalid email or password");
        }
        if (!user.active) {
            throw new AuthApiError(403, "ACCOUNT_INACTIVE", "Account is inactive");
        }
        const { active, ...publicUser } = user;
        return { accessToken: `mock-token-${user.id}`, tokenType: "Bearer", expiresIn: 3600, user: publicUser };
    },
};
