import axios, { AxiosError } from "axios";
import { useCallback, useState } from "react";

interface Props {
  onClose: () => void;
  onUploaded: () => void;
}

const UploadModal = ({ onClose, onUploaded }: Props) => {
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const reset = useCallback(() => {
    setProgress(0);
    setDragging(false);
    setError("");
  }, []);

  const uploadFile = useCallback(
    async (file: File) => {
      setError("");

      if (!["image/jpeg", "image/png"].includes(file.type)) {
        setError("Only JPEG and PNG files are allowed.");
        return;
      }

      if (file.size > 3 * 1024 * 1024) {
        setError("File must be less than 3MB.");
        return;
      }

      const formData = new FormData();
      formData.append("image", file);

      try {
        await axios.post("http://localhost:3000/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (event) => {
            if (event.total) {
              const percent = Math.round((event.loaded * 100) / event.total);
              setProgress(percent);
            }
          },
        });

        reset();
        onUploaded();
        onClose();
      } catch (err) {
        const axiosErr = err as AxiosError<{ error: string }>;
        setError(axiosErr.response?.data?.error || "Upload failed. Try again.");
      }
    },
    [onUploaded, onClose, reset]
  );

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragging(false);

      const file = e.dataTransfer.files?.[0];
      if (file) uploadFile(file);
    },
    [uploadFile]
  );

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-[90%] max-w-md shadow-xl transform transition-all animate-fadeIn">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Upload Image</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-900 text-2xl leading-none cursor-pointer"
          >
            &times;
          </button>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-6 text-center transition
            ${dragging ? "border-blue-500 bg-blue-50" : "border-gray-300"}`}
        >
          <p className="text-gray-600 mb-2">Drag & drop your image here</p>
          <p className="text-gray-400 text-sm mb-4">or</p>

          <label className="cursor-pointer px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
            Choose File
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>
        </div>

        {error && (
          <div className="mt-4 bg-red-100 text-red-700 px-3 py-2 rounded-md border border-red-300 text-sm">
            {error}
          </div>
        )}

        {progress > 0 && (
          <div className="w-full mt-4 bg-gray-200 rounded-full h-3">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        <button
          onClick={() => {
            reset();
            onClose();
          }}
          className="mt-6 w-full py-2 border rounded-lg hover:bg-gray-100"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default UploadModal;
