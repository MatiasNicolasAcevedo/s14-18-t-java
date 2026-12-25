import { BrowserRouter } from 'react-router';
import { ToastContainer } from 'react-toastify';
import { AppRoutes } from '@/routes/AppRoutes';
import { ScrollToTop } from '@/routes/ScrollToTop';

function App() {
	return (
		<>
			<BrowserRouter>
				<ScrollToTop />
				<AppRoutes />
			</BrowserRouter>
			<ToastContainer position='bottom-right' />
		</>
	);
}

export default App;
