import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientService } from '@/services/client.service';
import { videoService } from '@/services/video.service';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
  Video,
  Play,
  Lock,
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

  const { data: coachVideos = [] } = useQuery({
    queryKey: ['videos', 'coach', coachId],
    queryFn: () => videoService.getByCoach(coachId),
    enabled: !!coach,
  });

  const isSubscribed = profile?.coachId === coach?.id;

  const subscribeMutation = useMutation({
    mutationFn: () => clientService.assignCoach(coachId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['client'] });
      toast.success('Abonnement effectue avec succes !');
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Echec de l'abonnement"),
  });

  const unsubscribeMutation = useMutation({
    mutationFn: () => clientService.unassignCoach(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['client'] });
      toast.success('Desabonnement effectue');
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || 'Echec du desabonnement'),
  });

  if (isLoading) return <PageSkeleton />;
  if (error) return <ErrorState onRetry={refetch} />;
  if (!coach) return <ErrorState onRetry={refetch} />;

  return (
    <div className="max-w-4xl mx-auto">
      <Button
        variant="ghost"
        size="sm"
        className="mb-4"
        onClick={() => navigate('/client/coaches')}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Retour
      </Button>

      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-border mb-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,var(--primary)_0%,transparent_70%)] opacity-10" />
        <div className="relative p-8 flex flex-col sm:flex-row items-center gap-6">
          <Avatar className="h-28 w-28 ring-4 ring-primary/30 shadow-xl">
            {coach.profileImageUrl ? (
              <img src={coach.profileImageUrl} alt={coach.firstName} className="h-full w-full object-cover" />
            ) : (
              <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-bold">
                {getInitials(coach.firstName, coach.lastName)}
              </AvatarFallback>
            )}
          </Avatar>
          <div className="text-center sm:text-left flex-1">
            <h1 className="text-3xl font-bold mb-1">
              {coach.firstName} {coach.lastName}
            </h1>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mb-4">
              {coach.specialization && (
                <Badge className="bg-primary/20 text-primary border-primary/30">
                  {coach.specialization}
                </Badge>
              )}
              {coach.yearsOfExperience != null && (
                <Badge variant="outline">
                  <Briefcase className="h-3 w-3 mr-1" />
                  {coach.yearsOfExperience} ans d'experience
                </Badge>
              )}
              {coach.certificateUrl && (
                <Badge variant="outline" className="text-emerald-500 border-emerald-500/30">
                  <Award className="h-3 w-3 mr-1" />
                  Certifie
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap justify-center sm:justify-start gap-3">
              {isSubscribed ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => unsubscribeMutation.mutate()}
                    disabled={unsubscribeMutation.isPending}
                    className="border-destructive text-destructive hover:bg-destructive/10"
                  >
                    <UserMinus className="h-4 w-4 mr-2" />
                    {unsubscribeMutation.isPending ? 'En cours...' : 'Se desabonner'}
                  </Button>
                  <Button onClick={() => navigate('/client/chat')}>
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Message
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => subscribeMutation.mutate()}
                  disabled={subscribeMutation.isPending}
                  size="lg"
                  className="px-8"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  {subscribeMutation.isPending ? 'En cours...' : "S'abonner"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Info */}
        <div className="lg:col-span-1 space-y-4">
          {/* Bio */}
          {coach.bio && (
            <Card className="border-border">
              <CardContent className="p-5">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  A propos
                </h2>
                <p className="text-sm leading-relaxed">{coach.bio}</p>
              </CardContent>
            </Card>
          )}

          {/* Contact Info */}
          <Card className="border-border">
            <CardContent className="p-5 space-y-3">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                Contact
              </h2>
              {coach.email && (
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Mail className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm font-medium">{coach.email}</p>
                  </div>
                </div>
              )}
              {coach.phoneNumber && (
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Phone className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Telephone</p>
                    <p className="text-sm font-medium">{coach.phoneNumber}</p>
                  </div>
                </div>
              )}
              {coach.createdAt && (
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <CalendarDays className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Membre depuis</p>
                    <p className="text-sm font-medium">{formatDate(coach.createdAt)}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Videos */}
        <div className="lg:col-span-2">
          <Card className="border-border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                  <Video className="h-4 w-4" />
                  Videos ({coachVideos.length})
                </h2>
              </div>

              {coachVideos.length === 0 ? (
                <div className="text-center py-8">
                  <Video className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">Aucune video pour le moment</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {coachVideos.map((video) => {
                    const isPremium = video.videoType === 'PREMIUM';
                    const isLocked = isPremium && !isSubscribed;
                    return (
                      <div
                        key={video.id}
                        className="group relative rounded-xl overflow-hidden border border-border bg-muted/30 hover:border-primary/30 transition-colors"
                      >
                        <div className="aspect-video bg-muted/50 relative overflow-hidden">
                          {video.thumbnailUrl ? (
                            <img
                              src={video.thumbnailUrl}
                              alt={video.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Video className="h-8 w-8 text-muted-foreground/30" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            {isLocked ? (
                              <Lock className="h-8 w-8 text-white" />
                            ) : (
                              <Play className="h-8 w-8 text-white" />
                            )}
                          </div>
                        </div>
                        <div className="p-3">
                          <h3 className="text-sm font-medium truncate">{video.title}</h3>
                          {video.description && (
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{video.description}</p>
                          )}
                          <div className="flex items-center gap-2 mt-2">
                            <StatusBadge status={video.videoType} />
                            {video.categoryName && (
                              <span className="text-xs text-muted-foreground">{video.categoryName}</span>
                            )}
                          </div>
                        </div>
                        {isLocked && (
                          <div className="absolute top-2 right-2">
                            <Badge variant="outline" className="bg-background/80 text-xs">
                              <Lock className="h-3 w-3 mr-1" />
                              Premium
                            </Badge>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
