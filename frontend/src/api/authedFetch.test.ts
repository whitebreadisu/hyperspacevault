import { describe, it, expect, vi, beforeEach } from "vitest";
import { authedFetch } from "./authedFetch";

const { authState } = vi.hoisted(() => ({
  authState: {
    currentUser: null as {
      getIdToken: (force?: boolean) => Promise<string>;
      reload?: () => Promise<void>;
      emailVerified?: boolean;
    } | null,
  },
}));

vi.mock("../firebase", () => ({
  auth: authState,
}));

describe("authedFetch", () => {
  beforeEach(() => {
    authState.currentUser = null;
    vi.restoreAllMocks();
  });

  it("omits the Authorization header when signed out", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("ok"));
    await authedFetch("/api/inventory");
    const headers = fetchSpy.mock.calls[0][1]?.headers as Headers;
    expect(headers.has("Authorization")).toBe(false);
  });

  it("attaches a Bearer token when signed in", async () => {
    authState.currentUser = { getIdToken: vi.fn().mockResolvedValue("token123") };
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("ok"));
    await authedFetch("/api/inventory");
    const headers = fetchSpy.mock.calls[0][1]?.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer token123");
  });

  describe("verified-email refusal", () => {
    const refusal = () =>
      new Response(JSON.stringify({ detail: "email_not_verified" }), { status: 403 });

    /** A user whose cached token predates the verification. */
    function staleUser(verifiedAfterReload: boolean, verifiedBefore = false) {
      const user = {
        emailVerified: verifiedBefore,
        getIdToken: vi.fn(async (force?: boolean) => (force ? "fresh" : "stale")),
        reload: vi.fn(async () => {
          user.emailVerified = verifiedAfterReload;
        }),
      };
      authState.currentUser = user;
      return user;
    }

    it("retries once with a new token, same request, when the email is verified", async () => {
      staleUser(true);
      const fetchSpy = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValueOnce(refusal())
        .mockResolvedValueOnce(new Response("ok"));
      const init = { method: "POST", body: '{"delta":1}' };
      const res = await authedFetch("/api/inventory/1/adjust", init);
      expect(res.status).toBe(200);
      expect(fetchSpy).toHaveBeenCalledTimes(2);
      const [url, retry] = fetchSpy.mock.calls[1];
      expect(url).toBe("/api/inventory/1/adjust");
      expect(retry).toMatchObject(init);
      expect((retry?.headers as Headers).get("Authorization")).toBe("Bearer fresh");
    });

    it("retries when Firebase's start-up reload already marked the user verified", async () => {
      staleUser(true, true);
      const fetchSpy = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValueOnce(refusal())
        .mockResolvedValueOnce(new Response("ok"));
      expect((await authedFetch("/api/inventory/1/adjust", { method: "POST" })).status).toBe(200);
      const retry = fetchSpy.mock.calls[1][1]?.headers as Headers;
      expect(retry.get("Authorization")).toBe("Bearer fresh");
    });

    it("does not retry for a user who signed out meanwhile", async () => {
      const user = staleUser(true);
      user.reload.mockImplementation(async () => {
        user.emailVerified = true;
        authState.currentUser = null;
      });
      const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(refusal());
      expect((await authedFetch("/api/inventory/1/adjust", { method: "POST" })).status).toBe(403);
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

    it("returns the refusal, still readable, when the email is not verified", async () => {
      const user = staleUser(false);
      const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(refusal());
      const res = await authedFetch("/api/inventory/1/adjust", { method: "POST" });
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(user.getIdToken).not.toHaveBeenCalledWith(true);
      expect(await res.json()).toEqual({ detail: "email_not_verified" });
    });

    it("gives up after one retry", async () => {
      staleUser(true);
      const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async () => refusal());
      const res = await authedFetch("/api/inventory/1/adjust", { method: "POST" });
      expect(res.status).toBe(403);
      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });

    it("returns the refusal when Firebase cannot be reached", async () => {
      const user = staleUser(true);
      user.reload.mockRejectedValue(new Error("auth/network-request-failed"));
      vi.spyOn(globalThis, "fetch").mockResolvedValue(refusal());
      expect((await authedFetch("/api/inventory/1/adjust")).status).toBe(403);
    });

    it("leaves any other 403 alone", async () => {
      const user = staleUser(true);
      const fetchSpy = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValue(new Response("forbidden", { status: 403 }));
      await authedFetch("/api/shares");
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(user.reload).not.toHaveBeenCalled();
    });
  });
});
