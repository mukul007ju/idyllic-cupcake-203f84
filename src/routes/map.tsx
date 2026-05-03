import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

export const Route = createFileRoute('/map')({
  component: MapPage,
})

const WMS_CONFIG = {
  geoserverUrl: 'https://geoserver22s.zgis.at/geoserver/ipsdi_st26/wms?',
  layer: 'ipsdi_st26:rupayan_sylhet_pro_wgs',
  centerLon: 91.87,
  centerLat: 24.89,
  zoom: 17,
}

type BasemapKey = 'streets' | 'satellite' | 'hybrid' | 'topo'

const BASEMAPS: Record<BasemapKey, { label: string; type: 'osm' | 'xyz'; url?: string; attributions?: string }> = {
  streets: {
    label: 'Streets',
    type: 'osm',
  },
  satellite: {
    label: 'Satellite',
    type: 'xyz',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attributions:
      'Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
  },
  hybrid: {
    label: 'Hybrid',
    type: 'xyz',
    url: 'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    attributions: 'Labels © Esri',
  },
  topo: {
    label: 'Topographic',
    type: 'xyz',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    attributions: 'Tiles © Esri',
  },
}

type FeatureInfo = {
  coordinate: [number, number]
  properties: Record<string, unknown> | null
  loading: boolean
  error: string | null
}

function MapPage() {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<unknown>(null)
  const [basemap, setBasemap] = useState<BasemapKey>('satellite')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<FeatureInfo | null>(null)

  useEffect(() => {
    let cancelled = false

    async function initMap() {
      if (!mapRef.current) return

      try {
        const ol = await import('ol')
        const TileLayer = (await import('ol/layer/Tile')).default
        const TileWMS = (await import('ol/source/TileWMS')).default
        const OSM = (await import('ol/source/OSM')).default
        const XYZ = (await import('ol/source/XYZ')).default
        const View = (await import('ol/View')).default
        const { fromLonLat } = await import('ol/proj')

        if (cancelled) return

        if (mapInstanceRef.current) {
          ;(mapInstanceRef.current as { setTarget: (t: undefined) => void }).setTarget(undefined)
        }

        const wmsSource = new TileWMS({
          url: WMS_CONFIG.geoserverUrl,
          params: {
            LAYERS: WMS_CONFIG.layer,
            TILED: true,
            FORMAT: 'image/png',
            TRANSPARENT: true,
          },
          serverType: 'geoserver',
          crossOrigin: 'anonymous',
        })

        const baseDef = BASEMAPS[basemap]
        const baseSource =
          baseDef.type === 'osm'
            ? new OSM()
            : new XYZ({
                url: baseDef.url!,
                attributions: baseDef.attributions,
                crossOrigin: 'anonymous',
                maxZoom: 19,
              })

        const layers: unknown[] = []

        // Hybrid stacks Esri labels on top of the satellite imagery
        if (basemap === 'hybrid') {
          const satSource = new XYZ({
            url: BASEMAPS.satellite.url!,
            attributions: BASEMAPS.satellite.attributions,
            crossOrigin: 'anonymous',
            maxZoom: 19,
          })
          layers.push(new TileLayer({ source: satSource }))
        }

        layers.push(new TileLayer({ source: baseSource }))
        layers.push(new TileLayer({ source: wmsSource, opacity: 0.85 }))

        const map = new ol.Map({
          target: mapRef.current,
          layers: layers as never[],
          view: new View({
            center: fromLonLat([WMS_CONFIG.centerLon, WMS_CONFIG.centerLat]),
            zoom: WMS_CONFIG.zoom,
            maxZoom: 22,
          }),
        })

        mapInstanceRef.current = map
        setError(null)

        map.on('singleclick', async (evt) => {
          const view = map.getView()
          const resolution = view.getResolution()
          const projection = view.getProjection()
          if (!resolution || !projection) return

          const url = (wmsSource as {
            getFeatureInfoUrl: (
              c: number[],
              r: number,
              p: unknown,
              params: Record<string, string>,
            ) => string | undefined
          }).getFeatureInfoUrl(evt.coordinate, resolution, projection, {
            INFO_FORMAT: 'application/json',
            FEATURE_COUNT: '5',
          })

          if (!url) return

          setInfo({
            coordinate: [evt.coordinate[0], evt.coordinate[1]],
            properties: null,
            loading: true,
            error: null,
          })

          try {
            const res = await fetch(url)
            if (!res.ok) throw new Error(`HTTP ${res.status}`)
            const data = await res.json()
            const feature = data?.features?.[0]
            setInfo({
              coordinate: [evt.coordinate[0], evt.coordinate[1]],
              properties: feature?.properties ?? {},
              loading: false,
              error: null,
            })
          } catch (e) {
            setInfo({
              coordinate: [evt.coordinate[0], evt.coordinate[1]],
              properties: null,
              loading: false,
              error: 'Could not load feature info: ' + String(e),
            })
          }
        })

        ;(map.getTargetElement() as HTMLElement).style.cursor = 'crosshair'
      } catch (e) {
        if (!cancelled) setError('Failed to load map: ' + String(e))
      }
    }

    initMap()

    return () => {
      cancelled = true
      if (mapInstanceRef.current) {
        ;(mapInstanceRef.current as { setTarget: (t: undefined) => void }).setTarget(undefined)
        mapInstanceRef.current = null
      }
    }
  }, [basemap])

  return (
    <div className="flex flex-col h-[calc(100vh-56px)] bg-gray-50">
      <div className="flex-1 relative">
        {error && (
          <div className="absolute inset-x-4 top-4 z-20 bg-red-50 border border-red-300 text-red-700 rounded-lg px-4 py-3 text-sm shadow">
            {error}
          </div>
        )}

        <div ref={mapRef} className="w-full h-full" />

        {/* Basemap switcher */}
        <div className="absolute top-4 right-4 z-10 bg-white/95 backdrop-blur rounded-lg shadow-lg border border-gray-200 p-1 flex gap-1">
          {(Object.keys(BASEMAPS) as BasemapKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setBasemap(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                basemap === key
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {BASEMAPS[key].label}
            </button>
          ))}
        </div>

        {/* Click hint */}
        <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur rounded-lg shadow border border-gray-200 px-3 py-2 text-xs text-gray-700">
          Click any feature to identify
        </div>

        {/* Identify panel */}
        {info && (
          <div className="absolute bottom-6 left-6 z-10 w-80 max-h-[60vh] bg-white rounded-xl shadow-xl border border-gray-200 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b bg-gray-50">
              <h3 className="text-sm font-semibold text-gray-800">Feature Info</h3>
              <button
                onClick={() => setInfo(null)}
                className="text-gray-400 hover:text-gray-700 text-lg leading-none"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="overflow-y-auto p-4 text-sm">
              {info.loading && <div className="text-gray-500">Loading…</div>}
              {info.error && <div className="text-red-600">{info.error}</div>}
              {!info.loading && !info.error && info.properties && (
                Object.keys(info.properties).length === 0 ? (
                  <div className="text-gray-500 italic">No feature at this location.</div>
                ) : (
                  <dl className="grid grid-cols-1 gap-2">
                    {Object.entries(info.properties).map(([k, v]) => (
                      <div
                        key={k}
                        className="flex flex-col gap-0.5 border-b border-gray-100 pb-1.5 last:border-0"
                      >
                        <dt className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">
                          {k}
                        </dt>
                        <dd className="text-sm text-gray-900 break-words">
                          {v === null || v === undefined || v === ''
                            ? <span className="text-gray-400">—</span>
                            : String(v)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
