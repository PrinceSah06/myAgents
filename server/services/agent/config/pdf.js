
import { PDFParse } from "pdf-parse";
import { AppError } from "../../../shared/http/error.js";

export const extractPDFText = async (buffer) => {

    if (!Buffer.isBuffer(buffer) || !buffer.length) {
        throw new AppError(
            400,
            "INVALID_PDF",
            "A valid PDF buffer is required"
        );
    }

    const parser = new PDFParse({
        data: buffer
    });

    try {

        const result = await parser.getText();

        const text = result.text?.trim();

        if (!text) {
            throw new AppError(
                422,
                "EMPTY_PDF",
                "No readable text found in the PDF"
            );
        }

        return {
            text,
            totalPages: result.total
        };

    } catch (error) {

        if (error instanceof AppError) {
            throw error;
        }

        if (error.name === "PasswordException") {
            throw new AppError(
                422,
                "PASSWORD_PROTECTED_PDF",
                "Password-protected PDFs are not supported"
            );
        }

        console.error("PDF extraction error:", error.message);

        throw new AppError(
            422,
            "PDF_EXTRACTION_FAILED",
            "Unable to extract text from the PDF"
        );

    } finally {

        await parser.destroy();

    }
};
