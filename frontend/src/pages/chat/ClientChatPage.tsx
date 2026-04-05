import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { clientService } from '@/services/client.service';
import { chatService } from '@/services/chat.service';
import { useChat } from '@/hooks/use-chat';
import { useAuthStore } from '@/stores/auth.store';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ChatWindow } from './ChatWindow';
import { ChatSidebar } from './ChatSidebar';
import { MessageSquare } from 'lucide-react';

export function ClientChatPage() {
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const userId = useAuthStore((s) => s.userId);

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['client', 'profile'],
    queryFn: clientService.getProfile,
  });

  const { data: chatContacts = [], isLoading: contactsLoading } = useQuery({
    queryKey: ['chat', 'contacts'],
    queryFn: chatService.getContacts,
  });

  const coachUserId = profile?.coachUserId ?? null;
  const coachName = profile?.coachName ?? null;

  // Build sidebar contacts from past chat contacts
  const contactsFromMessages = chatContacts.map((c) => ({
    id: c.id,
    name: `${c.firstName} ${c.lastName}`,
    firstName: c.firstName,
    lastName: c.lastName,
    lastMessage: c.lastMessage,
    lastMessageAt: c.lastMessageAt,
  }));

  // Merge current coach into contacts (even if no messages yet)
  const contacts = [...contactsFromMessages];
  if (coachUserId && coachName && !contacts.some((c) => c.id === coachUserId)) {
    const [firstName = '', lastName = ''] = coachName.split(' ');
    contacts.unshift({
      id: coachUserId,
      name: coachName,
      firstName,
      lastName,
      lastMessage: undefined,
      lastMessageAt: undefined,
    });
  }

  // Auto-select active coach or first contact
  const activeId = selectedUserId ?? coachUserId ?? (contacts.length > 0 ? contacts[0].id : null);
  const isSubscribedToSelected = !!coachUserId && activeId === coachUserId;

  const chat = useChat(activeId);

  if (profileLoading || contactsLoading) return <PageSkeleton />;

  if (contacts.length === 0 && !coachUserId) {
    return (
      <div>
        <PageHeader title="Messages" />
        <EmptyState
          icon={MessageSquare}
          title="Aucune conversation"
          description="Abonnez-vous à un coach pour commencer à discuter"
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Messages" description="Vos conversations avec les coachs" />
      <div className="flex h-[calc(100vh-13rem)] rounded-xl border border-border overflow-hidden bg-card">
        <ChatSidebar
          contacts={contacts}
          selectedId={activeId}
          onSelect={setSelectedUserId}
        />
        {activeId ? (
          <ChatWindow
            messages={chat.messages}
            isLoading={chat.isLoading}
            onSend={chat.sendMessage}
            isSending={chat.isSending}
            currentUserId={userId}
            disabled={!isSubscribedToSelected}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <EmptyState
              icon={MessageSquare}
              title="Sélectionnez une conversation"
              description="Choisissez un coach pour voir la discussion"
            />
          </div>
        )}
      </div>
    </div>
  );
}
