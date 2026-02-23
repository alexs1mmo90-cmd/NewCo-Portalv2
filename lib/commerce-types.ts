// SAP Commerce Cloud Types for B2B Portal

// =============================================================================
// User & Authentication Types
// =============================================================================

export interface CommerceUser {
  uid: string
  name: string
  firstName?: string
  lastName?: string
  displayUid?: string
  defaultAddress?: Address
  defaultB2BUnit?: B2BUnit
  orgUnit?: B2BUnit
  roles?: string[]
  active?: boolean
  customerId?: string
  titleCode?: string
  currency?: Currency
  language?: Language
}

export interface B2BUnit {
  uid: string
  name: string
  active?: boolean
  parentOrgUnit?: B2BUnit
  addresses?: Address[]
  approvers?: CommerceUser[]
  administrators?: CommerceUser[]
  customers?: CommerceUser[]
  managers?: CommerceUser[]
}

export interface Address {
  id?: string
  firstName?: string
  lastName?: string
  companyName?: string
  line1?: string
  line2?: string
  town?: string
  postalCode?: string
  region?: Region
  country?: Country
  phone?: string
  email?: string
  defaultAddress?: boolean
  shippingAddress?: boolean
  billingAddress?: boolean
}

export interface Region {
  isocode: string
  name?: string
}

export interface Country {
  isocode: string
  name?: string
}

export interface Currency {
  isocode: string
  name?: string
  symbol?: string
}

export interface Language {
  isocode: string
  name?: string
  nativeName?: string
}

// =============================================================================
// Product Types
// =============================================================================

export interface Product {
  code: string
  name: string
  description?: string
  summary?: string
  price?: Price
  images?: Image[]
  stock?: Stock
  categories?: Category[]
  manufacturer?: string
  averageRating?: number
  numberOfReviews?: number
  purchasable?: boolean
  url?: string
  multidimensional?: boolean
  variantOptions?: VariantOption[]
  baseOptions?: BaseOption[]
  volumePrices?: Price[]
  productReferences?: ProductReference[]
}

export interface Price {
  currencyIso?: string
  value?: number
  formattedValue?: string
  priceType?: "BUY" | "FROM"
  minQuantity?: number
  maxQuantity?: number
}

export interface Image {
  imageType?: "PRIMARY" | "GALLERY"
  format?: string
  url?: string
  altText?: string
}

export interface Stock {
  stockLevelStatus?: "inStock" | "lowStock" | "outOfStock"
  stockLevel?: number
}

export interface Category {
  code: string
  name?: string
  url?: string
  image?: Image
}

export interface VariantOption {
  code: string
  stock?: Stock
  priceData?: Price
  variantOptionQualifiers?: VariantOptionQualifier[]
}

export interface VariantOptionQualifier {
  qualifier?: string
  name?: string
  value?: string
  image?: Image
}

export interface BaseOption {
  variantType?: string
  options?: VariantOption[]
  selected?: VariantOption
}

export interface ProductReference {
  referenceType?: string
  target?: Product
  quantity?: number
  preselected?: boolean
}

// =============================================================================
// Search & Pagination Types
// =============================================================================

export interface SearchResult<T> {
  type?: string
  freeTextSearch?: string
  categoryCode?: string
  results: T[]
  pagination: Pagination
  sorts?: Sort[]
  currentQuery?: SearchQuery
  facets?: Facet[]
  breadcrumbs?: Breadcrumb[]
}

export interface Pagination {
  currentPage: number
  pageSize: number
  totalPages: number
  totalResults: number
}

export interface Sort {
  code: string
  name?: string
  selected?: boolean
}

export interface SearchQuery {
  value?: string
  url?: string
}

export interface Facet {
  category?: boolean
  multiSelect?: boolean
  name?: string
  priority?: number
  topValues?: FacetValue[]
  values?: FacetValue[]
  visible?: boolean
}

export interface FacetValue {
  count?: number
  name?: string
  query?: SearchQuery
  selected?: boolean
}

export interface Breadcrumb {
  facetCode?: string
  facetName?: string
  facetValueCode?: string
  facetValueName?: string
  removeQuery?: SearchQuery
  truncateQuery?: SearchQuery
}

// =============================================================================
// Cart Types
// =============================================================================

export interface Cart {
  code: string
  guid?: string
  entries?: CartEntry[]
  deliveryAddress?: Address
  deliveryMode?: DeliveryMode
  paymentInfo?: PaymentInfo
  totalItems?: number
  totalUnitCount?: number
  subTotal?: Price
  totalPrice?: Price
  totalPriceWithTax?: Price
  totalDiscounts?: Price
  totalTax?: Price
  deliveryCost?: Price
  net?: boolean
  calculated?: boolean
  potentialOrderPromotions?: Promotion[]
  potentialProductPromotions?: Promotion[]
  appliedOrderPromotions?: Promotion[]
  appliedProductPromotions?: Promotion[]
  appliedVouchers?: Voucher[]
  user?: CommerceUser
  costCenter?: CostCenter
  purchaseOrderNumber?: string
  paymentType?: PaymentType
  quoteData?: QuoteData
}

export interface CartEntry {
  entryNumber?: number
  product?: Product
  quantity?: number
  basePrice?: Price
  totalPrice?: Price
  updateable?: boolean
  deliveryMode?: DeliveryMode
  deliveryPointOfService?: PointOfService
}

export interface DeliveryMode {
  code: string
  name?: string
  description?: string
  deliveryCost?: Price
}

export interface PaymentInfo {
  id?: string
  accountHolderName?: string
  cardNumber?: string
  cardType?: CardType
  expiryMonth?: string
  expiryYear?: string
  billingAddress?: Address
  defaultPayment?: boolean
  saved?: boolean
}

export interface CardType {
  code: string
  name?: string
}

export interface Promotion {
  code?: string
  title?: string
  description?: string
  promotionType?: string
  firedMessages?: string[]
  enabled?: boolean
  priority?: number
  promotionGroup?: string
}

export interface Voucher {
  code: string
  voucherCode?: string
  name?: string
  description?: string
  value?: number
  valueFormatted?: string
  valueString?: string
  freeShipping?: boolean
  currency?: Currency
  appliedValue?: Price
}

export interface CostCenter {
  code: string
  name?: string
  active?: boolean
  unit?: B2BUnit
  currency?: Currency
  originalCode?: string
}

export interface PaymentType {
  code: string
  displayName?: string
}

export interface QuoteData {
  code?: string
  name?: string
  state?: string
  previousEstimatedTotal?: Price
  comments?: Comment[]
}

export interface PointOfService {
  name: string
  displayName?: string
  url?: string
  description?: string
  openingHours?: OpeningSchedule
  storeContent?: string
  features?: Record<string, string>
  geoPoint?: GeoPoint
  formattedDistance?: string
  distanceKm?: number
  address?: Address
}

export interface OpeningSchedule {
  code?: string
  name?: string
  specialDayOpeningList?: SpecialOpeningDay[]
  weekDayOpeningList?: WeekdayOpeningDay[]
}

export interface SpecialOpeningDay {
  date?: string
  closed?: boolean
  openingTime?: Time
  closingTime?: Time
}

export interface WeekdayOpeningDay {
  weekDay?: string
  closed?: boolean
  openingTime?: Time
  closingTime?: Time
}

export interface Time {
  hour?: string
  minute?: string
  formattedHour?: string
}

export interface GeoPoint {
  latitude?: number
  longitude?: number
}

export interface Comment {
  author?: CommerceUser
  creationDate?: string
  fromCustomer?: boolean
  text?: string
}

// =============================================================================
// Order Types
// =============================================================================

export interface Order extends Omit<Cart, "code" | "guid"> {
  code: string
  status?: string
  statusDisplay?: string
  created?: string
  guestCustomer?: boolean
  consignments?: Consignment[]
  deliveryStatus?: string
  deliveryStatusDisplay?: string
  unconsignedEntries?: CartEntry[]
  cancellable?: boolean
  returnable?: boolean
  guid?: string
}

export interface Consignment {
  code: string
  entries?: ConsignmentEntry[]
  shippingAddress?: Address
  status?: string
  statusDate?: string
  statusDisplay?: string
  trackingID?: string
  deliveryPointOfService?: PointOfService
}

export interface ConsignmentEntry {
  orderEntry?: CartEntry
  quantity?: number
  shippedQuantity?: number
}

export interface OrderHistory {
  orders: Order[]
  pagination: Pagination
  sorts?: Sort[]
}

// =============================================================================
// B2B Specific Types
// =============================================================================

export interface Budget {
  code: string
  name?: string
  active?: boolean
  budget?: Price
  currency?: Currency
  startDate?: string
  endDate?: string
  costCenters?: CostCenter[]
  orgUnit?: B2BUnit
}

export interface Permission {
  code: string
  active?: boolean
  orgUnit?: B2BUnit
  orderApprovalPermissionType?: OrderApprovalPermissionType
  periodRange?: string
  currency?: Currency
  threshold?: number
}

export interface OrderApprovalPermissionType {
  code: string
  name?: string
}

export interface OrderApprovalRecord {
  approver?: CommerceUser
  comments?: string
  permissionTypes?: OrderApprovalPermissionType[]
  statusDisplay?: string
}

// =============================================================================
// API Response Types
// =============================================================================

export interface ApiError {
  errors: ApiErrorDetail[]
}

export interface ApiErrorDetail {
  message: string
  reason?: string
  subject?: string
  subjectType?: string
  type?: string
}
