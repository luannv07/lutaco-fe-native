import { client } from "../core/httpClient";
import { unwrap } from "../core/errors";

export const dashboardApi = {
  summary: (period = "LAST_1_MONTH") =>
    client
      .get("/api/v1/dashboard/summary", { params: { period } })
      .then(unwrap),
  exportBasic: (period = "LAST_1_MONTH") =>
    client
      .get("/api/v1/dashboard/export/basic", { params: { period } })
      .then((resp) => resp?.data)
      .catch(() =>
        client
          .get("/api/v1/export/basic", { params: { period } })
          .then((resp) => resp?.data),
      ),
  exportAdvanced: (period = "LAST_1_MONTH") =>
    client
      .get("/api/v1/dashboard/export/advanced", { params: { period } })
      .then((resp) => resp?.data)
      .catch(() =>
        client
          .get("/api/v1/export/advanced", { params: { period } })
          .then((resp) => resp?.data),
      ),
};
