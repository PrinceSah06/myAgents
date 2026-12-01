import { search } from "../config/tavily.js";

export const searchAgent = async (state) => {

    const response = await search(state.prompt);

    const searchResults = response.results.map((item) => ({
        title: item.title,
        url: item.url,
        content: item.content
    }));

    return {
        searchResults
    };
};