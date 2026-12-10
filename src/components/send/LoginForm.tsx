"use client";

import { useActionState } from "react";

import { login, type LoginState } from "@/app/send/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <main className="send send--login">
      <h1 className="display send__title">Send invites</h1>
      <p className="send__note">For family members sending invitations. Please enter the shared password.</p>
      <form action={action} className="send__form">
        <label className="send__label" htmlFor="pw">
          Password
        </label>
        <input
          id="pw"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="send__input"
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "pw-error" : undefined}
        />
        {state.error && (
          <p id="pw-error" className="send__error" role="alert">
            {state.error}
          </p>
        )}
        <button type="submit" className="btn btn--solid" disabled={pending}>
          {pending ? "Checking…" : "Unlock"}
        </button>
      </form>
    </main>
  );
}
