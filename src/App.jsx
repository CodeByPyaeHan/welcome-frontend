import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/auth/Login";
import Home from "./pages/user/Home";
import EventPage from "./pages/admin/EventPage";
import TitlePage from "./pages/admin/TitlePage";
import UsersPage from "./pages/admin/UsersPage";
import GuestsPage from "./pages/admin/GuestsPage";
import ResultsPage from "./pages/admin/ResultsPage";
import ContestantsPage from "./pages/admin/ContestantsPage";
import AdminLayout from "./layouts/AdminLayout";
import UserLayout from "./layouts/UserLayout";
import AdminRoute from "./routes/AdminRoute";
import ManagerRoute from "./routes/ManagerRoute";
import AuthRoute from "./routes/AuthRoute";
import UserRoute from "./routes/UserRoute";
import Intro from "./pages/auth/Intro";
import Otp from "./pages/auth/Otp";
import { ToastContainer } from "react-toastify";
import PageNotFound from "./pages/auth/PageNotFound";
import AuthLayout from "./layouts/AuthLayout";
import Vote from "./pages/user/Vote";
import Boys from "./pages/user/Boys";
import Girls from "./pages/user/Girls";

const App = () => {
  return (
    <>
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        pauseOnHover
        draggable
      />

      <BrowserRouter>
        <Routes>
          <Route
            element={
              <AuthRoute>
                <AuthLayout />
              </AuthRoute>
            }
          >
            <Route path="/login" element={<Login />} />
            <Route path="/otp" element={<Otp />} />
          </Route>
          <Route path="/*" element={<PageNotFound />} />
          <Route path="/" element={<Intro />} />
          <Route
            element={
              <UserRoute>
                <UserLayout />
              </UserRoute>
            }
          >
            <Route path="/user" element={<Home />} />
            <Route path="/vote" element={<Vote />} />
            <Route path="/boys" element={<Boys />} />
            <Route path="/girls" element={<Girls />} />
          </Route>
          <Route
            element={
              <ManagerRoute>
                <AdminLayout />
              </ManagerRoute>
            }
          >
            <Route
              path="/admin/event"
              element={
                <AdminRoute>
                  <EventPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/title"
              element={
                <AdminRoute>
                  <TitlePage />
                </AdminRoute>
              }
            />
            <Route path="/admin/users" element={<UsersPage />} />
            <Route path="/admin/guests" element={<GuestsPage />} />
            <Route
              path="/admin/result"
              element={
                <AdminRoute>
                  <ResultsPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/contestants"
              element={
                <AdminRoute>
                  <ContestantsPage />
                </AdminRoute>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
};

export default App;