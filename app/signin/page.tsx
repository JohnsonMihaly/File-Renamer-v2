"use client";
import { signIn } from "next-auth/react";

export default function SignInPage() {
  const onClick = async () => {
    const email = prompt("Enter your email for a magic link:");
    if (!email) return;
    await signIn("email", { email, callbackUrl: "/" });
  };
  return (
    <main className="h-screen flex items-center justify-center">
      <div className="bg-white border rounded p-8 space-y-4 text-center">
        <h1 className="text-xl font-semibold">Sign in</h1>
        <p className="text-gray-600">Passwordless via email magic link.</p>
        <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={onClick}>Send Magic Link</button>
      </div>
    </main>
  );
}
