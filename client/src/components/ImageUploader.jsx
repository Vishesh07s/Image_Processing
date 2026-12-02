import { CloudUpload, FolderOpen } from "lucide-react";

const imageUploader = () => {
  return (
    <div className="bg-white border-gray-200 rounded-xl p-6">
      <h2 className="text-xl font-semibold">
        Upload Image
      </h2>
      <p className="text-sm text-gray-500 mt-1">
        Select an image to compress, resize or convert.
      </p>
      <div className="mt-5 border-2 border-dashed border-purple-300 rounded-xl bg-purple-50/30 p-10 flex flex-col items-center gap-3">
        <div className="bg-purple-100 roiunded-full p-4">
          <CloudUpload className="w-8 h-8 text-purple-600" />
        </div>
        <h3 className="font-semibold text-gray-800">
          Drag & drop your image here
        </h3>
        <p className="text-sm text-gray-500">
          or click to browse files
        </p>
        <button className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-lg flex items-center gap-2 cursor-pointer">
          <FolderOpen className="w-5 h-5" />
          Browse Files
        </button>
        <p className="text-xs text-gray-400">
          Supports JPG, JPEG, PNG and WebP
        </p>
      </div>
    </div>
  );
}
export default imageUploader;