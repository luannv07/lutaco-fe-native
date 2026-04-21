export function normalizeError(error) {
  const status = error?.response?.status;
  const data = error?.response?.data;
  const msg =
    data?.message ||
    data?.errorMessage ||
    (status === 408 ? "Kết nối bị timeout" : null) ||
    error?.message ||
    "Lỗi kết nối";
  return new Error(msg);
}

export function unwrap(resp) {
  const body = resp?.data;
  if (body && typeof body === "object" && "data" in body) {
    return body.data;
  }
  return body;
}
