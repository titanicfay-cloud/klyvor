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
      <div className="text-center space-y-5 animate-in fade-in">
        <h2 className="text-2xl font-bold text-white">Check your inbox</h2>
        <p className="text-[#C7D0E0] text-sm">
          We've sent a confirmation link to{" "}
          <span className="text-white font-medium">{email}</span>.
          Open the email and follow the link to activate your KLYVOR account.
        </p>
        <Link href="/login" className="inline-block mt-6 text-primary hover:text-white text-sm font-semibold">
          Return to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
          Create your KLYVOR account.
        </h1>
        <p className="text-[#C7D0E0] text-sm">
          Your workspace starts with a few simple details.
        </p>
      </div>

      {error && (
        <div role="alert" className="bg-destructive/10 border border-destructive/20 text-destructive text-sm p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        disabled={loading || !termsAccepted}
        onClick={handleGoogleSignup}
        className="w-full h-12 bg-white hover:bg-gray-100 text-gray-900 border-gray-300 font-semibold"
      >
        {loading ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <GoogleIcon />
        )}
        Continue with Google
      </Button>

      <div className="flex items-center gap-4 my-6">
        <div className="h-px flex-1 bg-[#27344B]" />
        <span className="text-xs text-[#94A3B8]">OR CONTINUE WITH EMAIL</span>
        <div className="h-px flex-1 bg-[#27344B]" />
      </div>

      <form onSubmit={handleSignup} className="space-y-5">
        <div className="space-y-2">
          <Label className="text-white text-sm">Full name</Label>
          <Input
            type="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="bg-[#0B1020] border-[#27344B] text-white h-11"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-white text-sm">Email address</Label>
          <Input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-[#0B1020] border-[#27344B] text-white h-11"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-white text-sm">Password</Label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-[#0B1020] border-[#27344B] text-white h-11 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-white text-sm">Confirm password</Label>
          <Input
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="bg-[#0B1020] border-[#27344B] text-white h-11"
          />
        </div>

        <div className="flex items-start space-x-3 pt-2">
          <Checkbox
            checked={termsAccepted}
            onCheckedChange={(checked) => setTermsAccepted(checked === true)}
            className="mt-1"
          />
          <label className="text-sm text-[#C7D0E0] leading-relaxed">
            I agree to the{" "}
            <Link href="/terms" className="text-primary hover:underline">Terms</Link>
            {" "}and{" "}
            <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
          </label>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-klyvor-gradient text-white h-11 text-base font-semibold"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Creating account...
            </>
          ) : "Create account"}
        </Button>
      </form>

      <div className="mt-8 text-center text-sm text-[#C7D0E0]">
        Already have an account?{" "}
        <Link href="/login" className="text-white hover:text-primary font-semibold">
          Sign in
        </Link>
      </div>
    </div>
  );
}
