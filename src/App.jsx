import { Routes, Route } from 'react-router-dom'

import AppLayout from './components/layout/AppLayout'
import OrdersLayout from './components/layout/OrdersLayout'

import MainPage from './pages/MainPage'
import MenuPage from './pages/MenuPage'
import DishDetailsPage from './pages/DishDetailsPage'
import OrdersPage from './pages/OrdersPage'
import OrderCreatePage from './pages/OrderCreatePage'
import OrderEditPage from './pages/OrderEditPage'
import NotFoundPage from './pages/NotFoundPage'

import {MENU_ITEMS} from './data/restaurantData'

import './App.css'

export default function App() {
  return (
          <Routes>
            <Route element={<AppLayout/>}>
            <Route path="/" element={<MainPage />} />

            <Route path="/menu" element={<MenuPage dishes={MENU_ITEMS}/>}/>
            <Route path="/menu/:dishId" element={<DishDetailsPage dishes={MENU_ITEMS}/>}/>

            <Route path="/order" element={<OrdersLayout/>}>
              <Route index element={<OrdersPage dishes={MENU_ITEMS}/>}/>
              <Route path="new" element={<OrderCreatePage dishes={MENU_ITEMS}/>}/>
              <Route path=":orderId/edit" element={<OrderEditPage dishes={MENU_ITEMS}/>}/>
            </Route>
            <Route path="*" element={<NotFoundPage/>}/>
            </Route>
          </Routes>
  )
}
