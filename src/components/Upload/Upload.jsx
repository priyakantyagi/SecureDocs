import upload from "./Upload.module.css";
import upRes from "./UpRes.module.css";
import { useRef, useState } from "react";

const Upload = () => {
    const fileInputRef = useRef();
    const [fileName, setFileName] = useState("No file chosen");
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploadStatus, setUploadStatus] = useState("");

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setSelectedFile(file);
        setFileName(file?.name || "No file chosen");
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            setUploadStatus("Please select a file first.");
            return;
        }

        setUploadStatus(`✅ "${selectedFile.name}" is ready. (No upload logic implemented)`);
    };

    return (
        <>
            <div className={upload.containerUpload}>
                <div className={upload.rowupload}>
                    <div className={upload.heading}>
                        <h3>Please upload your file here</h3>

                        <div className={`${upload.col12} ${upload.uploadCol} ${upRes.colT12} ${upRes.colM12} ${upRes.colP12}`}>
                            {/* Hidden File Input */}
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                style={{ display: "none" }}
                            />

                            {/* Styled File Picker */}
                            <div className={upload.filePickerWrapper}>
                                <button
                                    onClick={() => fileInputRef.current.click()}
                                    className={upload.uploadbtn}
                                >
                                    Choose File
                                </button>
                                <span className={upload.filename}>{fileName}</span>
                            </div>

                            {/* Upload Button */}
                            <div className={upload.uploadButtonWrapper}>
                                <input
                                    type="button"
                                    value="Upload"
                                    className={upload.uploadBtun}
                                    onClick={handleUpload}
                                />
                            </div>

                            {/* Upload Status */}
                            {uploadStatus && (
                                <p className={upload.uploadStatus}>{uploadStatus}</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Upload;
