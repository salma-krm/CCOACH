import { useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn, getInitials } from '@/lib/utils';
import { Search } from 'lucide-react';

interface Contact {
  id: number;
  name: string;
  firstName: string;
  lastName: string;
  lastMessage?: string;
  lastMessageAt?: string;
}

interface ChatSidebarProps {
  contacts: Contact[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}

export function ChatSidebar({ contacts, selectedId, onSelect }: ChatSidebarProps) {
  const [search, setSearch] = useState('');
  const filtered = contacts.filter((c) =>
    !search || c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-64 border-r border-border flex flex-col shrink-0 min-h-0 overflow-hidden">
      <div className="p-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-9"
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        {filtered.map((contact) => (
          <button
            key={contact.id}
            onClick={() => onSelect(contact.id)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-muted/30',
              selectedId === contact.id && 'bg-primary/10'
            )}
          >
            <Avatar className="h-9 w-9 shrink-0">
              <AvatarFallback className="bg-primary/20 text-primary text-xs">
                {getInitials(contact.firstName, contact.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <span className={cn('text-sm font-medium truncate block', selectedId === contact.id && 'text-primary')}>
                {contact.name}
              </span>
              {contact.lastMessage && (
                <p className="text-xs text-muted-foreground truncate">{contact.lastMessage}</p>
              )}
            </div>
          </button>
        ))}
      </ScrollArea>
    </div>
  );
}
