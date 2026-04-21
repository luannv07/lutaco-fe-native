import { client } from "../core/httpClient";
import { unwrap } from "../core/errors";

export const paymentApi = {
  createPremiumUpgrade: () =>
    client.post("/api/v1/payment/premium-user").then(unwrap),
};
