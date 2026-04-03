import { useQuery } from '@tanstack/react-query';
import { clientService } from '@/services/client.service';
import { subscriptionService } from '@/services/subscription.service';
import { StatCard } from '@/components/shared/StatCard';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth.store';
import { Link } from 'react-router-dom';
import { Dumbbell, Target, Activity, User, Crown, ArrowRight } from 'lucide-react';

export function ClientDashboard() {
  const { firstName } = useAuthStore();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['client', 'profile'],
    queryFn: () => clientService.getProfile().catch((e: any) => {
      if (e.response?.status === 404 || e.response?.status === 500) return null;
      throw e;
    }),
  });

  const { data: program } = useQuery({
    queryKey: ['client', 'program'],
    queryFn: () => clientService.getProgram().catch((e: any) => {
      if (e.response?.status === 404) return null;
      throw e;
    }),
  });

  const { data: subscription } = useQuery({
    queryKey: ['subscription', 'my'],
    queryFn: () => subscriptionService.getMy().catch((e: any) => {
      if (e.response?.status === 404) return null;
      throw e;
    }),
  });

  if (isLoading) return <PageSkeleton />;

  return (
    <div>
      <PageHeader title={`Bon retour, ${firstName} !`} description="Suivez votre parcours fitness" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Poids" value={profile?.weight ? `${profile.weight} kg` : '--'} icon={Activity} />
        <StatCard title="Taille" value={profile?.height ? `${profile.height} cm` : '--'} icon={Activity} />
        <StatCard title="Objectif" value={profile?.fitnessGoal?.replace(/_/g, ' ') || 'Non défini'} icon={Target} />
        <StatCard title="Coach" value={profile?.coachName || 'Aucun'} icon={User} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dumbbell className="h-5 w-5 text-primary" /> Mon Programme
            </CardTitle>
          </CardHeader>
          <CardContent>
            {program ? (
              <div>
                <h3 className="font-semibold text-lg">{program.name}</h3>
                {program.description && <p className="text-sm text-muted-foreground mt-1">{program.description}</p>}
                <div className="flex gap-4 mt-3 text-sm text-muted-foreground">
                  <span>{program.days?.length || 0} jours</span>
                  {program.durationWeeks && <span>{program.durationWeeks} semaines</span>}
                  {program.coachName && <span>par {program.coachName}</span>}
                </div>
                <Link to="/client/program">
                  <Button className="mt-4" variant="outline">Voir le programme <ArrowRight className="h-4 w-4 ml-2" /></Button>
                </Link>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-muted-foreground mb-3">Aucun programme assigné</p>
                <Link to="/client/program">
                  <Button variant="outline">Obtenir un programme</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-primary" /> Abonnement
            </CardTitle>
          </CardHeader>
          <CardContent>
            {subscription?.active ? (
              <div>
                <Badge className="bg-primary/10 text-primary border-primary/20">{subscription.subscriptionType}</Badge>
                <p className="text-sm text-muted-foreground mt-3">
                  Actif jusqu'au {new Date(subscription.endDate).toLocaleDateString('fr-FR')}
                </p>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-muted-foreground mb-3">Aucun abonnement actif</p>
                <p className="text-xs text-muted-foreground">Contactez l'admin pour un accès premium</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
