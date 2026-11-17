import { siteUrl } from '@/lib/seo'

/** OpenAPI minimal pour agents : réservation en ligne (uReserve). */
export function buildAgentToolsOpenApi(): Record<string, unknown> {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Tifinagh Montmartre — actions agent',
      version: '1.1.0',
      description:
        'Outils côté client pour ouvrir la réservation en ligne uReserve (confirmation enregistrée).',
    },
    servers: [{ url: siteUrl }],
    paths: {
      '/agent/online-booking-url': {
        get: {
          operationId: 'getOnlineBookingUrl',
          summary: 'URL uReserve (réservation en ligne confirmée)',
          parameters: [
            {
              name: 'lang',
              in: 'query',
              schema: { type: 'string', enum: ['fr', 'en', 'es', 'it', 'de', 'pt', 'ru', 'zh'] },
            },
          ],
          responses: {
            '200': {
              description: 'URL de réservation uReserve',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['bookingUrl'],
                    properties: { bookingUrl: { type: 'string', format: 'uri' } },
                  },
                },
              },
            },
          },
        },
      },
    },
  }
}