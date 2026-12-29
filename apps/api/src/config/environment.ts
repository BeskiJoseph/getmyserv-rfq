export function getApiPort(): number {
  const port = Number(process.env.API_PORT ?? "4000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("API_PORT must be a valid TCP port");
  }
  return port;
}
