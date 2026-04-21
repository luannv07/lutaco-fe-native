import { client } from "../core/httpClient";
import { unwrap } from "../core/errors";

export const userApi = {
  updateMe: (payload) => client.put("/api/v1/users/me", payload).then(unwrap),
  update: (id, payload) =>
    client.put(`/api/v1/users/${id}`, payload).then(unwrap),
};
