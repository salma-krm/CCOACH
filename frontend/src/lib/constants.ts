export const FITNESS_GOALS = [
  { value: 'WEIGHT_LOSS', label: 'Perte de poids' },
  { value: 'MUSCLE_GAIN', label: 'Prise de muscle' },
  { value: 'ENDURANCE', label: 'Endurance' },
  { value: 'FLEXIBILITY', label: 'Flexibilité' },
  { value: 'GENERAL_FITNESS', label: 'Forme générale' },
  { value: 'STRENGTH', label: 'Force' },
] as const;

export const ACTIVITY_LEVELS = [
  { value: 'SEDENTARY', label: 'Sédentaire' },
  { value: 'LIGHTLY_ACTIVE', label: 'Légèrement actif' },
  { value: 'MODERATELY_ACTIVE', label: 'Modérément actif' },
  { value: 'VERY_ACTIVE', label: 'Très actif' },
  { value: 'EXTREMELY_ACTIVE', label: 'Extrêmement actif' },
] as const;

export const SUBSCRIPTION_TYPES = [
  { value: 'MONTHLY', label: 'Mensuel' },
  { value: 'QUARTERLY', label: 'Trimestriel' },
  { value: 'YEARLY', label: 'Annuel' },
] as const;

export const VIDEO_TYPES = [
  { value: 'FREE', label: 'Gratuit' },
  { value: 'PREMIUM', label: 'Premium' },
] as const;

export const USER_ROLES = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'COACH', label: 'Coach' },
  { value: 'CLIENT', label: 'Client' },
] as const;

export const USER_STATUSES = [
  { value: 'ACTIVE', label: 'Actif' },
  { value: 'BLOCKED', label: 'Bloqué' },
  { value: 'PENDING', label: 'En attente' },
] as const;

export const ORDER_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'En attente', color: 'bg-yellow-100 text-yellow-800' },
  CONFIRMED: { label: 'Confirmée', color: 'bg-blue-100 text-blue-800' },
  PAID: { label: 'Payée', color: 'bg-green-100 text-green-800' },
  PROCESSING: { label: 'En traitement', color: 'bg-indigo-100 text-indigo-800' },
  SHIPPED: { label: 'Expédiée', color: 'bg-purple-100 text-purple-800' },
  DELIVERED: { label: 'Livrée', color: 'bg-emerald-100 text-emerald-800' },
  CANCELLED: { label: 'Annulée', color: 'bg-red-100 text-red-800' },
  REFUNDED: { label: 'Remboursée', color: 'bg-gray-100 text-gray-800' },
  PARTIALLY_REFUNDED: { label: 'Remboursement partiel', color: 'bg-orange-100 text-orange-800' },
};

export const PAYMENT_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'En attente', color: 'bg-yellow-100 text-yellow-800' },
  AUTHORIZED: { label: 'Autorisé', color: 'bg-blue-100 text-blue-800' },
  COMPLETED: { label: 'Complété', color: 'bg-green-100 text-green-800' },
  FAILED: { label: 'Échoué', color: 'bg-red-100 text-red-800' },
  CANCELLED: { label: 'Annulé', color: 'bg-gray-100 text-gray-800' },
  REFUNDED: { label: 'Remboursé', color: 'bg-gray-100 text-gray-800' },
  PARTIALLY_REFUNDED: { label: 'Remboursement partiel', color: 'bg-orange-100 text-orange-800' },
};

export const SHIPMENT_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  PREPARING: { label: 'En préparation', color: 'bg-yellow-100 text-yellow-800' },
  SHIPPED: { label: 'Expédié', color: 'bg-blue-100 text-blue-800' },
  IN_TRANSIT: { label: 'En transit', color: 'bg-purple-100 text-purple-800' },
  DELIVERED: { label: 'Livré', color: 'bg-green-100 text-green-800' },
  LOST: { label: 'Perdu', color: 'bg-red-100 text-red-800' },
  RETURNED: { label: 'Retourné', color: 'bg-orange-100 text-orange-800' },
};

export const MOVEMENT_TYPE_LABELS: Record<string, { label: string; color: string }> = {
  RESERVATION: { label: 'Réservation', color: 'bg-blue-100 text-blue-800' },
  RELEASE: { label: 'Libération', color: 'bg-yellow-100 text-yellow-800' },
  CONFIRM_DEDUCTION: { label: 'Déduction confirmée', color: 'bg-green-100 text-green-800' },
  MANUAL_ADJUSTMENT: { label: 'Ajustement manuel', color: 'bg-purple-100 text-purple-800' },
  RESTOCK_REFUND: { label: 'Réapprovisionnement', color: 'bg-emerald-100 text-emerald-800' },
  INITIAL_STOCK: { label: 'Stock initial', color: 'bg-gray-100 text-gray-800' },
};

export const PAYMENT_METHODS = [
  { value: 'CREDIT_CARD', label: 'Carte bancaire' },
  { value: 'CASH_ON_DELIVERY', label: 'Paiement à la livraison' },
  { value: 'BANK_TRANSFER', label: 'Virement bancaire' },
] as const;