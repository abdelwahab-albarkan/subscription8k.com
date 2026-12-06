export const WHATSAPP_DESTINATION_PHONE = "212625218443";

export type OrderRequestType = "FREE_TEST" | "SUBSCRIPTION";

export interface DerivedPackageSpecs {
  durationLabel: string | null;
  connections: number | null;
  connectionsDisplay: string | null;
  priceAmount: number | null;
  currency: string;
  priceDisplay: string | null;
}

export function isFreeTestSupported(productSlug: string, availabilityStatus: string): boolean {
  return availabilityStatus === "ACTIVE" && (
    productSlug === "client-iptv-subscription" || productSlug === "european-reseller-panel"
  );
}

export function formatOrderPrice(priceAmount: number | null, currency: string): string | null {
  if (priceAmount === null || Number.isNaN(priceAmount)) return null;
  if (currency.toUpperCase() === "USD") {
    return `$${priceAmount.toFixed(2)}`;
  }
  return `${currency.toUpperCase()} ${priceAmount.toFixed(2)}`;
}

export function extractPackageSpecs(
  productSlug: string,
  packageName: string,
  credits: number | null,
  priceAmount: number | null,
  currency: string
): DerivedPackageSpecs {
  const priceDisplay = formatOrderPrice(priceAmount, currency);

  if (productSlug === "client-iptv-subscription") {
    const durationMatch = packageName.match(/^(\d+\s+Months)/i);
    const durationLabel = durationMatch ? durationMatch[1] : null;
    const connections = credits;
    const connectionsDisplay =
      connections !== null
        ? `${connections} ${connections === 1 ? "Account" : "Accounts"}`
        : null;
    return {
      durationLabel,
      connections,
      connectionsDisplay,
      priceAmount,
      currency,
      priceDisplay,
    };
  }

  // Reseller Server Panels: extract panel duration and credits
  const parenMatch = packageName.match(/\(([^)]+)\)/);
  const durationLabel =
    parenMatch?.[1] ??
    (productSlug === "european-reseller-panel" && credits === 10
      ? "120 Months (10 Years)"
      : null);
  const connections = credits;
  const connectionsDisplay =
    credits !== null ? `${credits} ${credits === 1 ? "Credit" : "Credits"}` : null;

  return {
    durationLabel,
    connections,
    connectionsDisplay,
    priceAmount,
    currency,
    priceDisplay,
  };
}

export function buildWhatsAppOrderMessage(params: {
  customerName: string;
  customerEmail: string;
  whatsapp: string;
  productName: string;
  productSlug: string;
  requestType: OrderRequestType;
  durationLabel?: string | null;
  connectionsDisplay?: string | null;
  priceDisplay?: string | null;
  orderNumber: string;
}): string {
  const lines: string[] = [
    "NEW EUROSTREAM ORDER",
    "",
    `Name: ${params.customerName.trim()}`,
    `Email: ${params.customerEmail.trim()}`,
    `WhatsApp: ${params.whatsapp.trim()}`,
    `Product: ${params.productName.trim()}`,
    `Request Type: ${params.requestType === "FREE_TEST" ? "Free Test" : "Subscription"}`,
  ];

  if (params.requestType === "SUBSCRIPTION") {
    if (params.durationLabel) {
      lines.push(`Duration: ${params.durationLabel}`);
    }
    if (params.connectionsDisplay) {
      const label = params.productSlug === "client-iptv-subscription" ? "Connections" : "Package / Credits";
      lines.push(`${label}: ${params.connectionsDisplay}`);
    }
    if (params.priceDisplay) {
      lines.push(`Price: ${params.priceDisplay}`);
    }
  }

  lines.push(`Order Reference: ${params.orderNumber}`);
  lines.push("");
  lines.push("Please contact me to complete this request.");

  return lines.join("\n");
}

export function buildWhatsAppOrderUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_DESTINATION_PHONE}?text=${encodeURIComponent(message)}`;
}
