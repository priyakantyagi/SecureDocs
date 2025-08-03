import { useEffect, useRef, useState } from "react";
import { supabase } from "../../supabaseClient";
import docs from "./MyDocs.module.css";
import docsRes from "./MyDocsRes.module.css";
import RenameModal from "../RenameModal/RenameModal";
import ShareModal from "../ShareModal/ShareModal";

const MyDocs = () => {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [menuIndex, setMenuIndex] = useState(null);
    const [toastVisible, setToastVisible] = useState(false);
    const dropdownRef = useRef(null);
    const [successMsg, setSuccessMsg] = useState("");
    const [renameFile, setRenameFile] = useState(null);
    const [shareFile, setShareFile] = useState(null);
    const [user, setUser] = useState(null);
    const [downloadMsg, setDownloadMsg] = useState(false);
    const [fileLoadStates, setFileLoadStates] = useState({}); // 

    const handleRenameSuccess = (updatedFile) => {
        setFiles((prevFiles) =>
            prevFiles.map((f) =>
                f.url === updatedFile.url ? updatedFile : f
            )
        );
        setSuccessMsg("File name changed successfully!");
        setTimeout(() => {
            setSuccessMsg("");
        }, 2000);
        setMenuIndex(null);
    };

    useEffect(() => {
        const fetchFiles = async () => {
            setLoading(true);
            const { data: { user }, error: userError } = await supabase.auth.getUser();
            setUser(user);
            if (userError || !user) {
                console.error("User not logged in:", userError);
                setFiles([]);
                setLoading(false);
                return;
            }

            const folderPath = `${user.id}/`;

            const { data, error } = await supabase
                .storage
                .from("secure-docs")
                .list(folderPath, {
                    limit: 100,
                    offset: 0,
                    sortBy: { column: "created_at", order: "desc" }
                });

            if (error) {
                console.error("Error listing files:", error.message);
                setFiles([]);
                setLoading(false);
                return;
            }

            const filesWithUrls = await Promise.all(
                data.map(async (file) => {
                    const { data: urlData } = await supabase
                        .storage
                        .from("secure-docs")
                        .createSignedUrl(folderPath + file.name, 60 * 60);

                    return {
                        name: file.name,
                        url: urlData?.signedUrl || null
                    };
                })
            );

            setFiles(filesWithUrls);
            setLoading(false);
        };

        fetchFiles();
    }, []);

    const handleDelete = async (fileName) => {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) return;

        const folderPath = `${user.id}/${fileName}`;
        const { error } = await supabase.storage.from("secure-docs").remove([folderPath]);

        if (error) {
            console.error("Delete failed:", error.message);
            return;
        }

        setFiles((prevFiles) => prevFiles.filter((f) => f.name !== fileName));
        setMenuIndex(null);
        setToastVisible(true);
        setTimeout(() => setToastVisible(false), 2500);
    };

    const handleDownload = async (fileUrl, fileName = "document") => {
        try {
            setDownloadMsg(true);
            setTimeout(() => setDownloadMsg(false), 1000);

            const response = await fetch(fileUrl);
            const blob = await response.blob();
            const blobUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = blobUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(blobUrl);
        } catch (err) {
            console.error("Download failed:", err);
        }
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setMenuIndex(null);
            }
        };

        if (menuIndex !== null) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [menuIndex]);

    return (
        <>
            <div className={docs.containerDocs}>
                <h2 className={docs.heading}>My Documents</h2>

                {toastVisible && (
                    <div style={{
                        position: "fixed",
                        top: "20px",
                        right: "20px",
                        backgroundColor: "#28a745",
                        color: "#fff",
                        padding: "20px",
                        fontSize: "18px",
                        borderRadius: "6px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                        zIndex: 9999
                    }}>
                        File deleted successfully!
                    </div>
                )}

                <div className={docs.rowDocs}>
                    {loading ? (
                        <div style={{ display: "flex", justifyContent: "center", marginTop: "60px" }}>
                            <div className={docs.spinner}></div>
                        </div>
                    ) : files.length === 0 ? (
                        <p>No documents found.</p>
                    ) : (
                        files.map((file, index) => {
                            const fileExt = file.name.split(".").pop().toLowerCase();
                            const isImage = ["jpg", "jpeg", "png", "gif", "webp"].includes(fileExt);
                            const isPdf = fileExt === "pdf";
                            const isLoaded = fileLoadStates[file.name];

                            return (
                                <div
                                    key={index}
                                    className={`${docs.col3} ${docsRes.colP12} ${docsRes.colM10} ${docsRes.colT10} ${docsRes.colB10} ${docsRes.colK10}  ${docs.fileCol}`}
                                    style={{
                                        position: "relative",
                                        backgroundColor: "#fff",
                                        borderRadius: "12px",
                                        paddingBottom: "40px",
                                    }}
                                >
                                    <a href={file.url} target="_blank" rel="noopener noreferrer">
                                        {!isLoaded && (
                                            <div style={{
                                                height: isPdf ? "300px" : "150px",
                                                display: "flex",
                                                justifyContent: "center",
                                                alignItems: "center"
                                            }}>
                                                <div className={docs.spinner}></div>
                                            </div>
                                        )}

                                        {isImage && (
                                            <img
                                                src={file.url}
                                                alt={file.name}
                                                onLoad={() =>
                                                    setFileLoadStates((prev) => ({ ...prev, [file.name]: true }))
                                                }
                                                style={{
                                                    width: "100%",
                                                    height: "auto",
                                                    borderRadius: "8px",
                                                    display: isLoaded ? "block" : "none"
                                                }}
                                            />
                                        )}

                                        {isPdf && (
                                            <embed
                                                src={file.url}
                                                type="application/pdf"
                                                width="100%"
                                                height="300px"
                                                onLoad={() =>
                                                    setFileLoadStates((prev) => ({ ...prev, [file.name]: true }))
                                                }
                                                style={{
                                                    borderRadius: "8px",
                                                    display: isLoaded ? "block" : "none"
                                                }}
                                            />
                                        )}
                                    </a>

                                    <div style={{
                                        marginTop: "20px",
                                        fontSize: "14px",
                                        fontWeight: "500",
                                        textAlign: "center",
                                        wordBreak: "break-word",
                                        color: "blue"
                                    }}>
                                        {file.name}
                                    </div>

                                    <div
                                        onClick={() => setMenuIndex(menuIndex === index ? null : index)}
                                        style={{
                                            position: "absolute",
                                            bottom: "10px",
                                            right: "10px",
                                            fontSize: "30px",
                                            cursor: "pointer",
                                            userSelect: "none"
                                        }}
                                    >
                                        ⋮
                                    </div>

                                    {menuIndex === index && (
                                        <div
                                            ref={dropdownRef}
                                            style={{
                                                position: "absolute",
                                                bottom: "45px",
                                                right: "10px",
                                                backgroundColor: "#fff",
                                                border: "1px solid #ccc",
                                                borderRadius: "6px",
                                                boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
                                                zIndex: 999
                                            }}
                                        >
                                            <div className={`${docs.menuItem} ${docs.rename}`}
                                                onClick={() => {
                                                    setRenameFile(file);
                                                    setMenuIndex(null);
                                                }}>
                                                Rename
                                            </div>
                                            <div className={`${docs.menuItem} ${docs.delete}`}
                                                onClick={() => handleDelete(file.name)}>
                                                Delete
                                            </div>
                                            <div className={`${docs.menuItem} ${docs.share}`}
                                                onClick={() => {
                                                    setShareFile(file);
                                                    setMenuIndex(null);
                                                }}>
                                                Share
                                            </div>
                                            <div className={`${docs.menuItem} ${docs.share}`}
                                                onClick={() => handleDownload(file.url)}>
                                                Download
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>

                {downloadMsg && (
                    <div style={{
                        position: "fixed",
                        top: "20px",
                        right: "20px",
                        backgroundColor: "#4CAF50",
                        color: "#fff",
                        padding: "20px",
                        borderRadius: "8px",
                        zIndex: 9999,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.2)"
                    }}>
                        Your download has started!
                    </div>
                )}

                {successMsg && (
                    <div style={{
                        position: "fixed",
                        top: "20px",
                        right: "20px",
                        backgroundColor: "#4CAF50",
                        color: "#fff",
                        padding: "30px 20px",
                        fontSize: "18px",
                        borderRadius: "6px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                        zIndex: 9999,
                    }}>
                        {successMsg}
                    </div>
                )}

                {renameFile && (
                    <RenameModal
                        file={renameFile}
                        onClose={() => setRenameFile(null)}
                        onRenameSuccess={handleRenameSuccess}
                        user={user}
                    />
                )}

                {shareFile && (
                    <ShareModal
                        file={shareFile}
                        onClose={() => setShareFile(null)}
                    />
                )}
            </div>
        </>
    );
};

export default MyDocs;
