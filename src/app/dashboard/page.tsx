import { auth } from "../../auth";
import { prisma } from "../../lib/prisma";
import AddContactForm from "../../components/AddContactForm";
import AddVaultItemForm from "../../components/AddVaultItemForm";

export default async function DashboardPage() {
  const session = await auth();

  const user = await prisma.user.update({
    where: { email: session?.user?.email as string },
    data: { lastActive: new Date() },
    include: {
      trustedContacts: true,
      vaultItems: true,
    },
  });

  if (!user) return <div>Error loading user data.</div>;

  return (
    <div className="space-y-8 max-w-5xl mx-auto p-8 text-slate-100">
      
      <div>
        <h2 className="text-3xl font-bold">Welcome back, {user.name}</h2>
        <p className="text-slate-400 mt-2">
          Your estate is secure. Manage your timer, contacts, and secrets below.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        
        {/* Dead Man's Timer Card */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-lg">
          <h3 className="text-xl font-semibold mb-2">⏱️ Dead Man's Timer</h3>
          <p className="text-sm text-slate-400 mb-4">
            If you do not log in for this amount of time, your vault unlocks.
          </p>
          <div className="flex items-center justify-between bg-slate-950 p-4 rounded-lg border border-slate-800">
            <span className="font-mono text-emerald-400 text-xl font-bold">
              {user.deadManTimerDays} Days
            </span>
          </div>
        </div>

        {/* Trusted Contacts Card */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-lg space-y-4">
          <h3 className="text-xl font-semibold">🤝 Trusted Contacts</h3>
          
          <AddContactForm />

          {user.trustedContacts.length === 0 ? (
            <div className="text-center p-4 border border-dashed border-slate-700 rounded-lg text-sm text-slate-500 mt-4">
              No contacts added yet.
            </div>
          ) : (
            <ul className="space-y-3 mt-4">
              {user.trustedContacts.map((contact) => (
                <li key={contact.id} className="flex flex-col bg-slate-950 p-3 rounded border border-slate-800">
                  <span className="font-medium text-emerald-400">{contact.name}</span>
                  <span className="text-slate-400 text-sm">{contact.email}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* 🔐 ENCRYPTED VAULT SECTION */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl mt-6 shadow-lg">
        <h3 className="text-xl font-semibold mb-2">🔐 Encrypted Vault Items</h3>
        <p className="text-sm text-slate-400 mb-6">
          Items below are stored using AES-256 encryption. Only you and your contacts (after the timer expires) can read them.
        </p>

        {user.vaultItems.length === 0 ? (
          <div className="text-center p-6 border border-dashed border-slate-700 rounded-lg mb-6">
            <p className="text-slate-500 text-sm">Your vault is currently empty.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            {user.vaultItems.map((item) => (
              <div key={item.id} className="bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col hover:border-emerald-500/50 transition-colors">
                <span className="font-semibold text-emerald-400 mb-3 border-b border-slate-800 pb-2">
                  Secret ({new Date(item.createdAt).toLocaleDateString()})
                </span>
                
                {/* THIS DIRECTLY SHOWS THE GIBBERISH FROM THE DATABASE */}
                <p className="text-emerald-500/80 text-sm whitespace-pre-wrap flex-1 font-mono break-all">
                  {item.encryptedData}
                </p>

              </div>
            ))}
          </div>
        )}

        {/* Add Secret Form */}
        <div className="pt-6 border-t border-slate-800">
          <AddVaultItemForm />
        </div>
      </div>
    </div>
  );
}