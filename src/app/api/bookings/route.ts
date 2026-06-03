import { z } from "zod";
import { db } from "@/lib/db";
import { json } from "@/lib/api";

export const runtime = "nodejs";

const schema = z.object({
  packageId: z.string().min(1),
  slotId: z.string().optional().nullable(),
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(5).max(30),
  message: z.string().max(2000).optional().nullable(),
  // manual bkash fields
  trxId: z.string().max(50).optional().nullable(),
  senderNumber: z.string().max(30).optional().nullable(),
});

// Public: create a manual-payment booking. Reserves the slot atomically.
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return json(
      { error: "Please fill all required fields correctly." },
      400,
    );
  }
  const b = parsed.data;

  const pkg = await db.package.findUnique({ where: { id: b.packageId } });
  if (!pkg || !pkg.visible) {
    return json({ error: "Selected package is unavailable." }, 400);
  }

  // Manual flow requires a TrxID so the admin can verify it.
  if (!b.trxId || b.trxId.trim().length < 4) {
    return json(
      { error: "Please enter the Bkash Transaction ID (TrxID)." },
      400,
    );
  }
  const trxId = b.trxId.trim();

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
          paymentMethod: "bkash_manual",
          trxId,
          senderNumber: b.senderNumber?.trim() || null,
          status: "pending",
        },
      });
    });
    return json({ ok: true, bookingId: booking.id });
  } catch (e) {
    if ((e as Error).message === "SLOT_TAKEN") {
      return json(
        { error: "That time slot was just taken. Please pick another." },
        409,
      );
    }
    return json({ error: "Could not create booking. Try again." }, 500);
  }
}
