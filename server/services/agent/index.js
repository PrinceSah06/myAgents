import express from 'express'
import dotenv from 'dotenv'
import connectDb from './config/db.js'
import router from './routes/agent.route.js';
import { errorHandler, notFoundHandler, sendSuccess } from '../../shared/http/error.js';

dotenv.config()

const port = process.env.PORT;

const app = express();

app.use(express.json());
app.use("/",router)

app.get("/",(req, res)=>{
    sendSuccess(res, { service: "agent" })
})
app.use(notFoundHandler)
app.use(errorHandler)

app.listen(port, process.env.INTERNAL_HOST || '127.0.0.1', ()=>{
    console.log('Agent server started at port :' , port)
connectDb()

})


// 5:31:00
