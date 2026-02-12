import { Route, Routes } from 'react-router-dom'
import './App.css'
import Restaurant from './pages/Restaurant'


function App() {

  return (
    <>
      <Routes>
        <Route path='' element={<Restaurant/>}/>
      </Routes>
    </>
  )
}

export default App
