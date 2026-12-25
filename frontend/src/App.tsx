import { BrowserRouter } from 'react-router';
import { ToastContainer } from 'react-toastify';
import { AppRoutes } from '@/routes/AppRoutes';

function App() {
	return (
		<>
			<BrowserRouter>
				<AppRoutes />
			</BrowserRouter>
			<ToastContainer position='bottom-right' />
		</>
	);
}

export default App;
