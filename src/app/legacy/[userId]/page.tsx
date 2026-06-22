import { prisma } from "../../../lib/prisma"; // Adjust path if needed
import { notFound } from "next/navigation";
import { decrypt } from "../../../lib/encryption"; // 🔴 1. DECRYPT FUNCTION IMPORT KIYA

// Notice the Type is now a Promise
export default async function LegacyVaultPage({ params }: { params: Promise<{ userId: string }> }) {
  
  // 1. We must 'await' the params first to get the ID from the URL
  const { userId } = await params;

  // 2. Fetch the user using the awaited ID
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { vaultItems: true },
  });

  if (!user) return notFound();

  // 3. THE SECURITY CHECK (Alive vs. Expired)
  if (!user.isExpired) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-red-900/50 p-8 rounded-xl max-w-md text-center shadow-2xl">
          <div className="text-6xl mb-6">🔒</div>
          <h1 className="text-2xl font-bold text-white mb-3">Vault Locked</h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            <span className="text-emerald-400 font-semibold">{user.name}</span> is currently active. 
            The Dead Man's Switch has not triggered, so this vault remains end-to-end encrypted and completely inaccessible.
          </p>
        </div>
      </div>
    );
  }

  // 4. THE REVEAL
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8">
      <div className="max-w-4xl mx-auto">
        
        <header className="mb-12 border-b border-slate-800 pb-8 text-center mt-10">
          <div className="text-6xl mb-6">🔓</div>
          <h1 className="text-4xl font-bold text-white mb-3">{user.name}'s Legacy Vault</h1>
          <p className="text-slate-400">
            The timer has expired. The contents of this vault have been safely decrypted for you.
          </p>
        </header>

        {user.vaultItems.length === 0 ? (
          <div className="text-center p-8 border border-dashed border-slate-800 rounded-xl bg-slate-900/50">
            <p className="text-slate-500">This vault is currently empty.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {user.vaultItems.map((item) => {
              
              // 🔴 2. YAHA DATA DECRYPT HO RAHA HAI TRUSTED CONTACT KE LIYE
              let decryptedText = "Error decrypting...";
              try {
                decryptedText = decrypt(item.encryptedData);
              } catch (e) {
                decryptedText = "Could not decrypt secret.";
              }

              return (
                <div key={item.id} className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg">
                  <h3 className="text-lg font-semibold text-white mb-4 border-b border-slate-800 pb-3">
                    Secret ({new Date(item.createdAt).toLocaleDateString()})
                  </h3>
                  
                  {/* 🔴 3. AB YAHA CLEAR PLAIN TEXT DIKHEGA */}
                  <p className="text-emerald-400 text-sm whitespace-pre-wrap font-mono break-all bg-black p-4 rounded bg-opacity-40">
                    {decryptedText}
                  </p>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}