import { client } from "../core/httpClient";
import { unwrap } from "../core/errors";

export const transactionApi = {
  list: (request = { page: 1, size: 10 }) =>
    client.get("/api/v1/transactions", { params: request }).then(unwrap),
  create: (payload) =>
    client.post("/api/v1/transactions", payload).then(unwrap),
  disable: (id, walletId) =>
    client.patch(`/api/v1/transactions/${id}/${walletId}/disable`).then(unwrap),
};
