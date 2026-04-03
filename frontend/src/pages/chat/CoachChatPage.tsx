import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { coachService } from '@/services/coach.service';
import { useChat } from '@/hooks/use-chat';
import { useAuthStore } from '@/stores/auth.store';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ChatWindow } from './ChatWindow';
import { ChatSidebar } from './ChatSidebar';
import { MessageSquare } from 'lucide-react';

export function CoachChatPage() {
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const userId = useAuthStore((s) => s.userId);

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ['coach', 'clients'],
    queryFn: coachService.getClients,
  });

  const contacts = clients.map((c) => ({
    id: c.userId,
    name: `${c.firstName} ${c.lastName}`,
    firstName: c.firstName,
    lastName: c.lastName,
  }));

  const chat = useChat(selectedUserId);

  if (isLoading) return <PageSkeleton />;

  return (
    <div>
      <PageHeader title="Messages" description="Discutez avec vos clients" />
      <div className="flex h-[calc(100vh-13rem)] rounded-xl border border-border overflow-hidden bg-card">
        <ChatSidebar
          contacts={contacts}
          selectedId={selectedUserId}
          onSelect={setSelectedUserId}
        />
        {selectedUserId ? (
          <ChatWindow
            messages={chat.messages}
            isLoading={chat.isLoading}
            onSend={chat.sendMessage}
            isSending={chat.isSending}
            currentUserId={userId}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <EmptyState icon={MessageSquare} title="Sélectionnez une conversation" description="Choisissez un client pour commencer à discuter" />
          </div>
        )}
      </div>
    </div>
  );
}
