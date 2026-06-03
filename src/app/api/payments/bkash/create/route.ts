import { z } from "zod";
import { db } from "@/lib/db";
import { json } from "@/lib/api";
import { createBkashPayment, isBkashPgwConfigured } from "@/lib/bkash";

export const runtime = "nodejs";

const schema = z.object({
  packageId: z.string().min(1),
  slotId: z.string().optional().nullable(),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(5),
  message: z.string().optional().nullable(),
});

// Creates a pending booking + a Bkash PGW payment, returns the bkashURL to redirect to.
export async function POST(req: Request) {
  if (!isBkashPgwConfigured()) {
    return json({ error: "Bkash auto-checkout is not enabled." }, 400);
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid input" }, 400);
  const b = parsed.data;

  const pkg = await db.package.findUnique({ where: { id: b.packageId } });
  if (!pkg || !pkg.visible) return json({ error: "Package unavailable" }, 400);

  // Reserve slot + create pending booking.
  let bookingId: string;
  try {
    const booking = await db.$transaction(async (tx) => {
      if (b.slotId) {
        const slot = await tx.availabilitySlot.findUnique({
          where: { id: b.slotId },
        });
        if (!slot || slot.isBooked || slot.startsAt < new Date()) {
          throw new Error("SLOT_TAKEN");
        }
        await tx.availabilitySlot.update({
          where: { id: b.slotId },
          data: { isBooked: true },
        });
      }
      return tx.booking.create({
        data: {
          packageId: pkg.id,
          slotId: b.slotId || null,
          name: b.name.trim(),
          email: b.email.trim(),
          phone: b.phone.trim(),
          message: b.message?.trim() || null,
          amount: pkg.price,
          currency: pkg.currency,
          paymentMethod: "bkash_pgw",
          status: "pending",
        },
      });
    });
    bookingId = booking.id;
  } catch (e) {
    if ((e as Error).message === "SLOT_TAKEN") {
      return json({ error: "That slot was just taken." }, 409);
    }
    return json({ error: "Could not start payment." }, 500);
  }

  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  const created = await createBkashPayment({
    amount: pkg.price,
    invoice: bookingId,
    payerReference: b.phone,
    callbackURL: `${site}/api/payments/bkash/callback`,
  });

  if (!created.paymentID || !created.bkashURL) {
    return json({ error: "Bkash did not return a payment URL." }, 502);
  }

  await db.booking.update({
    where: { id: bookingId },
    data: { bkashPaymentId: created.paymentID },
  });

  return json({ bkashURL: created.bkashURL });
}
