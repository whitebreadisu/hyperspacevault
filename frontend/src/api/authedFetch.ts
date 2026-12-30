import type { User } from "firebase/auth";
import { auth } from "../firebase";

/** True for the backend's verified-email refusal (require_verified_email):
 * 403 {"detail": "email_not_verified"}. Reads a clone, so the caller can still
 * read the response it gets back. */
async function isEmailNotVerified(res: Response): Promise<boolean> {
  if (res.status !== 403) return false;
  try {
    return (await res.clone().json())?.detail === "email_not_verified";
  } catch {
    return false;
  }
}

/** A new ID token if Firebase says the email is verified after all, else null.
 * reload() asks Firebase; getIdToken(true) replaces the cached token, whose
 * `email_verified` claim is the one the backend reads. */
async function tokenIfNowVerified(user: User): Promise<string | null> {
  try {
    await user.reload();
    return user.emailVerified ? await user.getIdToken(true) : null;
  } catch {
    return null;
  }
}

/** fetch() that attaches the current Firebase user's ID token as a Bearer
 * token, if signed in. Most /api/* calls go through this. The tenant
 * routes (inventory, settings, shares, deck check, account) require the
 * Authorization header; the optional-auth routes (base-card detail,
 * feedback) use it when present (ADR-0008) -- the detail endpoint returns
 * real per-tenant quantities when signed in, zeros when not -- and pure
 * catalog reads ignore it.
 *
 * A verified-email refusal is retried once with a new token when the email
 * turns out to be verified. The cached token outlives the
 * verification by up to an hour, and Firebase's own start-up reload updates
 * the User but not that token, so a user who verified on another device was
 * refused with no banner on screen. The retry cannot repeat a write: the gate
 * refuses before the route runs. It is dropped if the user signed out or
 * switched account meanwhile. */
export async function authedFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const user = auth.currentUser;

  const send = (token: string | undefined) => {
    const headers = new Headers(init.headers);
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return fetch(url, { ...init, headers });
  };

  const res = await send(await user?.getIdToken());
  if (!user || !(await isEmailNotVerified(res))) return res;

  const freshToken = await tokenIfNowVerified(user);
  return freshToken && auth.currentUser === user ? send(freshToken) : res;
}
