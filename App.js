import Input from "./components/Input"; import Admin from "./components/Admin"; import {Routes, Route, BrowserRouter } from "react-router-dom";
function App() {
return (
<div>
<BrowserRouter>
<Routes>
<Route path="/" element={<Input />} />
<Route path="/admin" element={<Admin />} />
50 50
</Routes>
</BrowserRouter>
</div> ); } export default App;