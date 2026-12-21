'use client'

import { Radio } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  itemsOf,
  num,
  optNum,
  Pill,
  pick,
  rec,
  text,
} from '../shared'

type Flight = {
  callsign: string
  lat?: number
  lon?: number
  altFt?: number
  spdKt?: number
  hdg?: number
  onGround: boolean
  squawk: string
}

export default function AdsbFeed({ props }: AtomProps<'adsb_feed'>) {
  const raw = rec(props)
  const name = text(props.name, 'adsb')
  const latMin = num(props.lat_min, 43.1)
  const latMax = num(props.lat_max, 44.2)
  const lonMin = num(props.lon_min, 0.7)
  const lonMax = num(props.lon_max, 2.0)
  const refresh = Math.max(0, Math.round(num(props.refresh, 15)))
  const filterGround = bool(props.filter_ground, true)
  const cacheTtl = Math.max(0, Math.round(num(props.cache, 15)))

  const rawFlights = itemsOf(raw, 'flights', 'ac', 'aircraft')
  const flights: Flight[] = rawFlights
    .map((f) => {
      const altBaro = f.alt_baro
      const altFt = optNum(
        f.alt_ft ?? (typeof altBaro === 'number' ? altBaro : undefined) ?? f.altitude
      )
      const onGround = bool(
        f.on_ground,
        altBaro === 'ground' || (altFt !== undefined && altFt < 50)
      )
      return {
        callsign: pick(f, 'callsign', 'flight', 'hex', 'id').trim(),
        lat: optNum(f.lat),
        lon: optNum(f.lon),
        altFt,
        spdKt: optNum(f.spd_kt ?? f.gs ?? f.speed),
        hdg: optNum(f.hdg ?? f.track ?? f.heading),
        onGround,
        squawk: text(f.squawk),
      }
    })
    .filter((f) => Boolean(f.callsign) && (!filterGround || !f.onGround))

  return (
    <AtomCard
      eyebrow='ADS-B Telemetry Feed'
      title={
        <span className='inline-flex items-center gap-2'>
          <Radio className='size-4 text-[var(--aurora-c2)]' aria-hidden />
          <span>{name}</span>
        </span>
      }
      actions={
        <Pill tone={flights.length > 0 ? 'success' : 'info'} dot>
          {flights.length > 0 ? `${flights.length} tracked` : 'Configured'}
        </Pill>
      }
      bodyClassName='flex flex-col gap-3'
    >
      <div className='flex flex-wrap gap-2 font-mono text-[11px] text-[var(--aurora-text2)]'>
        <span className='rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1'>
          LAT {latMin.toFixed(2)}°..{latMax.toFixed(2)}°
        </span>
        <span className='rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1'>
          LON {lonMin.toFixed(2)}°..{lonMax.toFixed(2)}°
        </span>
        <span className='rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1'>
          REFRESH {refresh}s
        </span>
        <span className='rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1'>
          CACHE {cacheTtl}s
        </span>
        <span className='rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1'>
          {filterGround ? 'AIRBORNE ONLY' : 'ALL TRAFFIC'}
        </span>
      </div>

      {flights.length > 0 ? (
        <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
          <table className='w-full border-collapse text-left font-mono text-[12px]'>
            <thead>
              <tr className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] text-[10px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
                <th className='px-3 py-2'>Callsign</th>
                <th className='px-3 py-2 text-right'>Alt (ft)</th>
                <th className='px-3 py-2 text-right'>Spd (kt)</th>
                <th className='px-3 py-2 text-right'>Hdg</th>
                <th className='px-3 py-2 text-right'>Squawk</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-[var(--aurora-line)]'>
              {flights.map((flight, index) => (
                <tr
                  key={`${flight.callsign}-${index}`}
                  className='hover:bg-[var(--aurora-glass2)]/60'
                >
                  <td className='px-3 py-2 font-semibold text-[var(--aurora-text)]'>
                    {flight.callsign}
                  </td>
                  <td className='px-3 py-2 text-right text-[var(--aurora-text2)] tabular-nums'>
                    {flight.altFt !== undefined
                      ? Math.round(flight.altFt).toLocaleString('en-US')
                      : '—'}
                  </td>
                  <td className='px-3 py-2 text-right text-[var(--aurora-text2)] tabular-nums'>
                    {flight.spdKt !== undefined ? Math.round(flight.spdKt) : '—'}
                  </td>
                  <td className='px-3 py-2 text-right text-[var(--aurora-text2)] tabular-nums'>
                    {flight.hdg !== undefined ? `${Math.round(flight.hdg)}°` : '—'}
                  </td>
                  <td className='px-3 py-2 text-right tabular-nums'>
                    {flight.squawk ? (
                      <Pill
                        tone={
                          flight.squawk === '7700'
                            ? 'error'
                            : flight.squawk === '7600'
                              ? 'warning'
                              : 'neutral'
                        }
                      >
                        {flight.squawk}
                      </Pill>
                    ) : (
                      <span className='text-[var(--aurora-text3)]'>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyNote>
          Awaiting ADS-B flight snapshots for feed{' '}
          <span className='font-mono font-semibold'>{name}</span>.
        </EmptyNote>
      )}
    </AtomCard>
  )
}
