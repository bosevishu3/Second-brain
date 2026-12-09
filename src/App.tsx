import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import XpToast from './components/XpToast'
import { useAutoSync } from './sync/useAutoSync'
import Inbox from './screens/Inbox'
import Today from './screens/Today'
import Library from './screens/Library'
import ItemPage from './screens/ItemPage'
import Settings from './screens/Settings'
import Search from './screens/Search'
import Review from './screens/Review'

// The map code is big, so it's only loaded when you open the map (still works offline).
const MapScreen = lazy(() => import('./screens/MapScreen'))

export default function App() {
  useAutoSync()
  return (
    <>
      <XpToast />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Today />} />
          <Route path="inbox" element={<Inbox />} />
          <Route path="library" element={<Library />} />
          <Route path="item/:id" element={<ItemPage />} />
          <Route path="search" element={<Search />} />
          <Route path="settings" element={<Settings />} />
          <Route
            path="map"
            element={
              <Suspense fallback={<p className="py-16 text-center text-muted">Loading map…</p>}>
                <MapScreen />
              </Suspense>
            }
          />
        </Route>
        {/* Review is full-screen: no tabs or + button, so you can focus */}
        <Route path="review" element={<Review />} />
      </Routes>
    </>
  )
}
