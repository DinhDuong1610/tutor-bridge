import { newIdempotencyKey } from "@tutorbridge/shared";
import { useMutation } from "@tanstack/react-query";
import { getRandomValues } from "expo-crypto";
import { useCallback, useRef } from "react";
import { api } from "./client";
import { ApiError, call, UnknownOutcomeError } from "./errors";

/**
 * The states every write shows (FR-37): sending, confirmed by the server, failed with a known
 * answer, or unknown outcome. Never show success before the server confirms.
 */
export type CommandState = "idle" | "sending" | "confirmed" | "failed" | "unknown";

/** The outcome is read from `state` and `error`; the promise only says when the attempt ended. */
function settle<T>(attempt: Promise<T>): Promise<T | undefined> {
  return attempt.catch(() => undefined);
}

/**
 * A write that gets any 5xx, with or without a problem body, has an unknown outcome: the command
 * may have committed before the error, so the retry keeps the same Idempotency-Key (INV-20, Đính
 * decided on #83). Only a 4xx is a known failure. Reads keep the {@link ApiError}.
 */
function rethrowAsCommandOutcome(error: unknown): never {
  if (error instanceof ApiError && error.problem.status >= 500) {
    throw new UnknownOutcomeError(error);
  }
  throw error;
}

export function newCommandKey(): string {
  return newIdempotencyKey((bytes) => getRandomValues(bytes));
}

/** How a command's receipt is found again: its `commandType` on the server, fixed or from the input. */
export type CommandOptions<TInput> = { commandType: string | ((input: TInput) => string) };

/** The problem shown for a receipt the server stored as FAILED: only its code is kept (TX16). */
function failedReceipt(errorCode: string | null): ApiError {
  return new ApiError({
    type: "about:blank",
    title: "Không thực hiện được. Vui lòng thử lại.",
    status: 409,
    code: errorCode ?? "COMMAND_FAILED",
    detail: "Không thực hiện được. Vui lòng thử lại.",
    traceId: "",
  });
}

/**
 * After an unknown outcome, asks the server what became of the command (findCommandStatus, TX16, #75;
 * Đính, 30/11/2026) before saying "Chưa rõ kết quả":
 * - SUCCEEDED: sends again with the same key and input. The server answers from the receipt without running
 *   the command twice (INV-20), so the screen gets the first result as if nothing had been lost.
 * - FAILED: a known failure with the stored code; the next submit uses a new key.
 * - PROCESSING, not found (404 OPERATION_NOT_FOUND: never committed, or still running) or a lookup that
 *   fails itself: the outcome stays unknown, with "Thử lại" on the same key as before. A lookup that answers
 *   401 is passed on, so the session ends as for any other request.
 */
async function resolveUnknown<TResult>(
  unknown: UnknownOutcomeError,
  commandType: string,
  idempotencyKey: string,
  resend: () => Promise<TResult>,
): Promise<TResult> {
  let status;
  try {
    status = await call(api.GET("/operations", { params: { query: { idempotencyKey, commandType } } }));
  } catch (error) {
    // A 401 ends the session like any other answer (watchSessionEnd), instead of hiding as "Chưa rõ kết quả"
    // with the old token kept (Codex, #289). Any other failed lookup leaves the outcome unknown.
    if (error instanceof ApiError && error.kind === "session-expired") throw error;
    throw unknown;
  }
  if (status.state === "SUCCEEDED") return resend();
  if (status.state === "FAILED") throw failedReceipt(status.errorCode);
  throw unknown;
}

/**
 * Runs a write command with an Idempotency-Key per user action (INV-20).
 *
 * - `submit` starts an action. The key is created on the first send.
 * - `retry` resends after an unknown outcome with the same key and input, so the server returns
 *   the first result instead of running the command twice.
 * - After a confirmed or failed answer the next `submit` uses a new key: the server keeps the
 *   failed receipt, and the same key with corrected input would be rejected as reused.
 * - With `options.commandType`, an unknown outcome is first looked up on the server (#75).
 */
export function useCommand<TInput, TResult>(
  send: (input: TInput, idempotencyKey: string) => Promise<TResult>,
  options?: CommandOptions<TInput>,
) {
  const key = useRef<string | null>(null);
  const lastInput = useRef<TInput | null>(null);

  const mutation = useMutation<TResult, Error, { input: TInput; key: string }>({
    mutationFn: async ({ input, key: idempotencyKey }) => {
      const attempt = () => send(input, idempotencyKey).catch(rethrowAsCommandOutcome);
      try {
        return await attempt();
      } catch (error) {
        // Only a command with a receipt (an Idempotency-Key and a known commandType) can be looked up.
        if (!(error instanceof UnknownOutcomeError) || !options) throw error;
        const { commandType } = options;
        const type = typeof commandType === "function" ? commandType(input) : commandType;
        return resolveUnknown(error, type, idempotencyKey, attempt);
      }
    },
    retry: false,
    onSettled: (_data, error) => {
      if (!(error instanceof UnknownOutcomeError)) {
        key.current = null;
      }
    },
  });

  const submit = useCallback(
    (input: TInput) => {
      key.current ??= newCommandKey();
      lastInput.current = input;
      return settle(mutation.mutateAsync({ input, key: key.current }));
    },
    [mutation],
  );

  const retry = useCallback(() => {
    if (key.current === null || lastInput.current === null) {
      throw new Error("Nothing to retry: the last command has a known outcome.");
    }
    return settle(mutation.mutateAsync({ input: lastInput.current, key: key.current }));
  }, [mutation]);

  const reset = useCallback(() => {
    key.current = null;
    lastInput.current = null;
    mutation.reset();
  }, [mutation]);

  const state: CommandState = mutation.isPending
    ? "sending"
    : mutation.isSuccess
      ? "confirmed"
      : mutation.error instanceof UnknownOutcomeError
        ? "unknown"
        : mutation.error
          ? "failed"
          : "idle";

  return {
    state,
    submit,
    retry,
    reset,
    result: mutation.data,
    error: mutation.error instanceof ApiError ? mutation.error : null,
  };
}
