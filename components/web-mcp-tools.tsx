'use client'

import { useEffect } from 'react'
import { onlineBookingUrl } from '@/lib/restaurant-data'
import type { Locale } from '@/lib/i18n/config'

type ModelContextTool = {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  execute: (input: Record<string, unknown>) => Promise<Record<string, unknown>> | Record<string, unknown>
}

type ModelContextHost = {
  registerTool: (tool: ModelContextTool) => void
  unregisterTool?: (name: string) => void
}

function getModelContext(): ModelContextHost | null {
  if (typeof document === 'undefined') return null
  const doc = document as Document & { modelContext?: ModelContextHost }
  if (doc.modelContext?.registerTool) return doc.modelContext
  const nav = navigator as Navigator & { modelContext?: ModelContextHost }
  if (nav.modelContext?.registerTool) return nav.modelContext
  return null
}

function bookTableTool(locale: Locale): ModelContextTool {
  return {
    name: 'book_table_online',
    description:
      'Ouvre la réservation en ligne uReserve (créneau confirmé dans le système du restaurant). Canal recommandé.',
    inputSchema: {
      type: 'object',
      properties: {
        lang: {
          type: 'string',
          enum: ['fr', 'en', 'es', 'it', 'de', 'pt', 'ru', 'zh', 'sv', 'zgh'],
          description: 'Code langue uReserve (défaut fr)',
        },
        openBooking: {
          type: 'boolean',
          description: 'Si true, ouvre uReserve dans un nouvel onglet',
        },
      },
    },
    execute(input) {
      const lang = (input.lang as Locale | undefined) ?? locale
      const bookingUrl = onlineBookingUrl(lang)
      if (input.openBooking === true) {
        window.open(bookingUrl, '_blank', 'noopener,noreferrer')
      }
      return { bookingUrl }
    },
  }
}

export function WebMcpTools({ locale }: { locale: Locale }) {
  useEffect(() => {
    const ctx = getModelContext()
    if (!ctx) return

    ctx.registerTool(bookTableTool(locale))

    return () => {
      ctx.unregisterTool?.('book_table_online')
    }
  }, [locale])

  return null
}