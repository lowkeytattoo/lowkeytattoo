import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@shared/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [resetSent, setResetSent] = useState(false);

  const switchMode = (next: "login" | "forgot") => {
    setMode(next);
    setError(null);
    setResetSent(false);
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });
    setLoading(false);
    // Don't reveal whether the email exists; only surface rate-limit errors.
    if (error && error.status === 429) {
      setError("Demasiadas solicitudes. Espera unos minutos e inténtalo de nuevo.");
      return;
    }
    setResetSent(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      const msg =
        error.message === "Invalid login credentials"
          ? "Email o contraseña incorrectos."
          : error.message === "Email not confirmed"
          ? "Confirma tu email antes de acceder."
          : "Error al iniciar sesión. Inténtalo de nuevo.";
      setError(msg);
      setLoading(false);
    } else {
      navigate("/admin/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-sm bg-card border-border">
        <CardHeader className="text-center pb-2">
          <div className="font-['Pirata_One'] text-3xl text-primary tracking-wider mb-1">
            LOWKEY
          </div>
          <p className="text-muted-foreground text-sm font-['IBM_Plex_Mono'] uppercase tracking-widest">
            Admin
          </p>
        </CardHeader>
        <CardContent>
          {mode === "forgot" ? (
            <form onSubmit={handleForgot} className="space-y-4">
              {resetSent ? (
                <div className="rounded-md border border-primary/40 bg-primary/10 px-3 py-2.5">
                  <p className="text-sm font-['IBM_Plex_Mono']">
                    Si el email está registrado, recibirás un enlace para crear una nueva contraseña.
                    Revisa también la carpeta de spam.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-muted-foreground text-sm">
                    Introduce tu email y te enviaremos un enlace para crear una nueva contraseña.
                  </p>
                  <div className="space-y-1.5">
                    <Label htmlFor="forgot-email" className="font-['IBM_Plex_Mono'] text-xs uppercase tracking-wider">
                      Email
                    </Label>
                    <Input
                      id="forgot-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                      className="bg-background border-border"
                    />
                  </div>
                  {error && (
                    <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2.5">
                      <p className="text-destructive text-sm font-['IBM_Plex_Mono']">{error}</p>
                    </div>
                  )}
                  <Button type="submit" className="w-full cta-button" disabled={loading}>
                    {loading ? "Enviando..." : "Enviar enlace"}
                  </Button>
                </>
              )}
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="w-full text-center text-xs text-muted-foreground hover:text-foreground font-['IBM_Plex_Mono'] underline-offset-4 hover:underline"
              >
                Volver al acceso
              </button>
            </form>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="font-['IBM_Plex_Mono'] text-xs uppercase tracking-wider">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="bg-background border-border"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="font-['IBM_Plex_Mono'] text-xs uppercase tracking-wider">
                Contraseña
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="bg-background border-border"
              />
            </div>
            {error && (
              <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2.5">
                <p className="text-destructive text-sm font-['IBM_Plex_Mono']">{error}</p>
              </div>
            )}
            <Button type="submit" className="w-full cta-button" disabled={loading}>
              {loading ? "Accediendo..." : "Acceder"}
            </Button>
            <button
              type="button"
              onClick={() => switchMode("forgot")}
              className="w-full text-center text-xs text-muted-foreground hover:text-foreground font-['IBM_Plex_Mono'] underline-offset-4 hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
