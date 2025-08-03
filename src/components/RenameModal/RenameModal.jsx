import { useState } from "react";
import { supabase } from "../../supabaseClient";
import rename from "./RenameModal.module.css";

const RenameModal = ({ file, onClose, onRenameSuccess, user }) => {
  const [newName, setNewName] = useState("");
  const [renaming, setRenaming] = useState(false); 

  const handleRename = async () => {
    if (!file || !file.name || !file.url) {
      console.error("Invalid file object.");
      return;
    }

    setRenaming(true);

    const fileExt = file.name.split(".").pop();
    const newFileName = `${newName}.${fileExt}`;

    const sourceKey = file.url.split("/object/sign/secure-docs/")[1].split("?")[0];
    const destinationKey = `${user.id}/${newFileName}`;

    try {
      const { error: copyError } = await supabase.storage
        .from("secure-docs")
        .copy(sourceKey, destinationKey);

      if (copyError) throw new Error(`Copy failed: ${copyError.message}`);

      const { error: deleteError } = await supabase.storage
        .from("secure-docs")
        .remove([sourceKey]);

      if (deleteError) throw new Error(`Delete failed: ${deleteError.message}`);

      onClose();
      onRenameSuccess({ ...file, name: newFileName });
    } catch (error) {
      console.error("Rename failed:", error.message);
    } finally {
      setRenaming(false);
    }
  };

  return (
    <div className={rename.modalOverlay}>
      <div className={rename.modal}>
        <h3>Rename File</h3>
        <input
          type="text"
          value={newName} 
          onChange={(e) => setNewName(e.target.value)} 
          placeholder="Enter new file name"
          disabled={renaming} 
        />
        <div className={rename.actions}>
          <button 
            className={`${rename.renameBtn}`}
            onClick={handleRename}
            disabled={renaming || !newName.trim()} 
          >
            {renaming ? "Renaming..." : "Save"} 
          </button>
          <button className={`${rename.cancelBtn}`} onClick={onClose} disabled={renaming}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default RenameModal;
