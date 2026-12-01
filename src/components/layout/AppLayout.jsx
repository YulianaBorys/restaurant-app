import SiteHeader from "./SiteHeader.jsx";
import { Outlet } from 'react-router-dom';
import { DishSelectionProvider } from "../../context/DishSelectionContext.jsx";

const navigationLinks = [
    { to: '/', label: 'Головна', end: true },
    { to: '/menu', label: 'Меню' },
    { to: '/order', label: 'Замовлення' },
];

export default function AppLayout() {
    const links = navigationLinks;

    return (
        <DishSelectionProvider>
            <a href="#main-content" className="skip-link">
                Перейти до основного вмісту
            </a>

            <SiteHeader links={links} />

            <main id="main-content" tabIndex={-1}>
                <Outlet />
            </main>

            <footer className="site-footer">
                2026 TastyBytes
            </footer>
        </DishSelectionProvider>
    );
}