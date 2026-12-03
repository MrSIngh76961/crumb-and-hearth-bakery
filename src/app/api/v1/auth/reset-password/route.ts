import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { hashPassword } from "@/server/auth/password";
import { ApiError, handleApiError, ok } from "@/server/http";

const schema = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(6).max(100),
});

export async function POST(req: NextRequest) {
  try {
    const { token, newPassword } = schema.parse(await req.json());
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const resetRow = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (
      !resetRow ||
      resetRow.usedAt !== null ||
      resetRow.expiresAt <= new Date()
    ) {
      throw new ApiError(
        400,
        "INVALID_RESET_TOKEN",
        "This password reset token is invalid or has expired."
      );
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRow.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetRow.id },
        data: { usedAt: new Date() },
      }),
      prisma.session.deleteMany({
        where: { userId: resetRow.userId },
      }),
    ]);

    return ok({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
