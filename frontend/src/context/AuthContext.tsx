import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  onAuthStateChanged,
  onIdTokenChanged,
  signOut,
  getRedirectResult,
  getAdditionalUserInfo,
  type User,
} from "firebase/auth";
import { auth, googleResolver } from "../firebase";
import { takeGoogleRedirectPending } from "../utils/googleAuth";
import { createAuthChannel, TAB_ID, type AuthChannelMessage } from "../utils/authChannel";
import { capture } from "../analytics/analytics";
import { stashSaveStore } from "../stashes/stashSaveStore";

// A queued stash save is sent only while the user who made it is still the
// one Firebase holds (checked when it is queued and when it is sent).
stashSaveStore.setUidSource(() => auth.currentUser?.uid ?? null);

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
  /** Mirrors user.emailVerified, but as its own piece of state --
   * see refreshEmailVerified below for why. */
  emailVerified: boolean;
  /** Re-fetches the current user's verification status from Firebase
   * and force-refreshes the cached ID token so the backend's next request
   * sees the updated `email_verified` claim too.
   *
   * The trap this works around: firebase/auth's `User` is a mutable class
   * instance. `user.reload()` updates *properties on that same object* in
   * place -- it does not fire onAuthStateChanged (that only fires on
   * sign-in/sign-out transitions, not property changes), so simply calling
   * `setUser(auth.currentUser)` afterwards would pass React the identical
   * object reference and skip the re-render entirely. Tracking
   * emailVerified as its own primitive state sidesteps that: this function
   * always calls setEmailVerified with a fresh boolean read after reload,
   * which React always treats as a real state change.
   *
   * getIdToken(true) forces a fresh ID token from Firebase rather than
   * serving the cached one -- reload() alone updates the *User* object but
   * not the cached token, and the cached token's email_verified claim is
   * what the backend actually checks (require_verified_email). Skipping
   * this step would clear the frontend banner while every subsequent
   * mutation still 403s against the stale claim. */
  refreshEmailVerified: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [emailVerified, setEmailVerified] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(auth, (nextUser) => {
      // The card detail's stash saves belong to one user: a different one
      // (sign-out, sign-in, a switch) drops what is open or queued.
      stashSaveStore.setUser(nextUser?.uid ?? null);
      setUser(nextUser);
      setEmailVerified(nextUser?.emailVerified ?? false);
      setLoading(false);
    });
  }, []);

  // A token refresh does not fire onAuthStateChanged, so this is how the
  // verify banner learns that authedFetch found the email verified.
  useEffect(() => {
    return onIdTokenChanged(auth, (nextUser) => setEmailVerified(nextUser?.emailVerified ?? false));
  }, []);

  // Completes a signInWithRedirect Google sign-in that fell back from a
  // blocked popup (AuthModal's handleGoogleSignIn is the only caller of
  // signInWithRedirect in this app). A blocked-popup redirect navigates the
  // whole browser away and back -- AuthModal itself doesn't survive that
  // round trip (the SPA reloads from scratch), so nothing left over there
  // can pick up the result; this runs from AuthProvider, which always mounts
  // on load, instead. Auth starts without the popup/redirect resolver
  // (src/firebase.ts, Platform Spec §1.8), so Auth's own start-up does not
  // complete a pending redirect -- this call, given googleResolver, is what
  // completes it, and onAuthStateChanged above then reports the signed-in
  // user. It runs only when AuthModal marked a redirect as pending
  // (takeGoogleRedirectPending), so a normal load never fetches the resolver
  // from apis.google.com. Its resolved value is otherwise unused beyond the
  // analytics below; errors (e.g. a collision) are swallowed. Known gap:
  // unlike the popup path, there's no modal left mounted here to show the
  // ADR-0016 "linked to an existing account" notice for a redirect
  // completion -- the error is swallowed rather than surfaced, since there's
  // nowhere in this component to put it.
  useEffect(() => {
    // signup_completed/login_completed (App Spec §22) for the signInWithRedirect
    // fallback -- the ONE real Google-sign-in completion this effect ever
    // observes (per Firebase's own contract, `result` is non-null only
    // immediately after a redirect returns; every other load, including
    // ordinary session-restore rehydration, resolves null here and this
    // never fires). Mirrors AuthModal's popup-path isNewUser check.
    if (!takeGoogleRedirectPending()) return;
    getRedirectResult(auth, googleResolver)
      .then((result) => {
        if (!result) return;
        const info = getAdditionalUserInfo(result);
        capture(info?.isNewUser ? "signup_completed" : "login_completed", { provider: "google" });
      })
      .catch(() => {});
  }, []);

  // Cross-tab sync. The verification email link opens a *new* tab
  // (see VerifyEmailAction's docstring) -- this tab's own stale
  // "unverified" banner/state has no other way to learn the email got
  // verified. This is the "original tab" half of the sync: it listens on
  // the shared BroadcastChannel for "email-verified" (posted by
  // VerifyEmailAction on success) and refreshes this tab's verification
  // state in real time, and it answers "ping" with "pong" so a newly opened
  // landing tab can tell this tab is already open and ready. See
  // utils/authChannel.ts for why TAB_ID must gate every branch here.
  useEffect(() => {
    const channel = createAuthChannel();
    if (!channel) return; // no BroadcastChannel support -- degrade silently

    // Arrow function expression (not a `function` declaration) so
    // TypeScript preserves the `channel` non-null narrowing from the guard
    // above inside this closure.
    const onMessage = (event: MessageEvent<AuthChannelMessage>) => {
      const msg = event.data;
      if (msg.tabId === TAB_ID) return; // ignore this tab's own messages
      if (msg.type === "email-verified") {
        if (auth.currentUser) void refreshEmailVerified();
      } else if (msg.type === "ping") {
        channel.postMessage({ type: "pong", tabId: TAB_ID });
      }
    };

    channel.addEventListener("message", onMessage);
    return () => {
      channel.removeEventListener("message", onMessage);
      channel.close();
    };
    // Deliberately mount-only: refreshEmailVerified reads auth.currentUser
    // fresh at call time (same pattern its own docstring above describes),
    // so a stale closure over it is harmless -- re-subscribing on every
    // render would tear down and recreate the channel for no benefit.
  }, []);

  function logout() {
    return signOut(auth);
  }

  async function refreshEmailVerified() {
    const current = auth.currentUser;
    if (!current) {
      setEmailVerified(false);
      return;
    }
    await current.reload();
    await current.getIdToken(true);
    setEmailVerified(current.emailVerified);
  }

  return (
    <AuthContext.Provider value={{ user, loading, logout, emailVerified, refreshEmailVerified }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
