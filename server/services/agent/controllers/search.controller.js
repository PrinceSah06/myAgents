import { AppError, asyncHandler, sendSuccess } from "../../../shared/http/error.js";
import { graph } from "../graph/graph.js";
import { search } from "../utils/Serach.js";

export const searchAgent = async (state)=>{
    try {

        const response = await search(state.prompt);

        const searchResult= response.result.map((item)=>({
            title:item.title,
            url:item.url,
            content:item.content
        }));


        return{...state,
            searchResult
        }
        
    } catch (error) {

        console.log("Search Agent Error:",error)
        throw error
        
    }
}