import { client } from "../core/httpClient";
import { unwrap } from "../core/errors";

export const budgetApi = {
  list: (request = { page: 1, size: 10 }) =>
    client.get("/api/v1/budgets", { params: request }).then(unwrap),
  create: (payload) => client.post("/api/v1/budgets", payload).then(unwrap),
};
