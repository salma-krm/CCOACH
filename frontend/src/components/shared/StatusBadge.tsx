import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  ACTIVE: 'bg-green-500/10 text-green-500 border-green-500/20',
  BLOCKED: 'bg-red-500/10 text-red-500 border-red-500/20',
  PENDING: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  FREE: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  PREMIUM: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  MONTHLY: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20',
  QUARTERLY: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
  YEARLY: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={cn('font-medium', statusColors[status] || '')}>
      {status.replace(/_/g, ' ')}
    </Badge>
  );
}
