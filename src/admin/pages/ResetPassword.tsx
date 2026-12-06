import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@shared/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

type Status = "verifying" | "ready" | "invalid" | "done";

const MIN_LENGTH = 8;

/**
 * Landing page for the password-recovery email.
 *
 * Supports two link formats:
 *  - ?token_hash=…&type=recovery  (custom email template, verified here with verifyOtp)
 *  - #access_token=…&type=recovery (Supabase default link; the client parses the
 *    hash on load and fires PASSWORD_RECOVERY / creates the session itself)
 */
export default function ResetPassword() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status>("verifying");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // The token is single-use: guard against StrictMode running the effect twice.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const params = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const tokenHash = params.get("token_hash");

    // Supabase puts errors in the hash (e.g. expired or already-used link)
    if (hash.get("error") || params.get("error")) {
      setStatus("invalid");
      return;
    }

    const clearUrl = () => window.history.replaceState(null, "", window.location.pathname);

    if (tokenHash) {
      supabase.auth
        .verifyOtp({ token_hash: tokenHash, type: "recovery" })
        .then(({ error }) => {
          clearUrl();
          setStatus(error ? "invalid" : "ready");
        });
      return;
    }

    // Default Supabase link (hash) or arriving after the redirect from another page:
    // the client has already created (or is creating) the recovery session.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) {
        clearUrl();
        setStatus("ready");
      }
    });
    // getSession() waits for the client to finish parsing the URL hash.
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        clearUrl();
        setStatus("ready");
      } else {
        setStatus("invalid");
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < MIN_LENGTH) {
      setError(`La contraseña debe tener al menos ${MIN_LENGTH} caracteres.`);
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) {
      setError(
        error.message.toLowerCase().includes("different from the old")
          ? "La nueva contraseña debe ser distinta de la anterior."
          : "No se pudo guardar la contraseña. Inténtalo de nuevo.",
      );
      return;
    }
    setStatus("done");
    setTimeout(() => navigate("/admin/dashboard", { replace: true }), 1500);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-sm bg-card border-border">
        <CardHeader className="text-center pb-2">
          <div className="font-['Pirata_One'] text-3xl text-primary tracking-wider mb-1">
            LOWKEY
          </div>
          <p className="text-muted-foreground text-sm font-['IBM_Plex_Mono'] uppercase tracking-widest">
            Nueva contraseña
          </p>
        </CardHeader>
        <CardContent>
          {status === "verifying" && (
            <p className="text-muted-foreground text-sm font-['IBM_Plex_Mono'] text-center py-4">
              Verificando enlace...
            </p>
          )}

          {status === "invalid" && (
            <div className="space-y-4">
              <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2.5">
                <p className="text-destructive text-sm font-['IBM_Plex_Mono']">
                  El enlace no es válido o ha caducado. Solicita uno nuevo desde la pantalla de acceso.
                </p>
              </div>
              <Button asChild className="w-full cta-button">
                <Link to="/admin/login">Volver al acceso</Link>
              </Button>
            </div>
          )}

          {status === "done" && (
            <div className="rounded-md border border-primary/40 bg-primary/10 px-3 py-2.5">
              <p className="text-sm font-['IBM_Plex_Mono']">
                Contraseña actualizada. Entrando al panel...
              </p>
            </div>
          )}

          {status === "ready" && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="new-password" className="font-['IBM_Plex_Mono'] text-xs uppercase tracking-wider">
                  Nueva contraseña
                </Label>
                <Input
                  id="new-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={MIN_LENGTH}
                  autoComplete="new-password"
                  className="bg-background border-border"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirm-password" className="font-['IBM_Plex_Mono'] text-xs uppercase tracking-wider">
                  Repetir contraseña
                </Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  minLength={MIN_LENGTH}
                  autoComplete="new-password"
                  className="bg-background border-border"
                />
              </div>
              {error && (
                <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2.5">
                  <p className="text-destructive text-sm font-['IBM_Plex_Mono']">{error}</p>
                </div>
              )}
              <Button type="submit" className="w-full cta-button" disabled={saving}>
                {saving ? "Guardando..." : "Guardar contraseña"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
