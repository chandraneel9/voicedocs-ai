from app.services.transcription_service import transcribe_audio
from app.services.rag_service import answer_question


def process_voice_question(file_path: str):
    """
    Transcribe a recorded voice question and
    send the resulting text to the RAG system.
    """

    transcription = transcribe_audio(
        file_path
    )

    segments = transcription["segments"]

    if not segments:
        return {
            "question": "",
            "answer": (
                "I could not understand the "
                "recorded question."
            ),
            "sources": [],
            "segments": []
        }

    question = " ".join(
        segment["text"].strip()
        for segment in segments
        if segment["text"].strip()
    )

    if not question:
        return {
            "question": "",
            "answer": (
                "I could not understand the "
                "recorded question."
            ),
            "sources": [],
            "segments": segments
        }

    result = answer_question(
        question
    )

    return {
        "question": question,
        "answer": result["answer"],
        "sources": result["sources"],
        "segments": segments
    }