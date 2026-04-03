import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const roleColors: Record<string, string> = {
  ADMIN: 'bg-red-500/10 text-red-400 border-red-500/20',
  COACH: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  CLIENT: 'bg-green-500/10 text-green-400 border-green-500/20',
};

export function RoleBadge({ role }: { role: string }) {
  return (
    <Badge variant="outline" className={cn('font-medium', roleColors[role] || '')}>
      {role}
    </Badge>
  );
}
