import { ApiError } from '@/api/client'

export const SESSION_EXPIRED = 'Tu sesión venció. Ingresa otra vez.'

const reasons: Record<string, string> = {
  INSUFFICIENT_STOCK: 'No hay stock suficiente para uno de los productos.',
  BELOW_MIN_QUANTITY: 'Una cantidad está por debajo del mínimo del producto.',
  PRODUCT_UNAVAILABLE: 'Uno de los productos ya no está disponible en tu sede.',
  REPEATED_PRODUCT: 'La orden tiene un producto repetido.',
  PIM_UNAVAILABLE: 'No se pudo reservar el stock.',
  ORDER_EXPIRED: 'Pasó el plazo para pagar y se liberó el stock.',
  AMOUNT_MISMATCH: 'El monto no coincide con el total de la orden.',
  INVALID_STATE: 'La orden ya no admite esta operación.',
}

export function reasonMessage(reason: string | null | undefined) {
  return (reason && reasons[reason]) || 'La operación fue rechazada.'
}

export function errorMessage(failure: unknown, fallback: string) {
  const status = failure instanceof ApiError ? failure.status : 0
  if (status === 403) return 'Esa ferretería no está asignada a tu usuario.'
  if (status === 503) return 'El servicio no está disponible por ahora.'
  return fallback
}
