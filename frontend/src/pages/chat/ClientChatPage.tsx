import { useQuery } from '@tanstack/react-query';
import { clientService } from '@/services/client.service';
import { useChat } from '@/hooks/use-chat';
import { useAuthStore } from '@/stores/auth.store';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ChatWindow } from './ChatWindow';
import { MessageSquare } from 'lucide-react';

export function ClientChatPage() {
  const userId = useAuthStore((s) => s.userId);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['client', 'profile'],
    queryFn: clientService.getProfile,
  });

  const coachUserId = profile?.coachUserId ?? null;
  const chat = useChat(coachUserId);

  if (isLoading) return <PageSkeleton />;

  if (!coachUserId) {
    return (
      <div>
        <PageHeader title="Messages" />
        <EmptyState icon={MessageSquare} title="Aucun coach assigné" description="Assignez un coach pour commencer à discuter" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Messages" description={`Discussion avec ${profile?.coachName || 'votre coach'}`} />
      <div className="h-[calc(100vh-13rem)] rounded-xl border border-border overflow-hidden bg-card">
        <ChatWindow
          messages={chat.messages}
          isLoading={chat.isLoading}
          onSend={chat.sendMessage}
          isSending={chat.isSending}
          currentUserId={userId}
        />
      </div>
    </div>
  );
}
