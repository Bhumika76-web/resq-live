import type {
  ConnectionStatus,
} from '../../types/realtime'

import '../../styles/realtime.css'

const labels: Record<ConnectionStatus, string> = {
  connected: 'Live connection',
  connecting: 'Connecting',
  reconnecting: 'Reconnecting',
  offline: 'Offline',
}

export default function LiveConnection({
  status,
}: {
  status: ConnectionStatus
}) {
  return (
    <span
      className={`live-connection live-${status}`}
      role="status"
    >
      <span className="live-dot" aria-hidden="true" />
      {labels[status]}
    </span>
  )
}