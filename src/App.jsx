import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "react-hot-toast";
import '../src/App.css';
import './index.css'   // <-- add this
import 'bootstrap/dist/css/bootstrap.min.css';
import AppRoutes from "./routes.jsx";


function App() {

  return (
    <HelmetProvider>
      <div id="app-container">
        <div className="main-content">
          <AppRoutes />
        </div>
      </div>
    </HelmetProvider>
  );
}

export default App;   
