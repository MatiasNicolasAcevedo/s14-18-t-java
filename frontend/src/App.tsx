import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router';
import { AppRoutes } from '@/routes/AppRoutes';
import { ScrollToTop } from '@/routes/ScrollToTop';

interface Props {
	/** Lo que acompaña a todas las pantallas: la demo online pone ahí su aviso. */
	banner?: ReactNode;
}

const App = ({ banner }: Props) => (
	<BrowserRouter basename={import.meta.env.BASE_URL}>
		<ScrollToTop />
		{banner}
		<AppRoutes />
	</BrowserRouter>
);

export default App;
