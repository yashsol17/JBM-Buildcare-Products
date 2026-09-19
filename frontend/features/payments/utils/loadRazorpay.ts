export interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayDisplayBlock {
  name: string;
  instruments: { method: string; flows?: string[] }[];
}

interface RazorpayCheckoutConfig {
  display: {
    blocks: Record<string, RazorpayDisplayBlock>;
    sequence: string[];
    preferences?: { show_default_blocks?: boolean };
  };
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  config?: RazorpayCheckoutConfig;
  handler: (response: RazorpaySuccessResponse) => void;
  modal?: { ondismiss?: () => void };
}

// Puts UPI (QR-first, since most of this storefront's customers pay by
// scanning rather than typing a UPI ID or using cards) ahead of Razorpay's
// default payment-method ordering, while still showing every other enabled
// method below it.
export const UPI_QR_FIRST_CONFIG: RazorpayCheckoutConfig = {
  display: {
    blocks: {
      upi: {
        name: "Pay via UPI",
        instruments: [{ method: "upi", flows: ["qr", "intent", "collect"] }],
      },
    },
    sequence: ["block.upi", "block.other"],
    preferences: { show_default_blocks: true },
  },
};

export interface RazorpayFailureResponse {
  error?: { code?: string; description?: string; reason?: string };
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    callback: (response: RazorpayFailureResponse) => void
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

const RAZORPAY_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

let loadPromise: Promise<void> | null = null;

export const loadRazorpayScript = (): Promise<void> => {
  if (typeof window !== "undefined" && window.Razorpay) {
    return Promise.resolve();
  }

  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_URL;
    script.onload = () => resolve();
    script.onerror = () => {
      loadPromise = null;
      reject(new Error("Could not load Razorpay checkout"));
    };
    document.body.appendChild(script);
  });

  return loadPromise;
};

export const openRazorpayCheckout = (
  options: RazorpayOptions,
  onPaymentFailed?: (response: RazorpayFailureResponse) => void
): Promise<void> =>
  loadRazorpayScript().then(() => {
    if (!window.Razorpay) {
      throw new Error("Razorpay failed to load");
    }
    const checkout = new window.Razorpay(options);
    if (onPaymentFailed) checkout.on("payment.failed", onPaymentFailed);
    checkout.open();
  });
