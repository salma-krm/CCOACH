# Chat en temps reel avec WebSocket (STOMP + SockJS)

## Architecture

```
Client (React) ──REST POST──> ChatController ──save──> Database
                                    │
                                    ├── SimpMessagingTemplate.convertAndSendToUser()
                                    │
Client (React) <──STOMP/WS──── /user/{userId}/queue/messages
       │
useWebSocket Hook ──> useChat Hook ──> ChatWindow (re-render)
```

- **Protocole** : STOMP over WebSocket avec fallback SockJS
- **Auth** : JWT token valide dans le header `Authorization` au moment du CONNECT
- **Destination privee** : `/user/{userId}/queue/messages` (chaque user recoit uniquement ses messages)

---

## Fichiers Backend (Spring Boot / Java)

### 1. `src/main/java/com/guidegym/config/WebSocketConfig.java`
Configuration WebSocket + STOMP :
- Active le message broker avec `@EnableWebSocketMessageBroker`
- Prefixes broker : `/topic`, `/queue`
- Prefix application : `/app`
- Endpoint STOMP : `/ws` avec fallback SockJS
- Injecte `WebSocketAuthInterceptor` dans le channel inbound
- `setAllowedOriginPatterns("*")` pour autoriser toutes les origines

### 2. `src/main/java/com/guidegym/websocket/WebSocketAuthInterceptor.java`
Intercepteur d'authentification WebSocket :
- Implemente `ChannelInterceptor` (methode `preSend`)
- Intercepte les frames STOMP de type `CONNECT`
- Extrait le JWT du header `Authorization`
- Valide le token via `JwtService`
- Charge le user via `CustomUserDetailsService`
- Cree un `UsernamePasswordAuthenticationToken` avec le user ID comme principal
- Permet le routage des messages prives vers `/user/{userId}/queue/...`

### 3. `src/main/java/com/guidegym/controller/ChatController.java`
Endpoints REST + WebSocket :

| Methode | Endpoint | Description |
|---------|----------|-------------|
| `POST` | `/api/chat/send` | Envoyer un message (REST) + broadcast WebSocket |
| `GET` | `/api/chat/conversation/{otherUserId}` | Historique de conversation |
| `POST` | `/api/chat/read/{senderId}` | Marquer les messages comme lus |
| `GET` | `/api/chat/unread-count` | Nombre de messages non lus |
| `GET` | `/api/chat/contacts` | Liste des contacts avec dernier message |
| `@MessageMapping("/chat.send")` | WebSocket STOMP | Handler de message en temps reel |

- Utilise `SimpMessagingTemplate` pour envoyer les messages en temps reel vers `/user/{receiverId}/queue/messages`

### 4. `src/main/java/com/guidegym/service/ChatService.java`
Logique metier du chat :
- `sendMessage()` : cree et sauvegarde un message, valide la relation coach-client
- `getConversation()` : recupere l'historique bidirectionnel entre deux users
- `markAsRead()` : met a jour le statut de lecture des messages
- `getUnreadCount()` : compte les messages non lus
- `getChatContacts()` : retourne la liste des contacts avec info du dernier message
- `validateCoachClientRelationship()` : verifie que le client a un abonnement actif avec le coach

### 5. `src/main/java/com/guidegym/entity/Message.java`
Entite JPA (table `messages`) :
- `id` : identifiant (herite de BaseEntity)
- `sender` : relation `@ManyToOne` vers User
- `receiver` : relation `@ManyToOne` vers User
- `content` : contenu du message (texte)
- `isRead` : boolean, defaut `false`
- `createdAt` / `updatedAt` : timestamps (herites de BaseEntity)

### 6. `src/main/java/com/guidegym/repository/MessageRepository.java`
Requetes JPA pour les messages :
- `findConversationBetweenUsers()` : conversation bidirectionnelle, ordonnee par date
- `findByReceiverIdAndIsReadFalse()` : messages non lus d'un user
- `findByReceiverIdAndSenderIdAndIsReadFalse()` : messages non lus d'un expediteur specifique
- `countByReceiverIdAndIsReadFalse()` : compteur de messages non lus
- `findChatContactIds()` : IDs distincts des contacts (bidirectionnel)
- `findLastMessageBetween()` : dernier message entre deux users

### 7. `src/main/java/com/guidegym/dto/request/SendMessageRequest.java`
DTO requete :
- `receiverId` (Long, `@NotNull`)
- `content` (String, `@NotBlank`)

### 8. `src/main/java/com/guidegym/dto/response/MessageResponse.java`
DTO reponse :
- `id`, `senderId`, `senderName`, `receiverId`, `receiverName`, `content`, `isRead`, `createdAt`

---

## Fichiers Frontend (React / TypeScript)

### 1. `frontend/src/pages/chat/CoachChatPage.tsx`
Page chat cote coach :
- Charge la liste des clients du coach via `coachService.getClients`
- Utilise le hook `useChat` pour la gestion des messages
- Affiche `ChatSidebar` (liste des clients) + `ChatWindow` (conversation)
- Layout responsive en split-view
- Etat vide quand aucun client n'est selectionne

### 2. `frontend/src/pages/chat/ClientChatPage.tsx`
Page chat cote client :
- Charge le profil client et les infos du coach actuel via `clientService.getProfile`
- Charge l'historique des contacts via `chatService.getContacts`
- Fusionne le coach actuel dans les contacts meme si aucun message n'a ete envoye
- Selection auto du coach actif ou du premier contact
- Desactive l'input si le client n'est pas abonne au coach selectionne
- Message d'avertissement : "Abonnez-vous a un coach pour envoyer des messages"

### 3. `frontend/src/pages/chat/ChatSidebar.tsx`
Composant sidebar des contacts :
- Liste des contacts avec avatars (initiales en fallback)
- Recherche/filtre des contacts
- Apercu du dernier message sous le nom du contact
- Mise en surbrillance du contact selectionne
- Zone scrollable

### 4. `frontend/src/pages/chat/ChatWindow.tsx`
Composant principal d'affichage des messages :
- Bulles de messages stylisees differemment (expediteur = couleur primaire, destinataire = muted)
- Auto-scroll vers le bas a chaque nouveau message
- Timestamps formates sur chaque message
- Input avec champ texte + bouton envoyer
- Raccourci clavier : Enter pour envoyer, Shift+Enter pour nouvelle ligne
- Skeleton de chargement pendant le fetch
- Peut desactiver l'input (clients non abonnes)

### 5. `frontend/src/hooks/use-websocket.ts`
Hook de connexion WebSocket/STOMP :
- Utilise `SockJS` comme transport avec fallback
- Client STOMP via `@stomp/stompjs`
- Auth JWT via Bearer token dans les headers de connexion
- S'abonne a `/user/queue/messages` pour les messages prives
- Reconnexion automatique avec delai de 5 secondes
- Heartbeat configure a 10 secondes (in/out)
- Parsing des messages JSON
- Nettoyage a la destruction du composant

### 6. `frontend/src/hooks/use-chat.ts`
Hook de gestion du chat :
- Charge l'historique de conversation via React Query
- Gere les messages en temps reel du WebSocket
- Combine historique + messages temps reel avec deduplication
- Charge et met en cache le compteur de messages non lus (refetch toutes les 30s)
- Marque automatiquement les messages comme lus a l'ouverture de la conversation
- `useMutation` pour l'envoi de messages
- Expose : `messages[]`, `isLoading`, `sendMessage()`, `isSending`

### 7. `frontend/src/services/chat.service.ts`
Service API pour le chat :
- `sendMessage(data)` : POST `/chat/send`
- `getConversation(otherUserId)` : GET `/chat/conversation/{otherUserId}`
- `markAsRead(senderId)` : POST `/chat/read/{senderId}`
- `getUnreadCount()` : GET `/chat/unread-count`
- `getContacts()` : GET `/chat/contacts`

### 8. `frontend/src/stores/chat.store.ts`
Store global Zustand :
- `unreadCount` : nombre de messages non lus
- `setUnreadCount(count)` : setter
- `incrementUnread()` : incremente de 1
- `decrementUnread(by?)` : decremente (defaut 1)

### 9. `frontend/src/types/index.ts` (interfaces chat)
Types TypeScript :
- `SendMessageRequest` : `{ receiverId: number, content: string }`
- `MessageResponse` : `{ id, senderId, senderName, receiverId, receiverName, content, isRead, createdAt }`

---

## Flux d'un message

1. Le client tape un message et clique "Envoyer"
2. `useChat.sendMessage()` appelle `chatService.sendMessage()` (REST POST `/api/chat/send`)
3. `ChatController.sendMessage()` appelle `ChatService.sendMessage()` qui sauvegarde en DB
4. `ChatController` utilise `SimpMessagingTemplate.convertAndSendToUser()` pour envoyer le message via WebSocket vers `/user/{receiverId}/queue/messages`
5. Le destinataire recoit le message via `useWebSocket` (abonne a `/user/queue/messages`)
6. Le callback `onMessage` dans `useChat` ajoute le message a la liste locale
7. `ChatWindow` re-render et affiche le nouveau message avec auto-scroll

## Securite

- JWT valide obligatoire pour la connexion WebSocket (verifie dans `WebSocketAuthInterceptor`)
- Le user ID est utilise comme identifiant STOMP pour le routage prive
- Validation de la relation coach-client dans la couche service (seuls les clients abonnes peuvent envoyer des messages)
- Authentification requise sur tous les endpoints REST (`@AuthenticationPrincipal`)
