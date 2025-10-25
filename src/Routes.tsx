
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import SoundLibrary from "./views/SoundLibrary";
import UploadSound from "./views/UploadSound";
import EditSound from "./views/EditSound";


const AppRoutes = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<SoundLibrary />} />
        <Route path="/upload" element={<UploadSound />} />
        <Route path="/edit" element={<EditSound />} />
      </Routes>
    </Layout>
  )
}

export default AppRoutes