import { type ReactNode, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App';
import { createStore } from '@/store';
import './index.css';

/** Solo `--mode demo` lleva la API simulada: en el sitio normal, este código no se incluye. */
async function startDemo(): Promise<ReactNode> {
	const [{ installDemoApi }, { Demo }] = await Promise.all([
		import('./demo/api'),
		import('./demo/Demo'),
	]);
	installDemoApi(import.meta.env.VITE_API_URL);
	return <Demo />;
}

const banner = import.meta.env.MODE === 'demo' ? await startDemo() : undefined;

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<Provider store={createStore()}>
			<App banner={banner} />
		</Provider>
	</StrictMode>,
);
