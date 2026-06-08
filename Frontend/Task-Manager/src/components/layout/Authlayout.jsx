import React from 'react'
import hero from '../../assets/hero.png'

function Authlayout({ children}) {
  return (
    <>
        <div className='flex'>
        <div className='w-screen md:w-[60vw] h-screen px-12 pt-8 pb-12'>          
        <h2 className='text-lg font-medium text-black'> Task Manager</h2>
        {children}
        </div>
    
        <div className="hidden md:flex w-[40vw] h-screen items-center justify-center bg-blue-50 bg-[url('assets/hero.png')] bg-cover bg-no-repeat bg-center overflow-hidden">
          <img src={hero} alt="hero" className='w-64 h-[80%]' />
        </div>

        </div>
      
      </>
      
  )
}

export default Authlayout