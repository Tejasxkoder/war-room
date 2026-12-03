/**
 * Read queries can hit a closed pooled connection when a database restarts or
 * drops an idle client. One retry reconnects without masking real failures.
 */
export function isClosedConnectionError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  if ("code" in error && (error as { code?: unknown }).code === "P1017") {
    return true;
  }

  const message = error instanceof Error ? error.message : "";
  return /server has closed the connection|connectionclosed/i.test(message);
}

export async function readWithRetry<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (!isClosedConnectionError(error)) {
      throw error;
    }

    return run();
  }
}
