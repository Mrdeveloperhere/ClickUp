import { useState } from 'react'
import React  from 'react'
import Authlayout from '../../components/layout/Authlayout'
import { validateEmail } from '../../utils/helper';
import ProfilePhotoSelector from '../../components/inputs/ProfilePhotoSelector';
import Input from '../../components/inputs/input';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance'
import { API_PATHS } from '../../utils/apiPaths'; 
import { UserContext } from '../../context/userContext';
import uploadImage from '../../utils/uploadImage';

function SignUp() {

  const [profilePic, setProfilePic] = useState(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminInviteToken,   setAdminInviteToken] = useState('');

  const [error, setError] = useState(null)



const navigate = useNavigate();
 
 const { updateUser } = React.useContext(UserContext);


// Handle form submission
   const handleSignUp = async (e)=>{
     e.preventDefault();
 

     



       if (!fullName) {
       setError('Please enter your full name');
       return;
     }

     if (!validateEmail(email)) {
       setError('Please enter a valid email address');
       return;
     }

 
     if(!password){
       setError('Please enter a valid password');
       return;
     }
       setError('')
 
       //sign up logic here
      try{  
        let profileImageUrl = '';
        if (profilePic) {
          const imgUploadRes = await uploadImage(profilePic);
          profileImageUrl = imgUploadRes.imageURL || imgUploadRes.imageUrl || '';
        }
          
        const response = await axiosInstance.post(API_PATHS.AUTH.SIGNUP,{
          name: fullName,
          email,
          password,
          profileImageUrl,
          adminInviteToken
        });

        const { token, role} = response.data;

         if(token){
          localStorage.setItem('token', token);
          localStorage.setItem('role', role);
          updateUser(response.data);
          
          if (role === 'admin'){
            navigate('/admin/dashboard');
          }
          else{
            navigate('/user/dashboard');

         }
     }
    }
      catch(err){
        if (err.response && err.response.data && err.response.data.message) { 
          setError(err.response.data.message);
        }
        else{
          setError('Signup failed. Please try again later.')
        }
      }
 
   }
  return (
    <Authlayout>

    <div className= 'lg:w-[100%] h-auto md:h-full mt-10 md:mt-0 flex flex-col justify-center'>
      <h2 className='text-2xl font-semibold text-black'>Create an Account</h2>
      <p className='text-xs text-slate-700 mt-[5px] mb-6'>Please fill the details to create an account</p>
    

    <form onSubmit={handleSignUp}>
      <ProfilePhotoSelector image={profilePic} setImage={setProfilePic} fullName={fullName}/>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
        value={fullName}
        onChange={({ target})=> setFullName(target.value)}
        placeholder='John Doe'
        label='Full Name'
        type='text'
        />
            
             <Input 
              value={email} 
              onChange={({target})=>setEmail(target.value)}
              label="Email Address"
              placeholder='john@example.com'
              type='email'
            />



            <Input 
              value={password} 
              onChange={({target})=>setPassword(target.value)}
              label="Password"
              placeholder='••••••••'
              type='password'
            />



            <Input 
              value={adminInviteToken} 
              onChange={({target})=>setAdminInviteToken(target.value)}
              label="Admin Invite Token (Optional)"
              placeholder='6 Digit code'
              type='text'
            />
 </div>
             {error && <p className='text-red-500 text-sm mb-3'>{error}</p>}
            <button className='btn-primary'>Sign Up</button> 
            <p className='text-sm text-slate-700 mt-4'> Already have an account? <span className='text-primary cursor-pointer' onClick={()=>navigate('../login')}>Log In</span></p>
        
        
      
    </form>
    </div>

    </Authlayout>
  )
}

export default SignUp