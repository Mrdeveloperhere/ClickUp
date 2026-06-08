import React, { createContext, useState, useEffect} from 'react'
import axiosInstance from '../utils/axiosInstance'
import { API_PATHS } from '../utils/apiPaths'

const UserContext = createContext();
const UserProvider = ({children}) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(()=>{
        if(user)return;

        const accessToken = localStorage.getItem('token');
        if(!accessToken){
            setLoading(false);
            return;
        }
        const fetchUser = async ()=>{
            try{
                const response = await axiosInstance.get(API_PATHS.AUTH.PROFILE);
                setUser(response.data);
            }   
            catch(err){
                console.error("Failed to fetch user profile:", err);
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
            finally{
                setLoading(false);
            }   
        };

        fetchUser();
    }, []);
         const updateUser = (userData)=>{
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
            setLoading(false);    
        }

        const clearUser = ()=>{
            setUser(null);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }


    return (
        <UserContext.Provider value={{user, loading, updateUser, clearUser}}>
            {children}
        </UserContext.Provider>
    )
}

export { UserContext, UserProvider };