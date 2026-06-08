import React from "react";
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate } from "react-router-dom";
import Login from "./pages/Auth/Login";
import Signup from "./pages/Auth/SignUp";
/*  Admin Components */

import Dashboard from "./pages/Admin/Dashboard";
import ManageTasks from "./pages/Admin/ManageTask";
import CreateTask from "./pages/Admin/CreateTask";
import ManageUsers from "./pages/Admin/ManageUsers";

/*  Route Protection Component */
import PrivateRoute from "./routes/PrivateRoute";

/*  User Components */
import DashboardUser from "./pages/User/DashboardUser";
import MyTask from "./pages/User/MyTasks";
import ViewTaskDetails from "./pages/User/ViewTaskDetails";
import { UserContext, UserProvider } from "./context/userContext";
function App() {
  return (
    <>
    <UserProvider>
      <div>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/auth/Signup" element={<Signup />} />

            {/* Admin Routes */}
            <Route element={<PrivateRoute allowedRoles={["admin"]} />}>
              <Route path="/admin/dashboard" element={<Dashboard />} />
              <Route path="/admin/tasks" element={<ManageTasks />} />
              <Route path="/admin/create-task" element={<CreateTask />} />
              <Route path="/admin/users" element={<ManageUsers />} />
            </Route>

            {/* User Routes */}
            <Route element={<PrivateRoute allowedRoles={["member"]} />}>
              <Route path="/user/dashboard" element={<DashboardUser />} />
              <Route path="/user/tasks" element={<MyTask />} />
              <Route path="/user/tasks-details/:id" element={<ViewTaskDetails />} />
            </Route>

            {/*  Default Route  */}
            <Route path="/" element={<Root/>} />
          </Routes>
        </Router>
       
      </div>
      </UserProvider>
    </>
  );
}

export default App;



const Root = () => {
  const { user, loading } = React.useContext(UserContext);
  
  if (loading) return <Outlet />; // Show nothing while loading
  
  if (!user) return <Navigate to="/login" replace />; // Not logged in, redirect to login

return user.role === "admin" ? <Navigate to="/admin/dashboard" replace /> : <Navigate to="/user/dashboard" replace />;
};