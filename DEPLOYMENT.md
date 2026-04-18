/**
 * ExcedeRestAdapter
 * Wraps the Excede DMS REST API behind a normalised internal interface.
 * All external Excede response shapes are mapped here — callers never
 * see Excede-specific field names.
 */

export interface ExcedeCustomer {
  id: string;
  name: string;
  pricingTier: string;
  creditLimit: number;
}

export interface IExcedeAdapter {
  getCustomer(customerId: string): Promise<ExcedeCustomer | null>;
  getCustomerPricing(customerId: string, partNumbers: string[]): Promise<Record<string, number>>;
  getInventory(partNumbers: string[]): Promise<Record<string, number>>;
  createOrder(payload: CreateOrderPayload): Promise<string>;
  syncParts(since?: Date): Promise<PartRecord[]>;
}

export interface CreateOrderPayload {
  excedeCustomerId: string;
  orderNumber: string;
  fulfillmentType: "pickup" | "delivery";
  items: Array<{ partNumber: string; quantity: number; unitPrice: number }>;
}

export interface PartRecord {
  partNumber: string;
  manufacturer: string;
  description: string;
  listPrice: number;
  unitOfMeasure: string;
  excedePartId: string;
}

export class ExcedeRestAdapter implements IExcedeAdapter {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor() {
    this.baseUrl = process.env.EXCEDE_API_URL!;
    this.apiKey = process.env.EXCEDE_API_KEY!;
  }

  private async fetch<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "Authorization": `ApiKey ${this.apiKey}`,
        ...options.headers,
      },
    });
    if (!res.ok) {
      throw new Error(`Excede API error ${res.status} on ${path}: ${await res.text()}`);
    }
    return res.json() as Promise<T>;
  }

  async getCustomer(customerId: string): Promise<ExcedeCustomer | null> {
    try {
      // Example Excede response: { CustId, CustName, PricingCode, CreditLimitAmt }
      const raw = await this.fetch<any>(`/api/v1/customers/${customerId}`);
      return {
        id:           raw.CustId,
        name:         raw.CustName,
        pricingTier:  raw.PricingCode ?? "STANDARD",
        creditLimit:  parseFloat(raw.CreditLimitAmt ?? 0),
      };
    } catch {
      return null;
    }
  }

  async getCustomerPricing(
    customerId: string,
    partNumbers: string[]
  ): Promise<Record<string, number>> {
    // POST because the part list can be large
    const raw = await this.fetch<any[]>("/api/v1/pricing/customer", {
      method: "POST",
      body: JSON.stringify({ CustId: customerId, PartNumbers: partNumbers }),
    });
    // Normalise: [{ PartNum, CustPrice }] → { "PARTNUM": 51.20 }
    return Object.fromEntries(
      raw.map((r) => [r.PartNum, parseFloat(r.CustPrice)])
    );
  }

  async getInventory(partNumbers: string[]): Promise<Record<string, number>> {
    const raw = await this.fetch<any[]>("/api/v1/inventory/query", {
      method: "POST",
      body: JSON.stringify({ PartNumbers: partNumbers }),
    });
    // Normalise: [{ PartNum, QtyOnHand }] → { "PARTNUM": 12 }
    return Object.fromEntries(
      raw.map((r) => [r.PartNum, parseInt(r.QtyOnHand ?? 0)])
    );
  }

  async createOrder(payload: CreateOrderPayload): Promise<string> {
    const raw = await this.fetch<any>("/api/v1/orders", {
      method: "POST",
      body: JSON.stringify({
        CustId:      payload.excedeCustomerId,
        RefNum:      payload.orderNumber,
        FulfillType: payload.fulfillmentType === "pickup" ? "P" : "D",
        Lines: payload.items.map((i, idx) => ({
          LineNum:   idx + 1,
          PartNum:   i.partNumber,
          Qty:       i.quantity,
          UnitPrice: i.unitPrice,
        })),
      }),
    });
    return raw.OrderId ?? raw.WrkOrdNum;
  }

  async syncParts(since?: Date): Promise<PartRecord[]> {
    const params = since ? `?modifiedSince=${since.toISOString()}` : "";
    const raw = await this.fetch<any[]>(`/api/v1/parts/catalog${params}`);
    return raw.map((r) => ({
      partNumber:    r.PartNum,
      manufacturer:  r.MfgName ?? "",
      description:   r.Description,
      listPrice:     parseFloat(r.ListPrice ?? 0),
      unitOfMeasure: r.UOM ?? "EA",
      excedePartId:  r.InternalPartId,
    }));
  }
}
