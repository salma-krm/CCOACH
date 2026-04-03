import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { videoService } from '@/services/video.service';
import { subscriptionService } from '@/services/subscription.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { SearchFilterBar } from '@/components/shared/SearchFilterBar';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Video, Lock, Play, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { VideoResponse } from '@/types';

export function ClientVideosPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const { data: videos = [], isLoading } = useQuery({
    queryKey: ['videos'],
    queryFn: videoService.getAll,
  });

  const { data: subscription } = useQuery({
    queryKey: ['subscription', 'my'],
    queryFn: () => subscriptionService.getMy().catch((e: any) => {
      if (e.response?.status === 404) return null;
      throw e;
    }),
  });

  const isPremium = subscription?.active ?? false;

  const filtered = videos.filter((v) => {
    if (search && !v.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (typeFilter !== 'all' && v.videoType !== typeFilter) return false;
    return true;
  });

  if (isLoading) return <PageSkeleton />;

  return (
    <div>
      <PageHeader title="Vidéos" description="Parcourir les vidéos d'entraînement" />
      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher des vidéos..."
        filters={[{
          value: typeFilter,
          onChange: setTypeFilter,
          options: [{ value: 'FREE', label: 'Gratuit' }, { value: 'PREMIUM', label: 'Premium' }],
          placeholder: 'Type',
        }]}
      />

      {filtered.length === 0 ? (
        <EmptyState icon={Video} title="Aucune vidéo trouvée" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((video) => {
            const locked = video.videoType === 'PREMIUM' && !isPremium;
            return (
              <Card key={video.id} className={cn('bg-card border-border overflow-hidden transition-colors', locked ? 'opacity-75' : 'hover:border-primary/30')}>
                <div className="aspect-video bg-muted relative">
                  {video.thumbnailUrl ? (
                    <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Video className="h-10 w-10 text-muted-foreground" />
                    </div>
                  )}
                  {locked && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <div className="text-center">
                        <Lock className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                        <p className="text-sm font-medium text-white">Premium uniquement</p>
                      </div>
                    </div>
                  )}
                  {!locked && (
                    <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                      <a href={video.videoUrl} target="_blank" rel="noopener noreferrer">
                        <div className="h-14 w-14 rounded-full bg-primary flex items-center justify-center">
                          <Play className="h-6 w-6 text-primary-foreground ml-0.5" />
                        </div>
                      </a>
                    </div>
                  )}
                </div>
                <CardContent className="p-4">
                  <h3 className="font-medium">{video.title}</h3>
                  {video.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{video.description}</p>}
                  <div className="flex items-center gap-2 mt-3">
                    <StatusBadge status={video.videoType} />
                    {video.categoryName && <span className="text-xs text-muted-foreground">{video.categoryName}</span>}
                    {video.coachName && <span className="text-xs text-muted-foreground ml-auto">par {video.coachName}</span>}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}