import os
import uuid
from pathlib import Path

from fastapi import APIRouter, File, UploadFile, HTTPException

from app.services.pdf_service import extract_text_from_pdf
from app.services.vector_service import add_pdf_chunks


router = APIRouter(
    prefix="/api/documents",
    tags=["Documents"]
)

# Absolute upload directory inside backend
BACKEND_DIR = Path(__file__).resolve().parents[2]
UPLOAD_DIR = BACKEND_DIR / "uploads"

MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB


@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file was provided"
        )

    original_filename = Path(file.filename).name

    if not original_filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported currently"
        )

    try:
        file_content = await file.read(MAX_FILE_SIZE + 1)

        if len(file_content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="File size exceeds 50 MB"
            )

        if not file_content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded PDF is empty"
            )

        UPLOAD_DIR.mkdir(
            parents=True,
            exist_ok=True
        )

        unique_filename = (
            f"{uuid.uuid4()}_{original_filename}"
        )

        file_path = UPLOAD_DIR / unique_filename

        with open(file_path, "wb") as output_file:
            output_file.write(file_content)

        # Extract text from PDF
        pages = extract_text_from_pdf(str(file_path))

        if not pages:
            file_path.unlink(missing_ok=True)

            raise HTTPException(
                status_code=422,
                detail="No readable text found in PDF"
            )

        # Generate embeddings and index chunks
        indexed_chunks = add_pdf_chunks(
            original_filename,
            pages
        )

        return {
            "success": True,
            "filename": original_filename,
            "stored_filename": unique_filename,
            "source_type": "pdf",
            "indexed_chunks": indexed_chunks,
            "page_count": len(pages),
            "message": "PDF uploaded and indexed successfully"
        }

    except HTTPException:
        raise

    except Exception as error:

        if "file_path" in locals() and file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=500,
            detail=f"Failed to process PDF: {str(error)}"
        )

    finally:
      await file.close()
