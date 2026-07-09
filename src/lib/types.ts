export type Status = "Dispatched" | "In Transit" | "Delivered" | "Payment Pending" | "Completed";

export interface Dispatch {
  id: string;
  receiptNumber: string; // Dispatch Memo Number, e.g. DM-0001
  date: string;
  from: string;
  to: string;
  gcNumber: string; // legacy — no longer shown in UI
  article: string; // Material / Goods Description
  truckNumber: string;
  driverName: string;
  lorryOwnerName: string;
  consignor: string;
  consignee: string;
  description: string;
  weight: number;
  ratePerTon: number;
  netFreight: number; // Total (Weight * Rate)
  advance: number;
  balance: number;
  paidAt: string;
  commission: number;
  loadingCharges: number;
  tds: number;
  localDriverGuide: number;
  officeMamuli: number;
  totalExpenses: number;
  remarks: string;
  status: Status;
  deliveryDate?: string; // set when status becomes Delivered/Completed
  locked?: boolean;
  createdAt: string;
}

export interface Truck {
  id: string;
  truckNumber: string;
  ownerName: string;
  driver: string;
  status: "Available" | "On Trip" | "Maintenance";
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  licenseNumber: string;
  assignedTruck: string;
  status: "Active" | "Inactive";
}

export interface Party {
  id: string;
  companyName: string;
  phone: string;
  gst: string;
  address: string;
}
