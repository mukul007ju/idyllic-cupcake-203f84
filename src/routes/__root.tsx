import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'GeoServer Map Viewer' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <nav className="bg-gray-900 text-white px-6 h-14 flex items-center shadow-md">
          <span className="font-bold text-lg tracking-tight">GeoServer Map Viewer</span>
        </nav>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
