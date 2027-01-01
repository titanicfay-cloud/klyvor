
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff, Loader2 } from "lucide-react";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4)"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.93c-.58 2.96-2.25 5.48-4.72 7.18l7.64 5.93c4.46-4.12 7.13-10.2 7.13-17.58Z"/>
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19Z" transform="translate(0 4)"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.94-2.13 15.92-5.87l-7.64-5.93c-2.12 1.42-4.84 2.3-8.28 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
    </svg>
  );
}

export default function SignupForm() {
  const router = useRouter();
  const supabase = createClient();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleGoogleSignup = async () => {
    setError(null);

    if (!termsAccepted) {
      setError("Please accept the Terms and Privacy Policy to continue.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/confirm?next=/dashboard`,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (error) {
        setError(error.message);
        setLoading(false);
      }
    } catch {
      setError("Google sign-in could not be started. Please try again.");
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) return setError("Please enter your full name.");
    if (!cleanEmail) return setError("Please enter your email address.");
    if (password !== confirmPassword) return setError("Passwords do not match.");
    if (!termsAccepted) return setError("You must accept the Terms and Privacy Policy.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");

    setLoading(true);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: cleanName },
          emailRedirectTo: `${window.location.origin}/auth/confirm?next=/dashboard`,
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session) {
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      setEmail(cleanEmail);
      setSuccess(true);
    } catch {
      setError("We couldn't complete your registration. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="animate-in fade-in space-y-5 text-center text-[#292622]">
        <h2 className="text-2xl font-bold">Check your inbox</h2>
        <p className="text-sm leading-relaxed text-[#78716C]">
          We've sent a confirmation link to{" "}
          <span className="font-medium text-[#292622]">{email}</span>.
          Open the email and follow the link to activate your KLYVOR account.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block text-sm font-semibold text-[#267653] hover:underline"
        >
          Return to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 text-[#292622]">
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold tracking-tight text-[#292622]">
          Create your KLYVOR account.
        </h1>
        <p className="text-sm leading-relaxed text-[#78716C]">
          Your workspace starts with a few simple details.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSignup} className="space-y-5">
        <div className="space-y-2">
          <Label className="text-sm font-medium text-[#292622]">
            Full name
          </Label>
          <Input
            type="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="h-12 border-[#E7E5E4] bg-white text-[#292622] focus-visible:ring-[#267653]"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-[#292622]">
            Email address
          </Label>
          <Input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-12 border-[#E7E5E4] bg-white text-[#292622] focus-visible:ring-[#267653]"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-[#292622]">
            Password
          </Label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 border-[#E7E5E4] bg-white pr-10 text-[#292622] focus-visible:ring-[#267653]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#292622]"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-[#292622]">
            Confirm password
          </Label>
          <Input
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="h-12 border-[#E7E5E4] bg-white text-[#292622] focus-visible:ring-[#267653]"
          />
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex items-start gap-3">
            <Checkbox
              checked={termsAccepted}
              onCheckedChange={(checked) => setTermsAccepted(checked === true)}
              className="mt-1 border-[#D6D3D1] data-[state=checked]:border-[#267653] data-[state=checked]:bg-[#267653]"
            />
            <label className="text-sm leading-relaxed text-[#57534E]">
              I agree to the{" "}
              <Link href="/terms" className="font-medium text-[#267653] hover:underline">
                Terms
              </Link>
              {" "}and{" "}
              <Link href="/privacy" className="font-medium text-[#267653] hover:underline">
                Privacy Policy
              </Link>.
            </label>
          </div>

          {!termsAccepted && (
            <p className="pl-7 text-xs leading-relaxed text-[#78716C]">
              Please check this box to enable account creation and Google sign-up.
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={loading || !termsAccepted}
          className="h-12 w-full bg-[#292622] text-base font-semibold text-white shadow-none transition-colors hover:bg-[#403B35] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-[#E7E5E4]" />
        <span className="text-xs font-medium tracking-wide text-[#A8A29E]">
          OR CONTINUE WITH
        </span>
        <div className="h-px flex-1 bg-[#E7E5E4]" />
      </div>

      <Button
        type="button"
        variant="outline"
        disabled={loading || !termsAccepted}
        onClick={handleGoogleSignup}
        className="h-12 w-full border-[#E7E5E4] bg-white font-semibold text-[#292622] shadow-none transition-colors hover:border-[#D6D3D1] hover:bg-[#F5F4F1] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {loading ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <GoogleIcon />
        )}
        Continue with Google
      </Button>

      <div className="mt-8 text-center text-sm text-[#78716C]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#292622] hover:text-[#267653]"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}
