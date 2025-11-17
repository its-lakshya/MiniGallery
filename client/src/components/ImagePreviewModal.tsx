interface ImagePreviewModalProps {
  src: string;
  onClose: () => void;
}

const ImagePreviewModal = ({ src, onClose }: ImagePreviewModalProps) => {
  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl max-h-[90vh] mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-0 -right-8 text-white text-3xl hover:text-gray-300 transition cursor-pointer"
        >
          &times;
        </button>

        <img
          src={src}
          className="rounded-lg max-h-[90vh] mx-auto object-contain animate-scaleIn"
        />
      </div>
    </div>
  );
};

export default ImagePreviewModal;
