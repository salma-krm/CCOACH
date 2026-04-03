import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, SHIPMENT_STATUS_LABELS } from '@/lib/constants';

const statusColors: Record<string, string> = {
  // Order statuses
  PENDING: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  CONFIRMED: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  PAID: 'bg-green-500/10 text-green-500 border-green-500/20',
  PROCESSING: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
  SHIPPED: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  DELIVERED: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  CANCELLED: 'bg-red-500/10 text-red-500 border-red-500/20',
  // Payment statuses
  AUTHORIZED: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  COMPLETED: 'bg-green-500/10 text-green-500 border-green-500/20',
  FAILED: 'bg-red-500/10 text-red-500 border-red-500/20',
  REFUNDED: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
  PARTIALLY_REFUNDED: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  // Shipment statuses
  PREPARING: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  IN_TRANSIT: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  LOST: 'bg-red-500/10 text-red-500 border-red-500/20',
  RETURNED: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
};

const allLabels: Record<string, string> = {
  ...Object.fromEntries(Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => [k, v.label])),
  ...Object.fromEntries(Object.entries(PAYMENT_STATUS_LABELS).map(([k, v]) => [k, v.label])),
  ...Object.fromEntries(Object.entries(SHIPMENT_STATUS_LABELS).map(([k, v]) => [k, v.label])),
};

export function OrderStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={cn('font-medium', statusColors[status] || '')}>
      {allLabels[status] || status.replace(/_/g, ' ')}
    </Badge>
  );
}
