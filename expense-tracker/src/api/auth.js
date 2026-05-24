// Auth against JSON Server. JSON Server has no real auth, so we simulate it:
// look up the user by email, check the password, and return a fake token.
// In a real backend, this would be a POST /auth/login endpoint.

import { apiClient, ApiError } from "./client";

export async function login(email, password) {
  // Query users by email. JSON Server returns an array.
  const users = await apiClient.get(
    `/users?email=${encodeURIComponent(email)}`,
  );

  if (users.length === 0) {
    throw new ApiError("No account found with that email.", 401, null);
  }

  const user = users[0];
  if (user.password !== password) {
    throw new ApiError("Incorrect password.", 401, null);
  }

  // Return a fake token. In a real app this would come from the server.
  // We base64-encode the user id so the token at least looks token-like.
  const token = `fake-token-${btoa(user.id)}-${Date.now()}`;

  // Don't send the password back to the client.
  const { password: _pw, ...safeUser } = user;
  return { token, user: safeUser };
}

export async function signup(name, email, password) {
  // Check if email is already taken.
  const existing = await apiClient.get(
    `/users?email=${encodeURIComponent(email)}`,
  );
  if (existing.length > 0) {
    throw new ApiError("An account with that email already exists.", 409, null);
  }

  // Create the user. JSON Server assigns the id.
  const user = await apiClient.post("/users", { name, email, password });

  const token = `fake-token-${btoa(user.id)}-${Date.now()}`;
  const { password: _pw, ...safeUser } = user;
  return { token, user: safeUser };
}
