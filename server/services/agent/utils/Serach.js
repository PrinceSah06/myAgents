import {tavily} from '@tavily/core'


import { configDotenv } from "dotenv";

configDotenv();


const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });




const search =async (query)=>{

    try {

        const response = await tvly.search(query,{searchDepth:"basic",maxResult :5,includeAnswer:false})
        
    } catch (error) {
        console.log("ERROR while tavily Call :",error)
    }

}

export  {search}