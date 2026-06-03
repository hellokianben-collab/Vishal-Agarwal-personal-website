// Bkash Tokenized Checkout (PGW) helper.
// Only used when BKASH_* env vars are set (merchant account). Until then the
// site runs in manual TrxID-verification mode and these functions are unused.

const BASE = process.env.BKASH_BASE_URL || "";
const APP_KEY = process.env.BKASH_APP_KEY || "";
const APP_SECRET = process.env.BKASH_APP_SECRET || "";
const USERNAME = process.env.BKASH_USERNAME || "";
const PASSWORD = process.env.BKASH_PASSWORD || "";

export function isBkashPgwConfigured() {
  return Boolean(BASE && APP_KEY && APP_SECRET && USERNAME && PASSWORD);
}

let tokenCache: { token: string; expiresAt: number } | null = null;

async function grantToken(): Promise<string> {
  if (tokenCache && Date.now() < tokenCache.expiresAt) {
    return tokenCache.token;
  }
  const res = await fetch(`${BASE}/tokenized/checkout/token/grant`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      username: USERNAME,
      password: PASSWORD,
    },
    body: JSON.stringify({ app_key: APP_KEY, app_secret: APP_SECRET }),
    cache: "no-store",
  });
  const data = await res.json();
  if (!data.id_token) {
    throw new Error("Bkash token grant failed: " + JSON.stringify(data));
  }
  // tokens last ~3600s; refresh a little early
  tokenCache = {
    token: data.id_token,
    expiresAt: Date.now() + 50 * 60 * 1000,
  };
  return data.id_token;
}

export async function createBkashPayment(params: {
  amount: number;
  invoice: string;
  payerReference: string;
  callbackURL: string;
}) {
  const token = await grantToken();
  const res = await fetch(`${BASE}/tokenized/checkout/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: token,
      "X-APP-Key": APP_KEY,
    },
    body: JSON.stringify({
      mode: "0011",
      payerReference: params.payerReference,
      callbackURL: params.callbackURL,
      amount: String(params.amount),
      currency: "BDT",
      intent: "sale",
      merchantInvoiceNumber: params.invoice,
    }),
    cache: "no-store",
  });
  return res.json(); // { paymentID, bkashURL, ... }
}

export async function executeBkashPayment(paymentID: string) {
  const token = await grantToken();
  const res = await fetch(`${BASE}/tokenized/checkout/execute`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: token,
      "X-APP-Key": APP_KEY,
    },
    body: JSON.stringify({ paymentID }),
    cache: "no-store",
  });
  return res.json(); // { transactionStatus, trxID, amount, ... }
}
