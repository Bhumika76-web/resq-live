export type ConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'offline'

export interface RealtimeEvent {
  eventId: string
  type: string
  occurredAt: string
}