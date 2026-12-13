import { routes, type VercelConfig } from '@vercel/config/v1'

// Public origin of the API, set in the Vercel project; read when Vercel builds
const apiOrigin = process.env.API_ORIGIN?.replace(/\/+$/, '')
if (!apiOrigin) throw new Error('API_ORIGIN is not set')

export const config: VercelConfig = {
  rewrites: [
    routes.rewrite('/api/(.*)', `${apiOrigin}/api/$1`),
    routes.rewrite('/media/colima-public/(.*)', `${apiOrigin}/media/colima-public/$1`),
    routes.rewrite('/(.*)', '/index.html'),
  ],
}
