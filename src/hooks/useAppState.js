import { useState, useEffect } from 'react'
import { buildSchedule } from '../utils/schedule'
import { loadHistory, saveHistoryEntry, buildHistoryEntry } from '../utils/history'

function emptyConfig() {
  return {
    workerName: '',
    entryTime: '08:00',
    exitTime: '17:00',
    numReadings: 5,
    breaks: []
  }
}

/**
 * Hook centralizado para el estado global de la aplicación.
 * @returns {{ state, setConfig, generateReadings, markReading, goToConfig, goToHistory, refreshHistory }}
 */
export function useAppState() {
  const [state, setState] = useState({
    view: 'config',        // 'config' | 'result' | 'history'
    config: emptyConfig(),
    readings: [],
    history: loadHistory(),
    savedForCurrentSession: false, // flag to avoid double-saving
  })

  // Auto-save when all readings are answered
  useEffect(() => {
    const { readings, config, savedForCurrentSession, view } = state
    if (
      view === 'result' &&
      readings.length > 0 &&
      !savedForCurrentSession &&
      readings.every(r => r.status !== 'pending')
    ) {
      const entry = buildHistoryEntry(config, readings)
      saveHistoryEntry(entry)
      setState(s => ({
        ...s,
        history: loadHistory(),
        savedForCurrentSession: true,
      }))
    }
  }, [state.readings, state.view, state.savedForCurrentSession])

  function setConfig(cfg) {
    setState(s => ({ ...s, config: cfg }))
  }

  function generateReadings(cfg) {
    const times = buildSchedule(cfg)
    const readings = times.map(t => ({ time: t, status: 'pending' }))
    setState(s => ({
      ...s,
      config: cfg,
      readings,
      view: 'result',
      savedForCurrentSession: false,
    }))
  }

  function markReading(index, status) {
    setState(s => {
      const readings = s.readings.map((r, i) => i === index ? { ...r, status } : r)
      return { ...s, readings }
    })
  }

  function goToConfig() {
    setState(s => ({ ...s, view: 'config' }))
  }

  function goToHistory() {
    setState(s => ({ ...s, view: 'history', history: loadHistory() }))
  }

  function refreshHistory() {
    setState(s => ({ ...s, history: loadHistory() }))
  }

  return { state, setConfig, generateReadings, markReading, goToConfig, goToHistory, refreshHistory }
}
