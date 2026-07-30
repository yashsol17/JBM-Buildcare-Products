import { Card } from "@/components/ui/card";
import LoginForm from "./LoginForm";

export default function LoginCard() {
  return (
    <Card className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
      <h1 className="text-5xl font-bold tracking-tight text-[#214B8F]">
             Welcome 
      </h1>

      <p className="mt-3 text-lg text-slate-500">
        Sign in to continue to your account.
      </p>

      <div className="mt-8">
        <LoginForm />
      </div>
    </Card>
  );
}