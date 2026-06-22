import { NextResponse } from "next/server";
import { auth } from "../../../auth";
import { prisma } from "../../../lib/prisma";
import { encrypt } from "../../../lib/encryption";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, content } = await request.json();

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) throw new Error("User not found");

    // ENCRYPT THE CONTENT BEFORE SAVING!
    const encryptedContent = encrypt(content);

    await prisma.vaultItem.create({
      data: {
        encryptedData: encryptedContent,
        encryptedSymmetricKey: "server-side-aes",
        userId: user.id,
      },
    });

    return NextResponse.json({ message: "Secret encrypted and saved!" }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to secure item" }, { status: 500 });
  }
}