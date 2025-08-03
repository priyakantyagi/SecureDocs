import React, { useState, useEffect } from "react";
import share from "./ShareModal.module.css";
import { supabase } from "../../supabaseClient";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaWhatsapp, FaTelegramPlane, FaFacebookF, FaTwitter, FaLinkedinIn, FaCopy } from 'react-icons/fa';

const ShareModal = ({ file, onClose }) => {
    if (!file) return null;

    const [copyBtnText, setCopyBtnText] = useState("Copy Link");
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        // Detect mobile device
        setIsMobile(window.innerWidth < 768);
    }, []);

    // Get public URL
    const getPublicUrl = (fileUrl) => {
        const path = fileUrl.split("/object/sign/secure-docs/")[1]?.split("?")[0];
        const { data } = supabase.storage.from("secure-docs").getPublicUrl(path);
        return data.publicUrl;
    };

    const publicUrl = getPublicUrl(file.url);

    // Mobile sharing (system dialog)
    const handleMobileShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: "SecureDocs File",
                    text: "Check out this file:",
                    url: publicUrl,
                });
                toast.success("Shared successfully!");
            } catch (error) {
                toast.error("Sharing cancelled or failed.");
                console.error("Share failed:", error);
            }
        } else {
            toast.warning("Sharing not supported on this device.");
        }
    };

    // Social Share Handlers
    const handleWhatsAppShare = () => {
        const whatsappUrl = `https://wa.me/?text=Check out this file: ${publicUrl}`;
        window.open(whatsappUrl, "_blank");
    };

    const handleTelegramShare = () => {
        const telegramUrl = `https://t.me/share/url?url=${publicUrl}&text=Check out this file`;
        window.open(telegramUrl, "_blank");
    };

    const handleFacebookShare = () => {
        const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${publicUrl}`;
        window.open(fbUrl, "_blank");
    };

    const handleTwitterShare = () => {
        const twUrl = `https://twitter.com/intent/tweet?url=${publicUrl}&text=Check+out+this+file`;
        window.open(twUrl, "_blank");
    };

    const handleLinkedInShare = () => {
        const liUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${publicUrl}`;
        window.open(liUrl, "_blank");
    };

    const handleCopy = () => {
        if (publicUrl) {
            navigator.clipboard.writeText(publicUrl)
                .then(() => {
                    setCopyBtnText("Copied!");
                    toast.success("Link copied to clipboard!");
                    setTimeout(() => setCopyBtnText("Copy Link"), 2000);
                })
                .catch((err) => {
                    toast.error("Failed to copy link.");
                    console.error(err);
                });
        } else {
            toast.warning("Link not available!");
        }
    };

    return (
        <div className={share.modalOverlay}>
            <div className={share.modalContent}>
                <h2>Share File</h2>
                <p>Share this file using:</p>

                <div className={share.buttonGroup}>
                    {isMobile && navigator.share ? (
                        <button onClick={handleMobileShare}>Share via System</button>
                    ) : (
                        <>
                            <button onClick={handleWhatsAppShare}><FaWhatsapp /> WhatsApp</button>
                            <button onClick={handleTelegramShare}><FaTelegramPlane /> Telegram</button>
                            <button onClick={handleFacebookShare}><FaFacebookF /> Facebook</button>
                            <button onClick={handleTwitterShare}><FaTwitter /> Twitter</button>
                            <button onClick={handleLinkedInShare}><FaLinkedinIn /> LinkedIn</button>
                            <button onClick={handleCopy}><FaCopy /> {copyBtnText}</button>
                        </>
                    )}
                </div>

                <button className={share.closeBtn} onClick={onClose}>Close</button>
            </div>
        </div>
    );
};

export default ShareModal;
