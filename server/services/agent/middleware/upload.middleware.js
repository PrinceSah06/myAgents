
import multer from "multer";
import { AppError } from "../../../shared/http/error.js";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {

    if (file.mimetype !== "application/pdf") {
        return cb(
            new AppError(
                400,
                "INVALID_FILE_TYPE",
                "Only PDF files are allowed"
            )
        );
    }

    cb(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
        fields: 2,
        fieldSize: 64 * 1024
    }
});

export const uploadPDF = (req, res, next) => {

    upload.single("file")(req, res, (error) => {

        if (error instanceof multer.MulterError) {

            if (error.code === "LIMIT_FILE_SIZE") {
                return next(
                    new AppError(
                        413,
                        "FILE_TOO_LARGE",
                        "PDF size must not exceed 5 MB"
                    )
                );
            }

            return next(
                new AppError(
                    400,
                    "UPLOAD_ERROR",
                    "Invalid file upload"
                )
            );
        }

        if (error) {
            return next(error);
        }

        next();
    });
};
