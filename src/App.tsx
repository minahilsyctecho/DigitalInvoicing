import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import MainContent from "./pages/MainContent";
import { useEffect } from "react";
import { useAppDispatch } from "./Redux/Hooks";
import { fetchUserData } from "./Redux/UserSlice";
function App(): JSX.Element {
    const dispatch = useAppDispatch();
 useEffect(() => {
  const auth = localStorage.getItem('auth');
// const userId = sessionStorage.getItem('userId');
  if (auth) {
    const { userId, userLevel } = JSON.parse(auth);

    dispatch(fetchUserData(userId,userLevel));
  }
}, [dispatch]); 

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/*" element={<MainContent />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;