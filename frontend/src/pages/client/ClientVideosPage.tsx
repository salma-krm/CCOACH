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
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Video, Lock, Play, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { VideoResponse } from '@/types';

function getYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return match ? match[1] : null;
}

function isLocalVideo(url: string): boolean {
  return url.startsWith('/uploads/');
}

function getVideoPreview(video: VideoResponse): { type: 'img' | 'video' | 'none'; src: string } {
  if (video.thumbnailUrl) return { type: 'img', src: video.thumbnailUrl };
  const ytId = getYouTubeId(video.videoUrl);
  if (ytId) return { type: 'img', src: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` };
  if (video.videoUrl) return { type: 'video', src: video.videoUrl + '#t=0.5' };
  return { type: 'none', src: '' };
}

export function ClientVideosPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [playingVideo, setPlayingVideo] = useState<VideoResponse | null>(null);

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
      <PageHeader title="Videos" description="Parcourir les videos d'entrainement" />
      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher des videos..."
        filters={[{
          value: typeFilter,
          onChange: setTypeFilter,
          options: [{ value: 'FREE', label: 'Gratuit' }, { value: 'PREMIUM', label: 'Premium' }],
          placeholder: 'Type',
        }]}
      />

      {filtered.length === 0 ? (
        <EmptyState icon={Video} title="Aucune video trouvee" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((video) => {
            const locked = video.videoType === 'PREMIUM' && !isPremium;
            const preview = getVideoPreview(video);
            return (
              <Card key={video.id} className={cn('bg-card border-border overflow-hidden transition-colors', locked ? 'opacity-75' : 'hover:border-primary/30')}>
                <div className="aspect-video bg-black relative">
                  {preview.type === 'img' ? (
                    <img src={preview.src} alt={video.title} className="w-full h-full object-cover" />
                  ) : preview.type === 'video' ? (
                    <video src={preview.src} muted preload="metadata" className="w-full h-full object-cover pointer-events-none" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-muted">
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
                    <button
                      className="absolute inset-0 bg-black/20 hover:bg-black/40 flex items-center justify-center transition-colors"
                      onClick={() => setPlayingVideo(video)}
                    >
                      <div className="h-14 w-14 rounded-full bg-primary/90 hover:bg-primary flex items-center justify-center shadow-lg transition-colors">
                        <Play className="h-6 w-6 text-primary-foreground ml-0.5" />
                      </div>
                    </button>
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

      {/* Video Player Modal */}
      <Dialog open={!!playingVideo} onOpenChange={(open) => { if (!open) setPlayingVideo(null); }}>
        <DialogContent className="max-w-6xl p-0 overflow-hidden">
          {playingVideo && (() => {
            const ytId = getYouTubeId(playingVideo.videoUrl);
            if (ytId) {
              return (
                <div className="aspect-video">
                  <iframe
                    src={`https://www.youtube.com/embed/${ytId}?autoplay=1`}
                    className="w-full h-full"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                  />
                </div>
              );
            }
            if (isLocalVideo(playingVideo.videoUrl)) {
              return (
                <div className="aspect-video bg-black">
                  <video
                    src={playingVideo.videoUrl}
                    controls
                    autoPlay
                    className="w-full h-full"
                  />
                </div>
              );
            }
            // External URL - try HTML5 video, fallback to link
            return (
              <div className="aspect-video bg-black">
                <video
                  src={playingVideo.videoUrl}
                  controls
                  autoPlay
                  className="w-full h-full"
                  onError={(e) => {
                    // If video can't play, open in new tab
                    window.open(playingVideo.videoUrl, '_blank');
                    setPlayingVideo(null);
                  }}
                />
              </div>
            );
          })()}
          <div className="p-4">
            <h2 className="text-lg font-semibold">{playingVideo?.title}</h2>
            {playingVideo?.description && <p className="text-sm text-muted-foreground mt-1">{playingVideo.description}</p>}
            <div className="flex items-center gap-2 mt-2">
              {playingVideo && <StatusBadge status={playingVideo.videoType} />}
              {playingVideo?.coachName && <span className="text-sm text-muted-foreground">par {playingVideo.coachName}</span>}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
