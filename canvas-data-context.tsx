"use client"

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'

/**
 * Canvas data types that can be fetched
 */
export type CanvasDataType = 'all' | 'courses' | 'assignments' | 'submissions' | 'grades' | 'upcoming' | 'missing'

/**
 * Canvas sync status
 */
export interface SyncStatus {
  clerk_user_id: string
  canvas_user_id?: number
  sync_status: 'pending' | 'syncing' | 'completed' | 'error'
  sync_error?: string
  last_sync_at?: string
  courses_synced?: number
  assignments_synced?: number
  submissions_synced?: number
}

/**
 * Canvas data context type
 */
interface CanvasDataContextType {
  data: Record<CanvasDataType, any> | null
  loading: boolean
  error: string | null
  syncStatus: SyncStatus | null
  fetchData: (type: CanvasDataType) => Promise<void>
  sync: () => Promise<void>
  clearData: () => void
}

const CanvasDataContext = createContext<CanvasDataContextType | undefined>(undefined)

// LocalStorage keys
const STORAGE_KEY = 'canvas_data_cache'
const SYNC_STATUS_KEY = 'canvas_sync_status'
const CACHE_TIMESTAMP_KEY = 'canvas_data_cache_timestamp'
const CACHE_EXPIRY_MS = 24 * 60 * 60 * 1000 // 24 hours

/**
 * Canvas Data Provider Component
 * 
 * Manages global Canvas data state with localStorage persistence.
 * Data is loaded once on mount (if cached) and only reloaded when sync is called.
 */
export function CanvasDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Record<CanvasDataType, any> | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)
  const fetchingRef = useRef<Record<string, boolean>>({})

  /**
   * Load cached data from localStorage
   */
  const loadCachedData = useCallback(() => {
    if (typeof window === 'undefined') return null

    try {
      const cached = localStorage.getItem(STORAGE_KEY)
      const timestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY)
      const syncStatusCached = localStorage.getItem(SYNC_STATUS_KEY)

      // Check if cache exists and is still valid
      if (cached && timestamp) {
        const cacheAge = Date.now() - parseInt(timestamp, 10)
        if (cacheAge < CACHE_EXPIRY_MS) {
          // console.log('[CanvasDataProvider] Loading cached data from localStorage')
          const parsedData = JSON.parse(cached)
          setData(parsedData)
        } else {
          // Cache expired, clear it
          console.log('[CanvasDataProvider] Cache expired, clearing')
          localStorage.removeItem(STORAGE_KEY)
          localStorage.removeItem(CACHE_TIMESTAMP_KEY)
        }
      }

      // Load sync status
      if (syncStatusCached) {
        try {
          setSyncStatus(JSON.parse(syncStatusCached))
        } catch (e) {
          console.error('[CanvasDataProvider] Error parsing sync status cache:', e)
        }
      }
    } catch (error) {
      console.error('[CanvasDataProvider] Error loading cached data:', error)
    }
  }, [])

  /**
   * Save data to localStorage
   */
  const saveToCache = useCallback((dataToSave: Record<CanvasDataType, any>) => {
    if (typeof window === 'undefined') return

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave))
      localStorage.setItem(CACHE_TIMESTAMP_KEY, Date.now().toString())
      // console.log('[CanvasDataProvider] Saved data to cache')
    } catch (error) {
      console.error('[CanvasDataProvider] Error saving to cache:', error)
    }
  }, [])

  /**
   * Save sync status to localStorage
   */
  const saveSyncStatusToCache = useCallback((status: SyncStatus) => {
    if (typeof window === 'undefined') return

    try {
      localStorage.setItem(SYNC_STATUS_KEY, JSON.stringify(status))
    } catch (error) {
      console.error('[CanvasDataProvider] Error saving sync status to cache:', error)
    }
  }, [])

  /**
   * Fetch Canvas data from API
   */
  const fetchData = useCallback(async (type: CanvasDataType = 'all', throwOnError = false) => {
    // Prevent duplicate requests
    if (fetchingRef.current[type]) {
      // console.log(`[CanvasDataProvider] Already fetching ${type}, skipping`)
      return
    }

    fetchingRef.current[type] = true
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/canvas/data?type=${type}`)

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to fetch Canvas data')
      }

      const result = await response.json()

      // Update data object
      setData(prev => {
        const newData = { ...prev, [type]: result } as Record<CanvasDataType, any>
        // Save to cache
        saveToCache(newData)
        return newData
      })

      // console.log(`[CanvasDataProvider] Fetched ${type} data successfully`)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      setError(errorMessage)
      console.error('[CanvasDataProvider] Error fetching data:', errorMessage)
      if (throwOnError) {
        throw err instanceof Error ? err : new Error(errorMessage)
      }
    } finally {
      setLoading(false)
      fetchingRef.current[type] = false
    }
  }, [saveToCache])

  /**
   * Fetch sync status
   */
  const fetchSyncStatus = useCallback(async () => {
    try {
      const response = await fetch('/api/canvas/data?type=status')
      if (response.ok) {
        const { syncStatus } = await response.json()
        setSyncStatus(syncStatus)
        saveSyncStatusToCache(syncStatus)
      }
    } catch (err) {
      console.error('[CanvasDataProvider] Error fetching sync status:', err)
    }
  }, [saveSyncStatusToCache])

  /**
   * Trigger a full Canvas data sync
   */
  const sync = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      console.log('[CanvasDataProvider] Starting Canvas sync...')

      const response = await fetch('/api/canvas/data', {
        method: 'POST',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to sync Canvas data')
      }

      const result = await response.json()
      console.log('[CanvasDataProvider] Sync completed:', result)

      // Clear cache and fetch fresh data
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY)
        localStorage.removeItem(CACHE_TIMESTAMP_KEY)
      }

      // Fetch all data types after sync
      await Promise.all([
        fetchData('all', true),
        fetchSyncStatus(),
      ])

      // Dispatch event for other components to listen
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('canvas-sync-complete'))
        localStorage.setItem('canvas_sync_complete', Date.now().toString())
        localStorage.removeItem('canvas_sync_complete')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      setError(errorMessage)
      console.error('[CanvasDataProvider] Sync error:', errorMessage)
      throw err instanceof Error ? err : new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [fetchData, fetchSyncStatus])

  /**
   * Clear all cached data
   */
  const clearData = useCallback(() => {
    if (typeof window === 'undefined') return

    setData(null)
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(CACHE_TIMESTAMP_KEY)
    localStorage.removeItem(SYNC_STATUS_KEY)
    console.log('[CanvasDataProvider] Cleared all cached data')
  }, [])

  /**
   * Initialize on mount - load cached data and fetch sync status
   */
  useEffect(() => {
    if (isInitialized) return

    // console.log('[CanvasDataProvider] Initializing - loading cached data')
    loadCachedData()

    // Fetch sync status (lightweight, no Canvas API call)
    fetchSyncStatus()

    // If no cached data exists, fetch all data on first load
    const cached = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (!cached) {
      console.log('[CanvasDataProvider] No cache found, fetching data on first load')
      fetchData('all')
    }

    setIsInitialized(true)
  }, [isInitialized, loadCachedData, fetchSyncStatus, fetchData])

  // Listen for sync completion in other tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'canvas_sync_complete') {
        console.log('[CanvasDataProvider] Detected sync completion in another tab, reloading data')
        // Reload data from cache first (as other tab updated it)
        loadCachedData()
        // Optionally fetch status to ensure we have latest timestamps
        fetchSyncStatus()
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange)
      return () => window.removeEventListener('storage', handleStorageChange)
    }
  }, [loadCachedData, fetchSyncStatus])

  return (
    <CanvasDataContext.Provider
      value={{
        data,
        loading,
        error,
        syncStatus,
        fetchData,
        sync,
        clearData,
      }}
    >
      {children}
    </CanvasDataContext.Provider>
  )
}

/**
 * Hook to access Canvas data context
 */
export function useCanvasDataContext() {
  const context = useContext(CanvasDataContext)
  if (context === undefined) {
    throw new Error('useCanvasDataContext must be used within a CanvasDataProvider')
  }
  return context
}
