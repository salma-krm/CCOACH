import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { coachService } from '@/services/coach.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { SearchFilterBar } from '@/components/shared/SearchFilterBar';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Users, Activity, Target, Ruler } from 'lucide-react';
import { getInitials } from '@/lib/utils';
import type { ClientProfileResponse } from '@/types';

export function CoachClientsPage() {
  const [search, setSearch] = useState('');
  const { data: clients = [], isLoading, error, refetch } = useQuery({
    queryKey: ['coach', 'clients'],
    queryFn: coachService.getClients,
  });

  const filtered = clients.filter((c) =>
    !search || `${c.firstName} ${c.lastName} ${c.email}`.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) return <PageSkeleton />;
  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title="Mes Clients" description={`${clients.length} clients`} />
      <SearchFilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Rechercher des clients..." />
      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="Aucun client trouvé" description="Les clients apparaîtront ici lorsqu'ils vous choisiront comme coach." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((client) => (
            <ClientCard key={client.id} client={client} />
          ))}
        </div>
      )}
    </div>
  );
}

function ClientCard({ client }: { client: ClientProfileResponse }) {
  return (
    <Card className="bg-card border-border hover:border-primary/30 transition-colors">
      <CardContent className="p-5">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="h-11 w-11">
            <AvatarFallback className="bg-primary/20 text-primary">
              {getInitials(client.firstName, client.lastName)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{client.firstName} {client.lastName}</p>
            <p className="text-xs text-muted-foreground">{client.email}</p>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          {client.fitnessGoal && (
            <div className="flex items-center gap-2">
              <Target className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">{client.fitnessGoal.replace(/_/g, ' ')}</span>
            </div>
          )}
          {client.activityLevel && (
            <div className="flex items-center gap-2">
              <Activity className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">{client.activityLevel.replace(/_/g, ' ')}</span>
            </div>
          )}
          <div className="flex gap-3 text-xs text-muted-foreground">
            {client.weight && <span>{client.weight} kg</span>}
            {client.height && <span>{client.height} cm</span>}
            {client.age && <span>{client.age} ans</span>}
          </div>
        </div>
        {client.programName && (
          <Badge variant="outline" className="mt-3 bg-primary/10 text-primary border-primary/20">
            {client.programName}
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}
