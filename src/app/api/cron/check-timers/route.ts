import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { Resend } from "resend";

// Initialize the email client
const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 🔴 UPGRADE: We added `include: { trustedContacts: true }` so we know who to email!
    const activeUsers = await prisma.user.findMany({
      where: { isExpired: false },
      include: { trustedContacts: true },
    });

    let expiredCount = 0;

    for (const user of activeUsers) {
      const now = new Date();
      const lastActive = new Date(user.lastActive);
      const diffTime = Math.abs(now.getTime() - lastActive.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays >= user.deadManTimerDays) {
        
        // 1. Unlock the vault
        await prisma.user.update({
          where: { id: user.id },
          data: { isExpired: true },
        });

        // 2. 🔴 UPGRADE: Send the automated emails
        for (const contact of user.trustedContacts) {
          await resend.emails.send({
            from: "Legacy Vault <onboarding@resend.dev>", // Resend's default testing address
            to: contact.email, 
            subject: `🚨 Urgent: ${user.name}'s Legacy Vault has been unlocked`,
            html: `
              <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; padding: 20px; border: 1px solid #333; border-radius: 10px; background-color: #0f172a; color: #f1f5f9;">
                <h2 style="color: #ef4444;">Vault Unlocked</h2>
                <p>Hello ${contact.name},</p>
                <p><strong>${user.name}</strong>'s inactivity timer has officially expired.</p>
                <p>You were designated as a Trusted Contact for their estate. You can now access their end-to-end encrypted Legacy Vault using the secure link below:</p>
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/legacy/${user.id}" style="display: inline-block; background-color: #10b981; color: #000; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 20px;">Access Legacy Vault</a>
              </div>
            `,
          });
        }
        
        expiredCount++;
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: `Successfully checked timers. Unlocked ${expiredCount} vaults and sent emails.` 
    });

  } catch (error) {
    console.error("Cron Job Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}