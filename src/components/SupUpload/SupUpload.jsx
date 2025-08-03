import upload from "./SupUpload.module.css";
import upRes from "./SupUploadRes.module.css";
import { useRef, useState } from "react";
import { supabase } from "../../supabaseClient";



const SupUpload = () => {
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

        // Get the currently logged-in user
        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
            setUploadStatus("❌ User not logged in.");
            return;
        }

        const fileExt = selectedFile.name.split(".").pop();
        const filePath = `${user.id}/${Date.now()}.${fileExt}`; // 

        const { data, error } = await supabase.storage
            .from("secure-docs") // 
            .upload(filePath, selectedFile, {
                cacheControl: "3600",
                upsert: false,
            });

        if (error) {
            setUploadStatus("Upload failed: " + error.message);
        } else {
            setUploadStatus(`"${selectedFile.name}" uploaded successfully.`);
        }
    };

    return (
        <>
            <div className={upload.containerUpload}>
                <div className={upload.rowupload}>
                    <div className={`${upload.heading} ${upRes.heading}`}>
                        <h3>Please upload your file here</h3>

                        <div className={`${upload.col12} ${upload.uploadCol} ${upRes.colT12} ${upRes.colM12} ${upRes.colP12}`}>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                style={{ display: "none" }}
                            />

                            <div className={`${upload.filePickerWrapper} ${upRes.filePickerWrapper}`}>
                                <button
                                    onClick={() => fileInputRef.current.click()}
                                    className={`${upload.chooseBtn}`}
                                >
                                    Choose File
                                </button> 
                                <span className={`${upload.filename} ${upRes.filename}`}>{fileName}</span>
                            </div>

                            <div className={`${upload.uploadButtonWrapper}`}>
                                <input
                                    type="button"
                                    value="Upload"
                                    className={`${upload.uploadBtun}`}
                                    onClick={handleUpload}
                                />
                            </div>

                            {uploadStatus && (
                                <p className={`${upload.uploadStatus} ${upRes.uploadStatus}`}>{uploadStatus}</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default SupUpload;
