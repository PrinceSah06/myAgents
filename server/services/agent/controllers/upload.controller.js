
import axios from "axios";

import { graph } from "../graph/graph.js";
import { extractPDFText } from "../config/pdf.js";
import { addMessage } from "../config/memory.js";

import {
    AppError,
    asyncHandler,
    sendSuccess
} from "../../../shared/http/error.js";

const chatServiceUrl = (path) =>
    `${process.env.CHAT_SERVICE.replace(/\/$/, "")}${path}`;

export const uploadDocument = asyncHandler(async (req, res) => {

    const userId = req.get("x-user-id");

    const { prompt, conversationId } = req.body ?? {};

    if (!userId) {
        throw new AppError(
            401,
            "UNAUTHORIZED",
            "Authentication required"
        );
    }

    if (!req.file) {
        throw new AppError(
            400,
            "FILE_REQUIRED",
            "Please upload a PDF file"
        );
    }

    if (
        typeof conversationId !== "string" ||
        !conversationId.trim()
    ) {
        throw new AppError(
            400,
            "VALIDATION_ERROR",
            "Conversation ID is required"
        );
    }

    const signature = req.file.buffer
        .subarray(0, 5)
        .toString();

    if (signature !== "%PDF-") {
        throw new AppError(
            400,
            "INVALID_PDF",
            "Invalid PDF document"
        );
    }

    const userPrompt =
        typeof prompt === "string" && prompt.trim()
            ? prompt.trim()
            : "Summarize this PDF";

    const requestConfig = {
        headers: {
            "x-user-id": userId
        }
    };

    // Save user message through Chat Service

    const userMessage =
        `[PDF: ${req.file.originalname}]\n${userPrompt}`;

    await axios.post(
        chatServiceUrl("/save-message"),
        {
            conversationId,
            role: "user",
            content: userMessage
        },
        requestConfig
    );

    // Extract PDF text

    const { text, totalPages } = await extractPDFText(
        req.file.buffer
    );

    // Limit document context for V1

    if (text.length > 100000) {
        throw new AppError(
            413,
            "DOCUMENT_TOO_LARGE",
            "PDF contains too much text for document analysis"
        );
    }

    // Invoke LangGraph

    const result = await graph.invoke({

        prompt: userPrompt,

        conversationId,

        userId,

        documentText: text,

        fileName: req.file.originalname,

        totalPages

    });

    const response = result.aiResponse;

    if (
        typeof response !== "string" ||
        !response.trim()
    ) {
        throw new AppError(
            502,
            "EMPTY_AGENT_RESPONSE",
            "PDF Agent did not return a response"
        );
    }

    // Save assistant response

    await axios.post(
        chatServiceUrl("/save-message"),
        {
            conversationId,
            role: "assistant",
            content: response
        },
        requestConfig
    );

    // Update conversation memory

    await addMessage(
        conversationId,
        "user",
        userMessage,
        userId
    );

    await addMessage(
        conversationId,
        "assistant",
        response,
        userId
    );

    // Return standardized response

    return sendSuccess(res, {

        message: response,

        document: {
            fileName: req.file.originalname,
            fileSize: req.file.size,
            totalPages
        }

    });

});
