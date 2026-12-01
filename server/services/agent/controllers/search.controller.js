
import axios from "axios";

import { graph } from "../graph/graph.js";
import { addMessage } from "../config/memory.js";

import {
    AppError,
    asyncHandler,
    sendSuccess
} from "../../../shared/http/error.js";

const chatServiceUrl = (path) =>
    `${process.env.CHAT_SERVICE.replace(/\/$/, "")}${path}`;

export const agent = asyncHandler(async (req, res) => {

    const { prompt, conversationId } = req.body;
    const userId = req.get("x-user-id");

    // 1. Validate user

    if (!userId) {
        throw new AppError(
            401,
            "UNAUTHORIZED",
            "User authentication is required"
        );
    }

    // 2. Validate request

    if (
        typeof prompt !== "string" ||
        !prompt.trim() ||
        !conversationId
    ) {
        throw new AppError(
            400,
            "VALIDATION_ERROR",
            "Prompt and conversationId are required"
        );
    }

    // 3. Configure internal service request

    const requestConfig = {
        headers: {
            "x-user-id": userId
        }
    };

    // 4. Save user message

    await axios.post(
        chatServiceUrl("/save-message"),
        {
            conversationId,
            role: "user",
            content: prompt.trim()
        },
        requestConfig
    );

    // 5. Invoke LangGraph workflow

    const result = await graph.invoke({
        prompt: prompt.trim(),
        conversationId,
        userId
    });

    // 6. Validate agent response

    const response = result.aiResponse;

    if (
        typeof response !== "string" ||
        !response.trim()
    ) {
        throw new AppError(
            502,
            "EMPTY_AGENT_RESPONSE",
            "The agent did not return a valid response"
        );
    }

    // 7. Save assistant response

    await axios.post(
        chatServiceUrl("/save-message"),
        {
            conversationId,
            role: "assistant",
            content: response
        },
        requestConfig
    );

    // 8. Update conversation memory

    await addMessage(
        conversationId,
        "user",
        prompt.trim(),
        userId
    );

    await addMessage(
        conversationId,
        "assistant",
        response,
        userId
    );

    // 9. Return standardized response

    return sendSuccess(res, {
        message: response
    });
});
