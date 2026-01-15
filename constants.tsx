
import { RateItem } from './types';

export const MASTER_RATES: RateItem[] = [
  { category: "Furniture (General)", vatRate: 7.5, taxRate: 5 },
  { category: "Furniture (Factory)", vatRate: 15, taxRate: 5 },
  { category: "Furniture (Distributor)", vatRate: 7.5, taxRate: 5 },
  { category: "Transportation Org", vatRate: 10, taxRate: 5 },
  { category: "Printing/Press", vatRate: 15, taxRate: 5 },
  { category: "Stationery/Supplies", vatRate: 7.5, taxRate: 5 },
  { category: "AC Hotel", vatRate: 15, taxRate: 5 },
  { category: "Non-AC Hotel", vatRate: 10, taxRate: 5 },
  { category: "Restaurant (General)", vatRate: 5, taxRate: 5 },
  { category: "Restaurant & Caterer", vatRate: 10, taxRate: 5 },
  { category: "Hotel & Restaurant (Combined)", vatRate: 15, taxRate: 5 },
  { category: "Tailor", vatRate: 10, taxRate: 5 },
  { category: "Banner/Sign Board", vatRate: 15, taxRate: 5 },
  { category: "Photocopy/Stat", vatRate: 15, taxRate: 5 },
  { category: "Medicine Purchase", vatRate: 2.4, taxRate: 5 },
  { category: "Cleaning/Landscaping", vatRate: 15, taxRate: 15 },
  { category: "Security/Manpower/ICT Maint/Repair/Courier", vatRate: 15, taxRate: 0 },
  { category: "Internet/IT/Software", vatRate: 5, taxRate: 5 },
  { category: "Garage/Workshop", vatRate: 10, taxRate: 8 },
  { category: "Independent Person Service", vatRate: 15, taxRate: 15 },
  { category: "Professional Services (Other)", vatRate: 15, taxRate: 10 },
  { category: "Rent/Utilities/Insurance/Other", vatRate: 15, taxRate: 10 },
];

export const APP_NAME = "VAT & TAX Calculation by Ark";
