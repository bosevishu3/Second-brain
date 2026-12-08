import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Inbox from './screens/Inbox'
import Today from './screens/Today'
import Library from './screens/Library'
import ItemPage from './screens/ItemPage'
import Settings from './screens/Settings'
import Search from './screens/Search'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Today />} />
        <Route path="inbox" element={<Inbox />} />
        <Route path="library" element={<Library />} />
        <Route path="item/:id" element={<ItemPage />} />
        <Route path="search" element={<Search />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}
