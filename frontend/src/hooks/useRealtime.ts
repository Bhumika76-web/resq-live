import { useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import { useAuth } from './useAuth'
import type {
  ConnectionStatus,
  RealtimeEvent,
} from '../types/realtime'

export function useRealtime(
  onUpdate: (event?: RealtimeEvent) => void,
) {
  const { accessToken } = useAuth()

  const [status, setStatus] =
    useState<ConnectionStatus>('connecting')

  const callback = useRef(onUpdate)

  useEffect(() => {
    callback.current = onUpdate
  }, [onUpdate])

  useEffect(() => {
    if (!accessToken) return

    let active = true
    let updateTimer: number | undefined

    const protocol =
      window.location.protocol === 'https:'
        ? 'wss:'
        : 'ws:'

    function requestUpdate(event?: RealtimeEvent) {
      window.clearTimeout(updateTimer)

      updateTimer = window.setTimeout(() => {
        if (active) callback.current(event)
      }, 250)
    }

    const client = new Client({
      brokerURL: `${protocol}//${window.location.host}/ws`,

      connectHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },

      reconnectDelay: 5000,
      connectionTimeout: 10000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      onConnect: () => {
        if (!active) return

        setStatus('connected')

        client.subscribe('/user/queue/updates', message => {
          if (!active) return

          try {
            const event = JSON.parse(
              message.body,
            ) as RealtimeEvent

            requestUpdate(event)
          } catch {
            requestUpdate()
          }
        })

        requestUpdate()
      },

      onWebSocketClose: () => {
        if (active) setStatus('reconnecting')
      },

      onWebSocketError: () => {
        if (active) setStatus('offline')
      },

      onStompError: () => {
        if (active) setStatus('offline')
      },
    })

    client.activate()

    return () => {
      active = false
      window.clearTimeout(updateTimer)
      void client.deactivate()
    }
  }, [accessToken])

  return accessToken ? status : 'offline'
}