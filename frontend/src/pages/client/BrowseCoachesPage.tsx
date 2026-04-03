import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { clientService } from '@/services/client.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { SearchFilterBar } from '@/components/shared/SearchFilterBar';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Award, Briefcase, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getInitials } from '@/lib/utils';

export function BrowseCoachesPage() {
  const [search, setSearch] = useState('');

  const { data: coaches = [], isLoading, error, refetch } = useQuery({
    queryKey: ['client', 'coaches'],
    queryFn: clientService.getCoaches,
  });

  const filtered = coaches.filter((c) =>
    !search || `${c.firstName} ${c.lastName} ${c.specialization}`.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) return <PageSkeleton />;
  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title="Trouver un Coach" description="Parcourez les coaches disponibles" />
      <SearchFilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Rechercher des coaches..." />
      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="Aucun coach trouvé" description="Essayez de modifier votre recherche" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((coach) => (
            <Card key={coach.id} className="bg-card border-border hover:border-primary/30 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary/20 text-primary">
                      {getInitials(coach.firstName, coach.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{coach.firstName} {coach.lastName}</p>
                    {coach.specialization && (
                      <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                        {coach.specialization}
                      </Badge>
                    )}
                  </div>
                </div>
                {coach.bio && <p className="text-sm text-muted-foreground mb-3 line-clamp-3">{coach.bio}</p>}
                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                  {coach.yearsOfExperience != null && (
                    <div className="flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5" />
                      {coach.yearsOfExperience} ans d'exp
                    </div>
                  )}
                  {coach.certificateUrl && (
                    <div className="flex items-center gap-1">
                      <Award className="h-3.5 w-3.5" />
                      Certifié
                    </div>
                  )}
                </div>
                <Link to={`/client/coaches/${coach.id}`} className="w-full">
                  <Button className="w-full" size="sm" variant="outline">
                    <Eye className="h-4 w-4 mr-2" />
                    Voir le profil
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
