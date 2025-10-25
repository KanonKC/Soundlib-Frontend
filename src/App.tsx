import { BrowserRouter } from "react-router-dom";
import "./App.css";
import Routes from "./Routes";

function App() {

	return (
		<div className="w-full h-full">
			<BrowserRouter>
				<Routes />
			</BrowserRouter>
		</div>
	);
}

export default App;
