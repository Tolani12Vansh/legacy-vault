import { redirect } from "next/navigation";
import { auth } from "../../auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  // If no active session, kick them back to the login page
  if (!session || !session.user) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <nav className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900">
        <h1 className="text-xl font-bold tracking-wider">🔒 Legacy Vault</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-400">
            Logged in as {session.user.email}
          </span>
          <form action="/api/auth/signout" method="POST">
            <button className="text-sm px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded transition">
              Sign Out
            </button>
          </form>
        </div>
      </nav>
      <main className="flex-1 p-8 max-w-5xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}