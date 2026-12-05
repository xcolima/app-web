// Mirrors the contracts in b2b-bff/contracts
export interface Store {
  id: number
  name: string
  city: string
}

export interface User {
  id: number
  email: string
  fullName: string
  jobTitle: string
  stores: Store[]
}

export interface Session {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  user: User
}

export interface Brand {
  id: number
  name: string
}

export interface Product {
  id: number
  sku: string
  name: string
  description: string | null
  brand: Brand
  category: string
  unit: string
  price: number
  minQuantity: number
  availableStock: number
  imageUrl: string | null
}

export interface ProductPage {
  items: Product[]
  page: number
  size: number
  totalItems: number
  totalPages: number
}

export type OrderStatus = 'PENDING' | 'CREATED' | 'CONFIRMED' | 'CANCELLED' | 'REJECTED'

export interface OrderLine {
  productId: number
  sku: string | null
  name: string | null
  quantity: number
  unitPrice: number | null
  lineTotal: number | null
}

export interface Order {
  orderId: string
  storeId: number
  countryCode: string
  status: OrderStatus
  currency: string
  total: number | null
  lines: OrderLine[]
  createdAt: string
  expiresAt: string | null
  confirmedAt: string | null
  cancelledAt: string | null
  cancellationReason: 'REQUESTED' | 'EXPIRED' | null
  rejectionReason: string | null
  confirmation: { confirmationId: string; result: 'ACCEPTED' | 'REJECTED'; reason: string | null } | null
}

export interface Notification {
  id: number
  type: 'ORDER_CREATED' | 'ORDER_CONFIRMED' | 'ORDER_CANCELLED' | 'ORDER_REJECTED'
  orderId: string
  title: string
  message: string
  createdAt: string
  read: boolean
}

export interface NotificationPage {
  items: Notification[]
  page: number
  size: number
  totalItems: number
  totalPages: number
  unread: number
}

export interface OrderPage {
  items: Order[]
  page: number
  size: number
  totalItems: number
  totalPages: number
}
