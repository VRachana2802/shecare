// app/auth/error/page.tsx
"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

const ERROR_MESSAGES: Record<string, string> = {
  Configuration: "There is a problem with the server configuration.",
  AccessDenied: "You do not have permission to sign in.",
  Verification: "The sign-in link has expired or is invalid.",
  OAuthSignin: "An error occurred during social sign-in.",
  OAuthCallback: "An error occurred during OAuth callback.",
  OAuthCreateAccount: "Could not create your account.",
  EmailCreateAccount: "Could not create your account using this email.",
  Callback: "An error occurred during authentication.",
  OAuthAccountNotLinked: "This email is already associated with another account. Please sign in with the original method.",
  EmailSignin: "The email could not be sent.",
  CredentialsSignin: "Invalid email or password.",
  SessionRequired: "You must be signed in to access this page.",
  Default: "An unknown error occurred during authentication.",
};

function ErrorContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error") || "Default";
  const message = ERROR_MESSAGES[error] || ERROR_MESSAGES.Default;

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-6">
      <div className="w-full max-w-md glass-card p-8 text-center">
        <div className="text-5xl mb-4">⚠️</div>
        <h1 className="font-cormorant text-2xl font-light text-white mb-2">Authentication Error</h1>
        <p className="text-white/50 text-sm mb-6">{message}</p>
        <div className="flex flex-col gap-3">
          <Link href="/auth/login" className="gradient-btn py-3 rounded-xl font-semibold text-sm">Try Again →</Link>
          <Link href="/" className="py-3 rounded-xl glass-card text-sm text-white/60 hover:text-white transition-all">Go Home</Link>
        </div>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-navy flex items-center justify-center"><div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" /></div>}>
      <ErrorContent />
    </Suspense>
  );
}
