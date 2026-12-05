import type { Brand, NotificationPage, Order, OrderPage, ProductPage, Session } from './types'

export class ApiError extends Error {
  readonly status: number
  // Business rule that rejected an order operation
  readonly reason?: string

  constructor(status: number, reason?: string) {
    super(`Request failed with status ${status}`)
    this.status = status
    this.reason = reason
  }
}

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(`/api/v1${path}`, { ...init, headers })
  if (!response.ok) {
    const problem = (await response.json().catch(() => null)) as { reason?: string } | null
    throw new ApiError(response.status, problem?.reason)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export function login(email: string, password: string) {
  return request<Session>('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
}

export function listBrands(token: string, signal?: AbortSignal) {
  return request<Brand[]>('/brands', { signal }, token)
}

export interface ProductFilter {
  storeId: number
  brandId?: number
  page: number
}

export function listProducts(token: string, filter: ProductFilter, signal?: AbortSignal) {
  const query = new URLSearchParams({ storeId: String(filter.storeId), page: String(filter.page), size: '6' })
  if (filter.brandId) query.set('brandId', String(filter.brandId))
  return request<ProductPage>(`/products?${query}`, { signal }, token)
}

// The key makes a retry safe: the same key never repeats the operation
function post<T>(path: string, body: unknown, key: string, token: string) {
  return request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify(body),
  }, token)
}

export interface NewOrder {
  storeId: number
  lines: { productId: number; quantity: number }[]
}

export function createOrder(token: string, order: NewOrder, key: string) {
  return post<Order>('/orders', order, key, token)
}

export function confirmOrder(token: string, order: Order, key: string) {
  const payment = { storeId: order.storeId, amount: order.total, currency: order.currency }
  return post<{ confirmationId: string; order: Order }>(`/orders/${order.orderId}/confirmation`, payment, key, token)
}

export function cancelOrder(token: string, order: Order, key: string) {
  return post<Order>(`/orders/${order.orderId}/cancellation`, { storeId: order.storeId }, key, token)
}

export function listOrders(token: string, storeId: number, page: number, signal?: AbortSignal) {
  const query = new URLSearchParams({ storeId: String(storeId), page: String(page), size: '10' })
  return request<OrderPage>(`/orders?${query}`, { signal }, token)
}

export function getOrder(token: string, storeId: number, orderId: string, signal?: AbortSignal) {
  return request<Order>(`/orders/${orderId}?storeId=${storeId}`, { signal }, token)
}

export function listNotifications(token: string, storeId: number, page: number, signal?: AbortSignal) {
  const query = new URLSearchParams({ storeId: String(storeId), page: String(page), size: '10' })
  return request<NotificationPage>(`/notifications?${query}`, { signal }, token)
}

export function countUnread(token: string, storeId: number, signal?: AbortSignal) {
  return request<{ unread: number }>(`/notifications/unread-count?storeId=${storeId}`, { signal }, token)
}

export function markRead(token: string, storeId: number, notificationId: number) {
  return request<void>(`/notifications/${notificationId}/read?storeId=${storeId}`, { method: 'PUT' }, token)
}

export function markAllRead(token: string, storeId: number) {
  return request<void>(`/notifications/read-all?storeId=${storeId}`, { method: 'POST' }, token)
}
