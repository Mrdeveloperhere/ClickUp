import React from 'react'
import { useUserAuth } from '../../hooks/useUserAuth';

function DashboardUser() {
  useUserAuth();
  return (
    <div>DashboardUser</div>
  )
}

export default DashboardUser