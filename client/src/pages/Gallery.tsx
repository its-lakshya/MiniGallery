import axios from "axios";
import { useEffect, useState } from "react";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";
import ImagePreviewModal from "../components/ImagePreviewModal";
import UploadModal from "../components/UploadModal";

interface ImageMeta {
  id: string;
  filename: string;
  mimetype: string;
}

const GalleryPage = () => {
  const [images, setImages] = useState<ImageMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [imageToDelete, setImageToDelete] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const fetchImages = async () => {
    setLoading(true);
    const res = await axios.get("http://localhost:3000/images");
    setImages(res.data);
    setLoading(false);
  };

  const deleteImage = async (id: string) => {
    await axios.delete(`http://localhost:3000/images/${id}`);
    fetchImages();
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      fetchImages();
    };

    load();
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <button
        onClick={() => setIsModalOpen(true)}
        className="px-4 py-2 bg-blue-600 text-white rounded mb-6 hover:bg-blue-700 transition"
      >
        Upload Image
      </button>

      {isModalOpen && (
        <UploadModal
          onClose={() => setIsModalOpen(false)}
          onUploaded={fetchImages}
        />
      )}

      {!loading && images.length === 0 && (
        <div className="text-center text-gray-500 mt-20">
          <p className="text-lg font-medium">No images yet</p>
          <p className="text-sm">Click “Upload Image” to add one.</p>
        </div>
      )}

      <div className="columns-2 sm:columns-3 md:columns-4 gap-4 space-y-4">
        {loading &&
          Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse bg-gray-300 h-40 rounded-lg w-full"
            ></div>
          ))}

        {!loading &&
          images.map((img) => (
            <div
              key={img.id}
              className="relative group overflow-hidden rounded-lg shadow"
            >
              <img
                src={`http://localhost:3000/images/${img.id}`}
                alt={img.filename}
                onClick={() =>
                  setPreviewImage(`http://localhost:3000/images/${img.id}`)
                }
                className="w-full h-48 object-cover rounded-lg transition-transform duration-300 group-hover:scale-105 cursor-pointer"
              />

              <button
                onClick={() => {
                  setImageToDelete(img.id);
                  setShowDeleteModal(true);
                }}
                className="absolute top-3 right-3 bg-red-600 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition cursor-pointer"
              >
                Delete
              </button>
            </div>
          ))}
      </div>

      {showDeleteModal && imageToDelete && (
        <ConfirmDeleteModal
          onClose={() => setShowDeleteModal(false)}
          onConfirm={async () => {
            await deleteImage(imageToDelete);
            setShowDeleteModal(false);
            setImageToDelete(null);
          }}
        />
      )}

      {previewImage && (
        <ImagePreviewModal
          src={previewImage}
          onClose={() => setPreviewImage(null)}
        />
      )}
    </div>
  );
};

export default GalleryPage;
