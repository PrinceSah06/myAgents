import axios from 'axios'

const api = axios.create({
    baseURL:import.meta.env.VITE_SERVER_URL,
    withCredentials:true,

       
})

export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") =>
    error?.response?.data?.error?.message || error?.message || fallback

export const unwrapResponse = (response) => response.data?.data

export default api
