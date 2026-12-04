import { CloudUpload, FolderOpen, FileImage, X } from "lucide-react";
import { useState, useRef } from "react";

const ImageUploader = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];  //event object automatically passed to function
    //event.target -> woh input element jis par event hua 
    //evemt.target.files[0] -> user ki slected files ki list se pehli file
    if (!file) return;
    setSelectedFile(file);
    console.log(file);
  }
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h2 className="text-xl font-semibold">
        Upload Image
      </h2>
      <p className="text-sm text-gray-500 mt-1">
        Select an image to compress, resize or convert.
      </p>

      {selectedFile ? (
        // Selected image card
      <div className="mt-5 border border-gray-200 rounded-xl p-4 flex items-center gap-4">

  <div className="bg-purple-100 rounded-lg p-4">
    <FileImage className="w-8 h-8 text-purple-600" />
  </div>

  <div className="flex-1">
    <h3 className="font-semibold text-gray-800">
      {selectedFile.name}
    </h3>

    <p className="text-sm text-gray-500">
      {(selectedFile.size / 1024).toFixed(2)} KB
    </p>

    <p className="text-xs text-green-600 mt-1">
      Ready to process
    </p>
  </div>

  <button
    onClick={() => setSelectedFile(null)}
    className="text-gray-400 hover:text-red-500 cursor-pointer"
  >
    <X className="w-5 h-5" />
  </button>

</div>
      
) : (
          // Existing dashed upload container
              <div className="mt-5 border-2 border-dashed border-purple-300 rounded-xl bg-purple-50/30 p-10 flex flex-col items-center gap-3">
        <div className="bg-purple-100 rounded-full p-4">
          <CloudUpload className="w-8 h-8 text-purple-600" />
        </div>
        <h3 className="font-semibold text-gray-800">
          Drag & drop your image here
        </h3>
        <p className="text-sm text-gray-500">
          or click to browse files
        </p>
        <input type="file"accept="image/jpeg,image/png,image/webp" ref={fileInputRef} onChange={handleFileChange} className="hidden"/>
        <button onClick={() => fileInputRef.current.click()}
          className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-lg flex items-center gap-2 cursor-pointer">
          <FolderOpen className="w-5 h-5" />
          Browse Files
        </button>
        <p className="text-xs text-gray-400">
          Supports JPG, JPEG, PNG and WebP
        </p>
      </div>
)}
    </div>
  );
}
export default ImageUploader;