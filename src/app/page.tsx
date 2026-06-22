import AuthForm from "../components/AuthForm"; // Use relative path to be safe!

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 flex flex-col justify-center items-center px-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">
          🔒 Legacy Vault
        </h1>
        <p className="text-slate-400 max-w-sm">
          A secure, time-locked digital estate for your critical information.
        </p>
      </div>
      <AuthForm />
    </main>
  );
}