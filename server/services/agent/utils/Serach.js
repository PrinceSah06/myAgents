import { tavily } from "@tavily/core";
import { configDotenv } from "dotenv";
import { AppError } from "../../../shared/http/error.js";

configDotenv();

export const search = async (query) => {

    if (!process.env.TAVILY_API_KEY) {
        throw new AppError(
            500,
            "TAVILY_CONFIG_ERROR",
            "Search service is not configured"
        );
    }

    if (typeof query !== "string" || !query.trim()) {
        throw new AppError(
            400,
            "INVALID_SEARCH_QUERY",
            "Search query is required"
        );
    }

    try {
        const tvly = tavily({
            apiKey: process.env.TAVILY_API_KEY
        });

        return await tvly.search(query, {
            searchDepth: "basic",
            maxResults: 5
        });

    } catch (error) {
        console.error("Tavily Error:", error.message);

        throw new AppError(
            502,
            "SEARCH_SERVICE_ERROR",
            "Unable to retrieve web search results"
        );
    }
};