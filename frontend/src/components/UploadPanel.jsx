import { useRef, useState } from "react";
import {
  Upload,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { uploadDocument } from "../services/api";

function UploadPanel({ onClose, onUpload }) {
  const inputRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [uploadProgress, setUploadProgress] = useState("");

  // Handle selected or dropped files
  async function handleFiles(files) {
    if (!files || files.length === 0) {
      return;
    }

    if (isUploading) return;

    setIsUploading(true);
    setUploadError("");
    setUploadSuccess("");
    setUploadProgress("");

    let successCount = 0;
    const errors = [];

    const selectedFiles = Array.from(files);

    try {
      for (const file of selectedFiles) {
        // Currently the backend supports PDF uploads only
        if (!file.name.toLowerCase().endsWith(".pdf")) {
          errors.push(
            `${file.name}: Only PDF files are supported currently.`
          );
          continue;
        }

        // Maximum file size: 50 MB
        if (file.size > 50 * 1024 * 1024) {
          errors.push(
            `${file.name}: File size exceeds 50 MB.`
          );
          continue;
        }

        if (file.size === 0) {
          errors.push(
            `${file.name}: File is empty.`
          );
          continue;
        }

        try {
          setUploadProgress(
            `Uploading ${file.name}...`
          );

          // Send file to FastAPI
          const result = await uploadDocument(file);

          // Verify backend indexing response
          if (!result || result.success !== true) {
            throw new Error(
              "Backend did not confirm successful indexing."
            );
          }

          successCount++;

          // Preserve the original File as the first callback argument
          // and provide backend processing information as the second.
          if (onUpload) {
            onUpload(file, result);
          }

        } catch (error) {
          console.error(
            `Failed to upload ${file.name}:`,
            error
          );

          const message =
            error.response?.data?.detail ||
            error.message ||
            "Upload failed";

          errors.push(`${file.name}: ${message}`);
        }
      }

      if (successCount > 0) {
        setUploadSuccess(
          `${successCount} file(s) uploaded and indexed successfully.`
        );
      }

      if (errors.length > 0) {
        setUploadError(errors.join("\n"));
      }

      if (successCount > 0 && errors.length === 0) {
        setTimeout(() => {
          onClose?.();
        }, 1000);
      }

    } finally {
      setIsUploading(false);
      setUploadProgress("");
      
      // Allow selecting the same file again
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  // Drag and drop
  function handleDrop(event) {
    event.preventDefault();

    setIsDragging(false);

    if (!isUploading) {
      handleFiles(event.dataTransfer.files);
    }
  }

  return (
    <div className="modal-backdrop">
      <div className="upload-modal">

        {/* Header */}
        <div className="upload-modal-header">
          <div>
            <h3>Upload to VoiceDocs</h3>

            <p>
              Upload PDF documents for AI processing
              and semantic search.
            </p>
          </div>

          <button
            className="close-button"
            onClick={onClose}
            disabled={isUploading}
            type="button"
          >
            <X size={19} />
          </button>
        </div>

        {/* Drop Zone */}
        <div
          className={`drop-zone ${
            isDragging ? "dragging" : ""
          }`}
          onDragOver={(event) => {
            event.preventDefault();

            if (!isUploading) {
              setIsDragging(true);
            }
          }}
          onDragLeave={() => {
            setIsDragging(false);
          }}
          onDrop={handleDrop}
          onClick={() => {
            if (!isUploading) {
              inputRef.current?.click();
            }
          }}
          style={{
            cursor: isUploading ? "not-allowed" : "pointer",
            opacity: isUploading ? 0.7 : 1,
          }}
        >
          <div className="drop-icon">
            {isUploading ? (
              <Loader2
                size={30}
                className="upload-spinner"
              />
            ) : (
              <Upload size={30} />
            )}
          </div>

          {isUploading ? (
            <>
              <h4>Processing your document...</h4>

              <p>
                {uploadProgress}
              </p>
            </>
          ) : (
            <>
              <h4>
                Drop PDF files here or click to browse
              </h4>

              <p>
                Supported format: PDF
              </p>

              <p>
                Maximum file size: 50 MB per file
              </p>
            </>
          )}

          <input
            ref={inputRef}
            type="file"
            hidden
            multiple
            accept=".pdf,application/pdf"
            disabled={isUploading}
            onChange={(event) => {
              handleFiles(event.target.files);
            }}
          />
        </div>

        {/* Success Message */}
        {uploadSuccess && (
          <div
            style={{
              marginTop: "12px",
              padding: "12px",
              borderRadius: "8px",
              color: "#22c55e",
              background: "rgba(34, 197, 94, 0.08)",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "13px",
            }}
          >
            <CheckCircle size={17} />

            <span>{uploadSuccess}</span>
          </div>
        )}

        {/* Error Message */}
        {uploadError && (
          <div
            style={{
              marginTop: "12px",
              padding: "12px",
              borderRadius: "8px",
              color: "#ff6b6b",
              background: "rgba(255, 107, 107, 0.08)",
              display: "flex",
              alignItems: "flex-start",
              gap: "8px",
              fontSize: "13px",
              whiteSpace: "pre-line",
            }}
          >
            <AlertCircle size={17} />

            <span>{uploadError}</span>
          </div>
        )}

        {/* Upload Information */}
        <div className="upload-info">
          <div>
            <FileText size={17} />
            PDF Documents
          </div>
        </div>

      </div>
    </div>
  );
}

export default UploadPanel;
