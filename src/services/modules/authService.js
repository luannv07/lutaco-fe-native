import { client } from "../core/httpClient";
import { unwrap } from "../core/errors";

export const authApi = {
  login: (payload) =>
    client.post("/api/v1/auth/login", payload, { skipAuth: true }).then(unwrap),
  register: (payload) =>
    client
      .post("/api/v1/auth/register", payload, { skipAuth: true })
      .then(unwrap),
  logout: () => client.post("/api/v1/auth/logout").then(unwrap),
  me: () => client.get("/api/v1/users/me").then(unwrap),
};
