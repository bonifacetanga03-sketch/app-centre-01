/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary
} from '@vis.gl/react-google-maps';
import { CameroonRibbon } from '../components/CameroonRibbon.tsx';
import { CameroonCentersLogo } from '../components/CameroonCentersLogo.tsx';
import {
  DOUALA_CENTRES,
  type DoualaCentreInfo,
  filterDoualaCentres
} from '../utils/civilRegistry.ts';

const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

interface LatLngLiteral {
  lat: number;
  lng: number;
}

interface PolylineHandle {
  setOptions: (opts: { strokeColor?: string; strokeOpacity?: number; strokeWeight?: number }) => void;
  setMap: (map: unknown) => void;
}

interface PlaceApiResult {
  id?: string;
  displayName?: string;
  formattedAddress?: string;
  location?: { lat: (() => number) | number; lng: (() => number) | number } | null;
  rating?: number | null;
  nationalPhoneNumber?: string | null;
  googleMapsURI?: string | null;
  regularOpeningHours?: { weekdayDescriptions?: string[] } | null;
}

// Approximate viewport center for Douala, Cameroon (used solely to initialize map camera)
const DOUALA_CENTER: LatLngLiteral = { lat: 4.0511, lng: 9.7679 };

type CategoryKey = 'mairies' | 'maternites' | 'justice';

interface DoualaPlaceItem {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: LatLngLiteral;
  rating?: number | null;
  phoneNumber?: string | null;
  googleMapsURI?: string | null;
  weekdayDescriptions?: string[];
}

interface RouteSummary {
  destinationName: string;
  distanceKm: string;
  durationMins: number;
  fromGps: boolean;
}

export interface MapFocusRequest {
  query: string;
  label: string;
  nonce: number;
}

interface DoualaMapViewProps {
  selectedCentre: DoualaCentreInfo;
  onSelectCentre: (centre: DoualaCentreInfo) => void;
  mapFocusQuery: MapFocusRequest | null;
  onNavigate: (view: string) => void;
  onShowToast: (message: string, icon?: string) => void;
}

const CATEGORY_QUERIES: Record<CategoryKey, { label: string; icon: string; query: string }> = {
  mairies: {
    label: 'Mairies',
    icon: 'account_balance',
    query: "Mairie d'arrondissement Douala Cameroun"
  },
  maternites: {
    label: 'Maternités',
    icon: 'local_hospital',
    query: 'Hôpital Maternité Douala Cameroun'
  },
  justice: {
    label: 'Tribunaux',
    icon: 'gavel',
    query: 'Tribunal de Première Instance Douala Cameroun'
  }
};

const ARRD_FILTERS = [
  { id: 'tous', label: `Tous (${DOUALA_CENTRES.length})` },
  { id: 'dla1', label: 'Douala 1er' },
  { id: 'dla2', label: 'Douala 2e' },
  { id: 'dla3', label: 'Douala 3e' },
  { id: 'dla4', label: 'Douala 4e' },
  { id: 'dla5', label: 'Douala 5e' },
  { id: 'dla6', label: 'Douala 6e' },
  { id: 'bunec', label: 'BUNEC' }
];

function isQuotaError(err: unknown): boolean {
  const msg =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'object' && err !== null
        ? JSON.stringify(err)
        : String(err);
  return (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('QuotaExceededError')
  );
}

interface PlaceMarkerProps {
  place: DoualaPlaceItem;
  category: CategoryKey;
  isSelected: boolean;
  onSelect: (place: DoualaPlaceItem) => void;
  onCloseInfo: () => void;
  onCalculateRoute: (place: DoualaPlaceItem) => void;
}

function PlaceMarkerWithInfoWindow({
  place,
  category,
  isSelected,
  onSelect,
  onCloseInfo,
  onCalculateRoute
}: PlaceMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const pinPalette =
    category === 'mairies'
      ? { background: '#007A3D', borderColor: '#00562B', glyphColor: '#FCD116' }
      : category === 'maternites'
        ? { background: '#CE1126', borderColor: '#910918', glyphColor: '#FFFFFF' }
        : { background: '#3755c3', borderColor: '#00217a', glyphColor: '#FFFFFF' };

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={place.location}
        title={place.displayName}
        onClick={() => onSelect(place)}
      >
        <Pin
          background={pinPalette.background}
          borderColor={pinPalette.borderColor}
          glyphColor={pinPalette.glyphColor}
          scale={isSelected ? 1.25 : 1}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={onCloseInfo}>
          <div className="p-1 text-[#0d1c2f] space-y-1.5">
            <h4 className="font-serif font-bold text-xs text-[#000f22] leading-snug">
              {place.displayName}
            </h4>
            <p className="text-[11px] text-[#43474d] leading-snug">{place.formattedAddress}</p>
            {place.phoneNumber && (
              <p className="text-[11px] font-medium text-[#007A3D]">{place.phoneNumber}</p>
            )}
            <div className="flex items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onCalculateRoute(place)}
                className="px-2.5 py-1.5 rounded-lg bg-[#000f22] text-white text-[11px] font-semibold hover:bg-[#3755c3] transition-colors"
              >
                Itinéraire
              </button>
              {place.googleMapsURI && (
                <a
                  href={place.googleMapsURI}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 rounded-lg bg-[#eff4ff] text-[#3755c3] text-[11px] font-semibold hover:bg-[#dde9ff] transition-colors"
                >
                  Google Maps
                </a>
              )}
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface DoualaMapContentProps {
  selectedCentre: DoualaCentreInfo;
  onSelectCentre: (centre: DoualaCentreInfo) => void;
  mapFocusQuery: MapFocusRequest | null;
  onNavigate: (view: string) => void;
  onShowToast: (message: string, icon?: string) => void;
}

function DoualaMapContent({
  selectedCentre,
  onSelectCentre,
  mapFocusQuery,
  onNavigate,
  onShowToast
}: DoualaMapContentProps) {
  const map = useMap();
  const loadingStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');
  const coreLib = useMapsLibrary('core');

  const [category, setCategory] = useState<CategoryKey>('mairies');
  const [searchQuery, setSearchQuery] = useState('');
  const [places, setPlaces] = useState<DoualaPlaceItem[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<DoualaPlaceItem | null>(null);
  const [focusedLabel, setFocusedLabel] = useState<string | null>(null);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);

  // Douala official directory filter state
  const [directoryArrd, setDirectoryArrd] = useState<string>('tous');
  const [directoryQuery, setDirectoryQuery] = useState<string>('');
  const [directoryExpanded, setDirectoryExpanded] = useState<boolean>(true);

  // Route & user-consented geolocation state
  const [userLocation, setUserLocation] = useState<LatLngLiteral | null>(null);
  const [gpsEnabled, setGpsEnabled] = useState(false);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const polylinesRef = useRef<PolylineHandle[]>([]);
  const mapSectionRef = useRef<HTMLDivElement | null>(null);
  const lastHandledNonceRef = useRef<number | null>(null);

  const clearPolylines = useCallback(() => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearPolylines();
    };
  }, [clearPolylines]);

  const executePlacesSearch = useCallback(
    async (textQuery: string, autoFocusFirst = false, focusTitle?: string) => {
      if (!placesLib || !textQuery.trim()) return;
      setLoadingPlaces(true);
      setPlacesError(null);
      setSelectedPlace(null);
      setFocusedLabel(focusTitle ?? null);
      clearPolylines();
      setRouteSummary(null);

      try {
        const PlaceClass = placesLib.Place as unknown as {
          searchByText: (req: Record<string, unknown>) => Promise<{ places?: PlaceApiResult[] }>;
        };

        const response = await PlaceClass.searchByText({
          textQuery,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'regularOpeningHours',
            'nationalPhoneNumber',
            'googleMapsURI'
          ],
          locationBias: { center: DOUALA_CENTER, radius: 25000 },
          language: 'fr',
          region: 'CM',
          maxResultCount: 8
        });

        const rawPlaces = Array.isArray(response?.places) ? response.places : [];
        const mapped: DoualaPlaceItem[] = rawPlaces
          .filter((p) => Boolean(p.location))
          .map((p) => {
            const loc = p.location!;
            return {
              id: p.id || `place-${Math.random().toString(36).slice(2)}`,
              displayName: p.displayName || 'Centre à Douala',
              formattedAddress: p.formattedAddress || 'Douala, Cameroun',
              location: {
                lat: typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat),
                lng: typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng)
              },
              rating: p.rating ?? null,
              phoneNumber: p.nationalPhoneNumber ?? null,
              googleMapsURI: p.googleMapsURI ?? null,
              weekdayDescriptions: p.regularOpeningHours?.weekdayDescriptions ?? []
            };
          });

        setPlaces(mapped);

        if (mapped.length > 0 && map) {
          if (autoFocusFirst) {
            setSelectedPlace(mapped[0]);
            map.panTo(mapped[0].location);
            map.setZoom(15);
          } else if (coreLib) {
            const bounds = new coreLib.LatLngBounds();
            mapped.forEach((item) => bounds.extend(item.location));
            map.fitBounds(bounds);
          }
        }
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setPlaces([]);
        setPlacesError('Impossible de charger les établissements via Google Places pour le moment.');
      } finally {
        setLoadingPlaces(false);
      }
    },
    [placesLib, map, coreLib, clearPolylines]
  );

  // Trigger search when external focus request arrives or when Places loads
  useEffect(() => {
    if (!placesLib) return;
    if (mapFocusQuery && mapFocusQuery.nonce !== lastHandledNonceRef.current) {
      lastHandledNonceRef.current = mapFocusQuery.nonce;
      setCategory('mairies');
      setSearchQuery(mapFocusQuery.label);
      void executePlacesSearch(mapFocusQuery.query, true, mapFocusQuery.label);
      return;
    }
    const targetQuery = CATEGORY_QUERIES[category].query;
    void executePlacesSearch(targetQuery, false);
  }, [placesLib, category, mapFocusQuery, executePlacesSearch]);

  const handleLocateDirectoryCentre = (centre: DoualaCentreInfo) => {
    onSelectCentre(centre);
    setCategory('mairies');
    setSearchQuery(centre.name);
    void executePlacesSearch(centre.mapsQuery, true, centre.name);
    mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onShowToast(`Localisation Google Maps de : ${centre.name}`, 'location_on');
  };

  const handleChooseDirectoryCentre = (centre: DoualaCentreInfo) => {
    onSelectCentre(centre);
    onShowToast(`Centre sélectionné : ${centre.name}`, 'check_circle');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      void executePlacesSearch(CATEGORY_QUERIES[category].query, false);
      return;
    }
    const scopedQuery = searchQuery.toLowerCase().includes('douala')
      ? searchQuery
      : `${searchQuery} Douala Cameroun`;
    void executePlacesSearch(scopedQuery, false);
  };

  const handleToggleGps = () => {
    if (gpsEnabled) {
      setGpsEnabled(false);
      setUserLocation(null);
      onShowToast('Localisation GPS désactivée.', 'location_off');
      return;
    }

    if (!navigator.geolocation) {
      onShowToast('Géolocalisation non supportée par ce navigateur.', 'error');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        setGpsEnabled(true);
        if (map) {
          map.panTo(coords);
        }
        onShowToast('Position GPS activée pour vos itinéraires à Douala.', 'my_location');
      },
      () => {
        onShowToast('Accès GPS refusé. L\'itinéraire partira du centre de Douala.', 'info');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleCalculateRoute = async (destinationPlace: DoualaPlaceItem) => {
    if (!routesLib || !map) {
      setRouteError('Le service d\'itinéraires Google Maps n\'est pas encore prêt.');
      return;
    }

    clearPolylines();
    setRouteSummary(null);
    setRouteError(null);
    setRouteLoading(true);
    setSelectedPlace(destinationPlace);

    const originCoords = userLocation ?? DOUALA_CENTER;

    try {
      const RouteClass = routesLib.Route as unknown as {
        computeRoutes: (req: Record<string, unknown>) => Promise<{
          routes?: Array<{
            createPolylines?: () => PolylineHandle[];
            distanceMeters?: number;
            durationMillis?: number;
            viewport?: { getNorthEast: () => unknown; getSouthWest: () => unknown };
          }>;
        }>;
      };

      const { routes } = await RouteClass.computeRoutes({
        origin: originCoords,
        destination: destinationPlace.location,
        travelMode: 'DRIVING',
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport']
      });

      const primaryRoute = routes?.[0];
      if (!primaryRoute) {
        setRouteError('Aucun itinéraire routier trouvé vers ce centre.');
        setRouteLoading(false);
        return;
      }

      if (typeof primaryRoute.createPolylines === 'function') {
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline) => {
          polyline.setOptions({
            strokeColor: '#007A3D',
            strokeOpacity: 0.9,
            strokeWeight: 5
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;
      }

      if (primaryRoute.viewport) {
        map.fitBounds(primaryRoute.viewport);
      }

      setRouteSummary({
        destinationName: destinationPlace.displayName,
        distanceKm: ((primaryRoute.distanceMeters ?? 0) / 1000).toFixed(1),
        durationMins: Math.max(1, Math.round((primaryRoute.durationMillis ?? 0) / 60000)),
        fromGps: Boolean(userLocation)
      });
    } catch (err) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setRouteError('Impossible de calculer l\'itinéraire routier pour le moment.');
    } finally {
      setRouteLoading(false);
    }
  };

  const directoryCentres = filterDoualaCentres(directoryArrd, directoryQuery);

  if (loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="rounded-2xl bg-white p-5 border border-[#dde9ff] text-center space-y-2 shadow-sm">
        <span className="material-symbols-outlined text-[32px] text-[#ba1a1a]">map</span>
        <p className="font-serif font-bold text-sm text-[#000f22]">
          Carte Google Maps indisponible
        </p>
        <p className="text-xs text-[#43474d]">
          Vérifiez la clé API Google Maps Platform ou le quota journalier du projet.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-4">
      {/* 1. Active Chosen Center Summary Card */}
      <section
        aria-label="Centre d'état civil sélectionné à Douala"
        className="rounded-2xl bg-[#0a2540] text-white p-4 shadow-sm space-y-3"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#FCD116] block">
              Votre centre actif pour déclarations &amp; retraits
            </span>
            <h3 className="font-serif font-bold text-sm sm:text-base text-white mt-0.5 leading-snug">
              {selectedCentre.name}
            </h3>
            <p className="text-[11px] text-[#b0c8eb] mt-0.5">
              {selectedCentre.arrondissementLabel} · {selectedCentre.quartiers}
            </p>
          </div>
          <span className="material-symbols-outlined text-[22px] text-[#FCD116] shrink-0">
            verified
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleLocateDirectoryCentre(selectedCentre)}
            className="min-h-[42px] px-3 rounded-xl bg-white/15 hover:bg-white/20 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <span className="material-symbols-outlined text-[17px] text-[#FCD116]">location_on</span>
            <span>Localiser sur Maps</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('demande')}
            className="min-h-[42px] px-3 rounded-xl bg-[#007A3D] hover:bg-[#006633] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <span className="material-symbols-outlined text-[17px]">note_add</span>
            <span>Déclarer / Retirer ici</span>
          </button>
        </div>
      </section>

      {/* 2. Choix du Centre — Tous les centres d'état civil de Douala */}
      <section className="rounded-2xl bg-white border border-[#dde9ff] shadow-sm overflow-hidden">
        <div className="p-3.5 border-b border-[#eff4ff] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-serif font-bold text-sm text-[#000f22]">
              Choix du Centre • Tous les centres de Douala ({DOUALA_CENTRES.length})
            </h3>
            <p className="text-[11px] text-[#43474d]">
              Sélectionnez votre mairie ou centre spécial pour répertorier et retirer vos actes
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDirectoryExpanded((prev) => !prev)}
            aria-expanded={directoryExpanded}
            className="px-2.5 py-1.5 rounded-lg bg-[#eff4ff] hover:bg-[#dde9ff] text-[#0a2540] text-[11px] font-bold shrink-0"
          >
            {directoryExpanded ? 'Réduire' : 'Afficher'}
          </button>
        </div>

        {directoryExpanded && (
          <div className="p-3.5 space-y-3">
            {/* Arrondissement filter tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {ARRD_FILTERS.map((arrd) => {
                const active = directoryArrd === arrd.id;
                return (
                  <button
                    key={arrd.id}
                    type="button"
                    onClick={() => setDirectoryArrd(arrd.id)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors border ${
                      active
                        ? 'bg-[#0a2540] text-white border-[#0a2540]'
                        : 'bg-[#eff4ff] text-[#0d1c2f] border-[#dde9ff] hover:bg-[#dde9ff]'
                    }`}
                  >
                    {arrd.label}
                  </button>
                );
              })}
            </div>

            {/* Directory search */}
            <div className="relative">
              <span className="material-symbols-outlined text-[17px] text-[#74777e] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                search
              </span>
              <input
                type="text"
                aria-label="Filtrer la liste des centres de Douala"
                value={directoryQuery}
                onChange={(e) => setDirectoryQuery(e.target.value)}
                placeholder="Filtrer par quartier ou nom (Akwa, Logbaba, Bonabéri, Kotto...)"
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#f8f9ff] border border-[#dde9ff] text-xs text-[#000f22] focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
              />
            </div>

            {/* Directory items */}
            <div className="max-h-[290px] overflow-y-auto space-y-2 pr-0.5">
              {directoryCentres.length === 0 ? (
                <p className="text-center text-xs text-[#43474d] py-4">
                  Aucun centre ne correspond à ce filtre à Douala.
                </p>
              ) : (
                directoryCentres.map((centre) => {
                  const isChosen = selectedCentre.id === centre.id;
                  return (
                    <div
                      key={centre.id}
                      className={`rounded-xl p-3 border transition-all flex flex-col gap-2 ${
                        isChosen
                          ? 'bg-[#eff4ff] border-[#3755c3] ring-1 ring-[#3755c3]'
                          : 'bg-[#f8f9ff] border-[#dde9ff] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-[#3755c3] block">
                            {centre.arrondissementLabel} · {centre.typeLabel}
                          </span>
                          <p className="text-xs font-bold text-[#000f22] leading-snug mt-0.5">
                            {centre.name}
                          </p>
                          <p className="text-[11px] text-[#43474d] mt-0.5">
                            Quartiers : {centre.quartiers}
                          </p>
                        </div>
                        {isChosen && (
                          <span className="material-symbols-outlined text-[18px] text-[#007A3D] shrink-0">
                            check_circle
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleChooseDirectoryCentre(centre)}
                          className={`flex-1 min-h-[36px] px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                            isChosen
                              ? 'bg-[#007A3D] text-white'
                              : 'bg-[#0a2540] hover:bg-[#3755c3] text-white'
                          }`}
                        >
                          {isChosen ? 'Centre sélectionné' : 'Choisir ce centre'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLocateDirectoryCentre(centre)}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white hover:bg-[#dde9ff] text-[#0a2540] border border-[#dde9ff] text-[11px] font-bold flex items-center gap-1 shrink-0 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[15px] text-[#CE1126]">
                            location_on
                          </span>
                          <span>Google Maps</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </section>

      {/* 3. Live Google Maps Explorer */}
      <div ref={mapSectionRef} className="space-y-3 pt-1">
        {focusedLabel && (
          <div className="rounded-xl bg-[#eff4ff] border border-[#3755c3]/40 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#3755c3] block">
                Localisation exacte Google Maps
              </span>
              <span className="text-xs font-bold text-[#000f22] truncate block">
                {focusedLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFocusedLabel(null)}
              className="text-[11px] font-bold text-[#3755c3] hover:underline shrink-0"
            >
              Tout voir
            </button>
          </div>
        )}

        {/* Category Selector */}
        <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Types de centres à Douala">
          {(Object.keys(CATEGORY_QUERIES) as CategoryKey[]).map((key) => {
            const item = CATEGORY_QUERIES[key];
            const active = category === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(key)}
                className={`min-h-[44px] px-2 py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all border ${
                  active
                    ? 'bg-[#0a2540] text-white border-[#0a2540] shadow-xs'
                    : 'bg-white text-[#0d1c2f] border-[#dde9ff] hover:bg-[#eff4ff]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search & GPS Consent Row */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <span className="material-symbols-outlined text-[18px] text-[#74777e] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              search
            </span>
            <input
              type="text"
              aria-label="Rechercher un centre d'état civil à Douala"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Quartier ou centre (Bonanjo, Akwa, Bonamoussadi...)"
              className="w-full h-11 pl-9 pr-3 rounded-xl bg-white border border-[#dde9ff] text-xs text-[#000f22] focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
            />
          </div>
          <button
            type="submit"
            className="h-11 px-4 rounded-xl bg-[#3755c3] hover:bg-[#2c47ab] text-white text-xs font-bold shrink-0 transition-colors"
          >
            Chercher
          </button>
          <button
            type="button"
            aria-label={gpsEnabled ? 'Désactiver ma position GPS' : 'Utiliser ma position GPS'}
            aria-pressed={gpsEnabled}
            onClick={handleToggleGps}
            className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 transition-colors ${
              gpsEnabled
                ? 'bg-[#007A3D] text-white border-[#007A3D]'
                : 'bg-white text-[#43474d] border-[#dde9ff] hover:bg-[#eff4ff]'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">my_location</span>
          </button>
        </form>

        {/* Interactive Google Map Container with Explicit Height (CF2) & Map ID (CF9) */}
        <div
          data-testid="douala-google-map"
          className="relative w-full h-[360px] sm:h-[400px] rounded-2xl overflow-hidden border border-[#dde9ff] shadow-sm bg-[#eff4ff]"
        >
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={DOUALA_CENTER}
            defaultZoom={12}
            gestureHandling="greedy"
            fullscreenControl={false}
            streetViewControl={false}
            mapTypeControl={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            {places.map((place) => (
              <PlaceMarkerWithInfoWindow
                key={place.id}
                place={place}
                category={category}
                isSelected={selectedPlace?.id === place.id}
                onSelect={(p) => setSelectedPlace(p)}
                onCloseInfo={() => setSelectedPlace(null)}
                onCalculateRoute={(p) => void handleCalculateRoute(p)}
              />
            ))}

            {userLocation && (
              <AdvancedMarker position={userLocation} title="Votre position GPS">
                <Pin background="#000f22" borderColor="#ffffff" glyphColor="#FCD116" scale={0.95} />
              </AdvancedMarker>
            )}
          </GoogleMap>

          {loadingPlaces && (
            <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-sm border border-[#dde9ff] flex items-center gap-2 text-xs font-semibold text-[#000f22]">
              <span className="material-symbols-outlined text-[16px] animate-spin text-[#3755c3]">
                progress_activity
              </span>
              Recherche Google Places à Douala...
            </div>
          )}
        </div>

        {/* Route Summary Banner */}
        {routeLoading && (
          <div className="rounded-xl bg-[#eff4ff] border border-[#dde9ff] p-3 flex items-center gap-2 text-xs font-semibold text-[#000f22]">
            <span className="material-symbols-outlined text-[18px] animate-spin text-[#3755c3]">
              directions
            </span>
            Calcul de l'itinéraire Google Routes en cours...
          </div>
        )}

        {routeSummary && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                Itinéraire vers {routeSummary.destinationName}
              </span>
              <span className="text-xs font-bold text-[#000f22]">
                {routeSummary.distanceKm} km • env. {routeSummary.durationMins} min en voiture
              </span>
              <span className="text-[11px] text-[#43474d] block">
                {routeSummary.fromGps ? 'Départ : votre position GPS' : 'Départ : centre-ville de Douala'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                clearPolylines();
                setRouteSummary(null);
              }}
              className="px-3 py-1.5 rounded-lg bg-white text-[#000f22] text-xs font-semibold border border-emerald-200 shrink-0"
            >
              Effacer
            </button>
          </div>
        )}

        {routeError && (
          <div className="rounded-xl bg-[#ffdad6]/50 border border-[#ba1a1a]/30 p-3 text-xs text-[#ba1a1a] font-medium">
            {routeError}
          </div>
        )}

        {placesError && (
          <div className="rounded-xl bg-[#ffdad6]/50 border border-[#ba1a1a]/30 p-3 text-xs text-[#ba1a1a] font-medium">
            {placesError}
          </div>
        )}

        {/* Results List from Live Places API */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="font-serif font-bold text-sm text-[#000f22]">
              Localisation Google Places en direct ({places.length})
            </h3>
            <span className="text-[11px] text-[#43474d]">Données Google Maps Platform</span>
          </div>

          {!loadingPlaces && places.length === 0 && !placesError && (
            <div className="rounded-xl bg-white p-4 border border-[#dde9ff] text-center text-xs text-[#43474d]">
              Aucun établissement trouvé pour cette requête à Douala. Essayez un autre quartier.
            </div>
          )}

          {places.map((place) => {
            const isSelected = selectedPlace?.id === place.id;
            return (
              <div
                key={place.id}
                className={`rounded-xl bg-white p-3.5 border transition-all ${
                  isSelected ? 'border-[#3755c3] ring-1 ring-[#3755c3] shadow-sm' : 'border-[#dde9ff]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPlace(place);
                        map?.panTo(place.location);
                        map?.setZoom(15);
                      }}
                      className="text-left font-bold text-xs text-[#000f22] hover:text-[#3755c3] transition-colors"
                    >
                      {place.displayName}
                    </button>
                    <p className="text-[11px] text-[#43474d] mt-0.5">{place.formattedAddress}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] text-[#74777e]">
                      {place.rating && (
                        <span className="inline-flex items-center gap-0.5 font-semibold text-[#000f22]">
                          <span className="material-symbols-outlined text-[13px] text-[#d86e28]">star</span>
                          {place.rating.toFixed(1)}
                        </span>
                      )}
                      {place.phoneNumber && <span>{place.phoneNumber}</span>}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCalculateRoute(place)}
                      className="px-3 py-1.5 rounded-lg bg-[#eff4ff] hover:bg-[#dde9ff] text-[#000f22] text-[11px] font-bold flex items-center gap-1 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[14px] text-[#3755c3]">
                        directions
                      </span>
                      Itinéraire
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('demande')}
                      className="px-3 py-1.5 rounded-lg bg-[#000f22] hover:bg-[#3755c3] text-white text-[11px] font-bold transition-colors"
                    >
                      Démarche
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function DoualaMapView({
  selectedCentre,
  onSelectCentre,
  mapFocusQuery,
  onNavigate,
  onShowToast
}: DoualaMapViewProps) {
  return (
    <div className="flex flex-col w-full pb-24 max-w-xl mx-auto space-y-4">
      {/* Header Banner */}
      <section className="bg-white rounded-2xl border border-[#dde9ff] shadow-sm overflow-hidden">
        <CameroonRibbon heightClass="h-1.5" />
        <div className="p-4 flex items-center gap-3">
          <CameroonCentersLogo size={46} className="shrink-0" />
          <div className="min-w-0">
            <h2 className="font-serif font-bold text-base text-[#000f22]">
              Choix du Centre &amp; Carte Douala (Wouri)
            </h2>
            <p className="text-xs text-[#43474d] mt-0.5 leading-relaxed">
              Consultez tous les centres d'état civil de Douala, choisissez votre centre de répertoriage ou de retrait, et localisez-le exactement via Google Maps.
            </p>
          </div>
        </div>
      </section>

      {!GOOGLE_MAPS_API_KEY ? (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-2">
          <p className="font-bold">Clé API Google Maps non configurée dans cet aperçu.</p>
          <p>
            Configurez la variable <code>VITE_GOOGLE_MAPS_API_KEY</code> pour afficher la carte interactive de Douala et rechercher les centres via Places API.
          </p>
        </div>
      ) : (
        <APIProvider
          apiKey={GOOGLE_MAPS_API_KEY}
          language="fr"
          region="CM"
          libraries={['places', 'routes', 'marker']}
        >
          <DoualaMapContent
            selectedCentre={selectedCentre}
            onSelectCentre={onSelectCentre}
            mapFocusQuery={mapFocusQuery}
            onNavigate={onNavigate}
            onShowToast={onShowToast}
          />
        </APIProvider>
      )}
    </div>
  );
}
