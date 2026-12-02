import express from 'express'
import dotenv from 'dotenv'
import connectDb from './config/db.js';
import AuthRouter from './routes/auth.route.js';
import cookieParser from 'cookie-parser';
import { errorHandler, notFoundHandler, sendSuccess } from '../../shared/http/error.js';

// import


dotenv.config()

const port = process.env.PORT
const app = express()
app.use(express.json())
app.use(cookieParser())


app.use("/",AuthRouter)
app.get("/",(req,res)=>{
sendSuccess(res, { service: "auth" })
})
app.use(notFoundHandler)
app.use(errorHandler)

app.listen(port, process.env.INTERNAL_HOST || '127.0.0.1', ()=>{
    console.log('Auth service is running on port no.',port)
connectDb()


})
