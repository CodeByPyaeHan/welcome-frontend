import { Outlet } from "react-router-dom";
import Nav from "../components/utils/Nav";
const UserLayout = () => {
  return (
    <>
      <Nav />
      <div className="pt-16">
        <Outlet />
      </div>
    </>
  );
};

export default UserLayout;
