import { client } from "../core/httpClient";

export const api = {
  get: (path, config) => client.get(path, config).then((resp) => resp?.data),
  post: (path, body, config) =>
    client.post(path, body, config).then((resp) => resp?.data),
  put: (path, body, config) =>
    client.put(path, body, config).then((resp) => resp?.data),
  patch: (path, body, config) =>
    client.patch(path, body, config).then((resp) => resp?.data),
  delete: (path, config) =>
    client.delete(path, config).then((resp) => resp?.data),
};
