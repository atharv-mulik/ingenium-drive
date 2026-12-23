export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface UserSummary {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  companyName?: string;
  active: boolean;
  roles: string[];
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  user: UserSummary;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  displayOrder: number;
  filterAttributes?: string;
  active: boolean;
}

export interface ProductCard {
  id: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription?: string;
  basePrice: number;
  currency: string;
  series?: string;
  motorType?: string;
  voltageV?: string;
  torqueRating?: string;
  gearRatio?: string;
  primaryImageUrl?: string;
  availabilityStatus: string;
  stockAvailable: number;
  featured: boolean;
  published: boolean;
  demoData: boolean;
}

export interface ProductDetail extends ProductCard {
  description?: string;
  rpmRange?: string;
  powerRating?: string;
  shaftConfig?: string;
  datasheetUrl?: string;
  cadUrl?: string;
  seoTitle?: string;
  seoDescription?: string;
  leadTimeDays: number;
  images: { id: number; imageUrl: string; altText?: string; primary: boolean }[];
  variants: { id: number; variantName: string; sku: string; priceDelta: number; stockQuantity: number; attributeJson?: string }[];
  specifications: { id: number; specGroup: string; specKey: string; specValue: string; unit?: string; filterable: boolean }[];
  relatedProducts: ProductCard[];
}

export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  productSlug: string;
  sku: string;
  variantId?: number;
  variantName?: string;
  imageUrl?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CartResponse {
  items: CartItem[];
  subtotal: number;
  estimatedGst: number;
  estimatedTotal: number;
  itemCount: number;
}

export interface OrderDto {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName?: string;
  billingAddress: string;
  shippingAddress: string;
  subtotal: number;
  taxAmount: number;
  shippingAmount: number;
  totalAmount: number;
  currency: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  notes?: string;
  createdAt: string;
  items: { id: number; productName: string; sku: string; quantity: number; unitPrice: number; lineTotal: number }[];
}

export interface RfqDto {
  id: number;
  rfqNumber: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  companyName?: string;
  applicationSummary: string;
  technicalRequirements?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  status: string;
  internalNotes?: string;
  createdAt: string;
  items: { id: number; productName: string; sku?: string; quantity: number; targetSpecs?: string }[];
  history: { fromStatus?: string; toStatus: string; changedBy: string; comment?: string; createdAt: string }[];
}

export interface QuotationDto {
  id: number;
  quotationNumber: string;
  rfqId: number;
  rfqNumber: string;
  contactName: string;
  companyName?: string;
  subtotal: number;
  discountAmount: number;
  taxPercent: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  validUntil?: string;
  termsAndConditions?: string;
  notes?: string;
  status: string;
  createdAt: string;
  items: { id: number; description: string; sku?: string; quantity: number; unitPrice: number; lineTotal: number }[];
}

export interface Industry {
  id: number;
  name: string;
  slug: string;
  summary?: string;
  description?: string;
  applications?: string;
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  application: string;
  overview?: string;
  challenge?: string;
  solution?: string;
  specifications?: string;
  relatedProductSkus?: string;
  demoData: boolean;
}

export interface TechnicalResource {
  id: number;
  title: string;
  category: string;
  description?: string;
  fileUrl?: string;
  fileType?: string;
  fileSizeLabel?: string;
  relatedProductSku?: string;
  demoData: boolean;
}

export interface Faq {
  id: number;
  question: string;
  answer: string;
  category: string;
}
