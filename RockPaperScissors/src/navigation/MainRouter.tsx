import { Route, Routes } from "react-router-dom"
import InitialPage from "../pages/InitialPage"
import SelectionPage from "../pages/SelectionPage"

export const MainRouter = () => {

    return <Routes>
        <Route path="/" element={<InitialPage />} />
        <Route path="/seleccion" element={<SelectionPage />} />
    </Routes>
}