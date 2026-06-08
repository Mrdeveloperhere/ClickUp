import React from 'react'
import { useUserAuth } from '../../hooks/useUserAuth';
import { UserContext } from '../../context/userContext';

function Dashboard() {
  useUserAuth();

  const { user  } = React.useContext(UserContext);
  return (
    <div>Dashboard</div>
  )
}

export default Dashboard