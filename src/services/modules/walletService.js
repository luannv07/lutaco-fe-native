import { client } from "../core/httpClient";
import { unwrap } from "../core/errors";

export const walletApi = {
  list: (request = { page: 1, size: 10 }) =>
    client.get("/api/v1/wallets", { params: request }).then(unwrap),
};
