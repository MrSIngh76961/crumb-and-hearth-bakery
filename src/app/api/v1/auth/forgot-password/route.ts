import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

const schema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export async function POST(req: NextRequest) {
  try {
    const { email } = schema.parse(await req.json());
    const user = await prisma.user.findUnique({ where: { email } });

    if (user && user.isActive) {
      const rawToken = crypto.randomBytes(24).toString("hex");
      const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
        },
      });

      if (process.env.NODE_ENV !== "production") {
        console.info(
          `[DEV PASSWORD RESET] Email: ${email} | Token: ${rawToken}`
        );
      }
    }

    // Always return 200 to avoid email enumeration
    return ok({
      message:
        "If an account exists for that email, a password reset link has been sent.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
