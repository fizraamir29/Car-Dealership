"use client";
import { useActionState } from "react";
import { login } from "./actions";
export function Login() {
  const [err, run, busy] = useActionState(login, "");
  return <form className="admin-login" action={run}><h1>Ember Row desk</h1><div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div><p className="ask" role="alert">{err}</p><button className="btn" disabled={busy}>Sign in</button></form>;
}
