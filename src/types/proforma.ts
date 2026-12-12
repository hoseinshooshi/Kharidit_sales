export type CustomerType = 'b2b' | 'b2p';

export interface ProductItem {
  id: number;
  name: string;
  sku: string;
  image: string;
  categories: string[];
  inStock: boolean;
  shortDescription: string;
  variationId?: number;
  variationLabel?: string;
}

export interface ProductCategory {
  id: number;
  name: string;
  count: number;
  parent: number;
}

export interface SelectedProduct {
  id: number;
  name: string;
  sku: string;
  image: string;
  categoryLabel: string;
  quantity: number;
  variationId?: number;
  variationLabel?: string;
}

export interface UrlImportItem {
  productId: number;
  quantity: number;
  variationId?: number;
  variationAttributes?: Record<string, string>;
}

export interface UrlImportParseResult {
  hasImportParams: boolean;
  items: UrlImportItem[];
  invalidReason: string | null;
}

export interface ProjectInfo {
  projectTitle: string;
  projectType: string;
  city: string;
  requiredTimeframe: string;
  notes: string;
}

export interface B2BCustomerInfo {
  companyName: string;
  nationalId: string;
  contactName: string;
  mobile: string;
  city: string;
  activityType: string;
  economicCode: string;
  contactRole: string;
  department: string;
  email: string;
  website: string;
}

export interface B2PCustomerInfo {
  fullName: string;
  mobile: string;
  city: string;
  email: string;
  deliveryAddress: string;
  notes: string;
}

export interface RequestPayload {
  requestNumber: string;
  shamsiDate: string;
  customerType: CustomerType;
  selectedProducts: SelectedProduct[];
  projectInfo: ProjectInfo;
  b2bInfo: B2BCustomerInfo;
  b2pInfo: B2PCustomerInfo;
}

export interface ProformaDraftState {
  currentStep: number;
  customerType: CustomerType | null;
  selectedProducts: SelectedProduct[];
  projectInfo: ProjectInfo;
  b2bInfo: B2BCustomerInfo;
  b2pInfo: B2PCustomerInfo;
  requestNumber: string;
  createdAtIso: string;
}
