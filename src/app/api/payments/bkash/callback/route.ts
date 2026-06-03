import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { executeBkashPayment, isBkashPgwConfigured } from "@/lib/bkash";

export const runtime = "nodejs";

// Bkash redirects the customer back here after they approve/cancel.
export async function GET(req: Request) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  const url = new URL(req.url);
  const paymentID = url.searchParams.get("paymentID");
  const status = url.searchParams.get("status");

  const fail = (reason: string) =>
    NextResponse.redirect(`${site}/book?payment=failed&reason=${reason}`);

  if (!isBkashPgwConfigured() || !paymentID) return fail("config");

  const booking = await db.booking.findFirst({
    where: { bkashPaymentId: paymentID },
  });
  if (!booking) return fail("notfound");

  // Customer cancelled / failed on Bkash side → free the slot.
  if (status && status !== "success") {
    if (booking.slotId) {
      await db.availabilitySlot.update({
        where: { id: booking.slotId },
        data: { isBooked: false },
      });
    }
    await db.booking.update({
      where: { id: booking.id },
      data: { status: "rejected" },
    });
    return fail(status);
  }

  // Execute (capture) the payment.
  const result = await executeBkashPayment(paymentID);
  if (result.transactionStatus === "Completed" && result.trxID) {
    await db.booking.update({
      where: { id: booking.id },
      data: { status: "confirmed", trxId: result.trxID, paidAt: new Date() },
    });
    return NextResponse.redirect(`${site}/book?payment=success`);
  }

  // Execution failed → free slot.
  if (booking.slotId) {
    await db.availabilitySlot.update({
      where: { id: booking.slotId },
      data: { isBooked: false },
    });
  }
  await db.booking.update({
    where: { id: booking.id },
    data: { status: "rejected" },
  });
  return fail("execute");
}
