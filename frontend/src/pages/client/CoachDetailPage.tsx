import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientService } from '@/services/client.service';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  Briefcase,
  Award,
  Mail,
  Phone,
  UserPlus,
  UserMinus,
  MessageCircle,
  CalendarDays,
} from 'lucide-react';
import { getInitials, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export function CoachDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const coachId = Number(id);

  const { data: coaches = [], isLoading, error, refetch } = useQuery({
    queryKey: ['client', 'coaches'],
    queryFn: clientService.getCoaches,
  });

  const coach = coaches.find((c) => c.id === coachId);

  const { data: profile } = useQuery({
    queryKey: ['client', 'profile'],
    queryFn: () => clientService.getProfile().catch(() => null),
  });

  const isSubscribed = profile?.coachId === coach?.id;

  const subscribeMutation = useMutation({
    mutationFn: () => clientService.assignCoach(coachId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['client'] });
      toast.success('Abonnement effectué avec succès !');
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Échec de l'abonnement"),
  });

  const unsubscribeMutation = useMutation({
    mutationFn: () => clientService.unassignCoach(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['client'] });
      toast.success('Désabonnement effectué');
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || 'Échec du désabonnement'),
  });

  if (isLoading) return <PageSkeleton />;
  if (error) return <ErrorState onRetry={refetch} />;
  if (!coach) return <ErrorState onRetry={refetch} />;

  return (
    <div className="max-w-2xl mx-auto">
      <Button
        variant="ghost"
        size="sm"
        className="mb-4"
        onClick={() => navigate('/client/coaches')}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Retour
      </Button>

      <Card className="bg-card border-border">
        <CardContent className="p-6">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <Avatar className="h-24 w-24 mb-4">
              <AvatarFallback className="bg-primary/20 text-primary text-2xl">
                {getInitials(coach.firstName, coach.lastName)}
              </AvatarFallback>
            </Avatar>
            <h1 className="text-2xl font-bold">
              {coach.firstName} {coach.lastName}
            </h1>
            {coach.specialization && (
              <Badge
                variant="outline"
                className="mt-2 bg-primary/10 text-primary border-primary/20"
              >
                {coach.specialization}
              </Badge>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-3 mb-6">
            {isSubscribed ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => unsubscribeMutation.mutate()}
                  disabled={unsubscribeMutation.isPending}
                  className="border-destructive text-destructive hover:bg-destructive/10"
                >
                  <UserMinus className="h-4 w-4 mr-2" />
                  {unsubscribeMutation.isPending
                    ? 'En cours...'
                    : 'Se désabonner'}
                </Button>
                <Button
                  onClick={() => navigate('/client/chat')}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Message
                </Button>
              </>
            ) : (
              <Button
                onClick={() => subscribeMutation.mutate()}
                disabled={subscribeMutation.isPending}
                className="px-8"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                {subscribeMutation.isPending ? 'En cours...' : "S'abonner"}
              </Button>
            )}
          </div>

          <Separator className="mb-6" />

          {/* Bio */}
          {coach.bio && (
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Bio
              </h2>
              <p className="text-sm leading-relaxed">{coach.bio}</p>
            </div>
          )}

          {/* Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {coach.yearsOfExperience != null && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Briefcase className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Expérience</p>
                  <p className="text-sm font-medium">
                    {coach.yearsOfExperience} ans
                  </p>
                </div>
              </div>
            )}
            {coach.certificateUrl && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Award className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Certification</p>
                  <p className="text-sm font-medium">Certifié</p>
                </div>
              </div>
            )}
            {coach.email && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm font-medium">{coach.email}</p>
                </div>
              </div>
            )}
            {coach.phoneNumber && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Phone className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Téléphone</p>
                  <p className="text-sm font-medium">{coach.phoneNumber}</p>
                </div>
              </div>
            )}
            {coach.createdAt && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <CalendarDays className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Membre depuis</p>
                  <p className="text-sm font-medium">
                    {formatDate(coach.createdAt)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
