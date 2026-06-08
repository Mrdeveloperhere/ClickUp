import axios from "axios";
import { BASE_URL } from "./apiPaths";

const axiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 5000, // Set a timeout for requests (optional)
    headers: {
        "Content-Type": "application/json",
        accept: "application/json",
    },
});


//request interceptor to add token to headers
axiosInstance.interceptors.request.use((config)=>{
    const accessToken = localStorage.getItem('token');
    if(accessToken){
        config.headers['Authorization'] = `Bearer ${accessToken}`;
    }   
    return config;
}, (error)=>{
    return Promise.reject(error);
});

//response interceptor to handle errors globally
axiosInstance.interceptors.response.use((response)=>{
    return response;
}, (error)=>{
    if(error.response){
        // You can handle specific status codes here
        if(error.response.status === 401){
            // Handle unauthorized access, e.g., redirect to login
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        // You can also handle other status codes like 403, 404, 500, etc.
            else if (error.response.status === 403){
                // Handle forbidden access
                console.error('Access denied. You do not have permission to perform this action.');
            }
            else if (error.response.status === 404){
                // Handle not found
                console.error('Resource not found.');
            }
            else if (error.response.status === 500){
                // Handle internal server error
                console.error('An error occurred on the server. Please try again later.');
            }
            else if(error.code === 'ECONNABORTED'){
                // Handle timeout error
                console.error('The request took too long to complete. Please try again later.');
            }
    }
    return Promise.reject(error);
}
);

export default axiosInstance;