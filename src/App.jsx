import { useAppState } from './hooks/useAppState'
import ConfigForm from './components/ConfigForm'
import ResultView from './components/ResultView'
import HistoryView from './components/HistoryView'

export default function App() {
  const { state, setConfig, generateReadings, markReading, goToConfig, goToHistory, refreshHistory } = useAppState()

  function handleSubmit(cfg) {
    setConfig(cfg)
    generateReadings(cfg)
  }

  if (state.view === 'history') {
    return (
      <HistoryView
        history={state.history}
        onBack={() => {
          // Return to whichever view makes sense: if we have readings go to result, else config
          if (state.readings.length > 0) {
            goToConfig()   // always safe fallback — config preserves data
          } else {
            goToConfig()
          }
        }}
        onHistoryCleared={refreshHistory}
      />
    )
  }

  if (state.view === 'result') {
    return (
      <ResultView
        config={state.config}
        readings={state.readings}
        onMark={markReading}
        onBack={goToConfig}
        onHistory={goToHistory}
      />
    )
  }

  return (
    <ConfigForm
      initialConfig={state.config}
      onSubmit={handleSubmit}
      onHistory={goToHistory}
    />
  )
}
