import { client } from "../core/httpClient";
import { unwrap } from "../core/errors";

export const categoryApi = {
  list: (request = { page: 1, size: 10 }) =>
    client.get("/api/v1/categories", { params: request }).then(unwrap),
};
