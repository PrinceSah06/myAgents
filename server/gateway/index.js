import express from 'express'
import dotenv from 'dotenv'
import proxy from 'express-http-proxy'
import cors from'cors'
import cookieParser from 'cookie-parser'
import  getCurrentUser  from "./controllers/user.controller.js"
import protect from './middleware/auth.middleware.js'
import { proxywithHeader } from './utils/proxyWithHeader.js';
import morgan from 'morgan'
import { errorHandler, notFoundHandler, sendSuccess } from '../shared/http/error.js'


dotenv.config()


const port  = process.env.PORT

const app = express()
app.use(cors({
    origin:process.env.CLIENT_URL,
    credentials:true
}))
app.use(cookieParser())

app.use(morgan('dev'))
 
app.use("/api/auth",proxy(process.env.AUTH_SERVICE))
app.use("/api/chat",protect,proxywithHeader(process.env.CHAT_SERVICE))

app.use('/api/agent/upload',protect,proxywithHeader(process.env.AGENT_SERVICE,{parseReqBody:false,proxyReqPathResolver:()=>"/upload"}))


app.use("/api/agent",protect,proxywithHeader(process.env.AGENT_SERVICE))

app.get("/api/me", protect, getCurrentUser)

app.get("/health",(req, res)=>{
    return sendSuccess(res, { service: "gateway" })

})

app.use(notFoundHandler)
app.use(errorHandler)

app.listen(port,()=>{
    console.log("Gateway stated at ",port)
})
