import { useRef, useState } from "react";
import {
  Upload,
  FileText,
  Music,
  Video,
  X,
} from "lucide-react";

const API_BASE_URL = "http://10.42.0.254:8000";

function UploadPanel({
  onClose,
  onUpload,
}) {
  const inputRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function handleFiles(files) {
    if (!files || files.length === 0) {
      return;
    }

    setIsUploading(true);
    setUploadError("");

    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();

        // IMPORTANT:
        // Backend expects the multipart field to be named "file".
        formData.append("file", file);

        const response = await fetch(
          `${API_BASE_URL}/api/documents/upload`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (!response.ok) {
          throw new Error(
            `Upload failed for ${file.name} (${response.status})`
          );
        }

        // Backend currently returns JSON.
        // We don't need the response body for the UI yet.
        await response.json();

        // Only add the file to the frontend library
        // after the backend successfully accepts it.
        onUpload(file);
      }

      onClose();
    } catch (error) {
      console.error("Upload error:", error);

      setUploadError(
        error.message ||
          "Could not upload the file. Please try again."
      );
    } finally {
      setIsUploading(false);
    }
  }

  function handleDrop(event) {
    event.preventDefault();

    setIsDragging(false);

    handleFiles(event.dataTransfer.files);
  }

  return (
    <div className="modal-backdrop">
      <div className="upload-modal">
        <div className="upload-modal-header">
          <div>
            <h3>Upload to VoiceDocs</h3>
            <p>
              Add documents, audio recordings or videos.
            </p>
          </div>

          <button
            className="close-button"
            onClick={onClose}
            disabled={isUploading}
          >
            <X size={19} />
          </button>
        </div>

        <div
          className={`drop-zone ${
            isDragging ? "dragging" : ""
          }`}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => {
            if (!isUploading) {
              inputRef.current?.click();
            }
          }}
        >
          <div className="drop-icon">
            <Upload size={30} />
          </div>

          {isUploading ? (
            <>
              <h4>Uploading...</h4>

              <p>
                Processing your file. Please wait.
              </p>
            </>
          ) : (
            <>
              <h4>
                Drop files here or click to browse
              </h4>

              <p>
                PDF, TXT, MP3, WAV, MP4 and other
                supported formats
              </p>
            </>
          )}

          <input
            ref={inputRef}
            type="file"
            hidden
            multiple
            accept=".pdf,.txt,.mp3,.wav,.m4a,.mp4,.mov"
            disabled={isUploading}
            onChange={(event) =>
              handleFiles(event.target.files)
            }
          />
        </div>

        {uploadError && (
          <div
            style={{
              marginTop: "12px",
              padding: "10px 12px",
              borderRadius: "8px",
              fontSize: "13px",
              color: "#ff6b6b",
              background: "rgba(255, 107, 107, 0.08)",
            }}
          >
            {uploadError}
          </div>
        )}

        <div className="upload-info">
          <div>
            <FileText size={17} />
            Documents
          </div>

          <div>
            <Music size={17} />
            Audio
          </div>

          <div>
            <Video size={17} />
            Video
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadPanel;