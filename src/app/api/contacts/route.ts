import { NextResponse } from "next/server";
import { auth } from "../../../auth";
import { prisma } from "../../../lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, email } = await request.json();

    // Find the user ID based on their session email
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) throw new Error("User not found");

    // Save the new contact to MongoDB
    await prisma.trustedContact.create({
      data: {
        name,
        email,
        userId: user.id,
      },
    });

    return NextResponse.json({ message: "Contact added!" }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to add contact" }, { status: 500 });
  }
}