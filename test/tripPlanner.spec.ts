import {beforeEach, describe, expect, it, vi} from 'vitest'

// planTrip on a read-only disk (Netlify functions write only under /tmp): the
// cache is a saving, so a failed read or write must not throw the plan away.
const storage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  hasItem: vi.fn(),
  getKeys: vi.fn(async () => []),
  removeItem: vi.fn()
}
vi.stubGlobal('useStorage', () => storage)

const variant = {distanceKm: 3, durationMin: 10, route: [[106.7, 10.77], [106.71, 10.78]]}
vi.mock('~~/scripts/trips/planner.mjs', () => ({
  CITY_GRID_POINTS: 4,
  CITY_TRIP_KM: 30,
  createPlanner: () => ({
    variant: async () => variant,
    terrainGrid: async () => ({size: 1}),
    lakes: async () => [],
    search: async () => []
  })
}))

const {isPlanned, planTrip} = await import('../server/utils/tripPlanner')
const request = {
  vehicle: 'car' as const,
  stops: [{name: 'A', lat: 10.77, lng: 106.7}, {name: 'B', lat: 10.78, lng: 106.71}]
}

describe('planTrip on a disk it cannot write', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns the planned trip when the cache write fails', async () => {
    storage.getItem.mockResolvedValue(null)
    storage.setItem.mockRejectedValue(new Error('EROFS: read-only file system'))
    const {trip, cached} = await planTrip(request)
    expect(cached).toBe(false)
    expect(trip.variants.car).toBe(variant)
    expect(trip.title.vi).toBe('A → B')
  })

  it('plans afresh when the cache read fails', async () => {
    storage.getItem.mockRejectedValue(new Error('ENOENT'))
    storage.setItem.mockResolvedValue(undefined)
    const {cached} = await planTrip(request)
    expect(cached).toBe(false)
  })

  it('counts an unreadable cache as not planned', async () => {
    storage.hasItem.mockRejectedValue(new Error('ENOENT'))
    await expect(isPlanned(request)).resolves.toBe(false)
  })
})
