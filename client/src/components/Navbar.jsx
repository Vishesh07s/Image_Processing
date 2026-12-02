import { Image } from "lucide-react";

const Navbar = () => {
  return (
    <nav className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">

      {/* Left Section */}
      <div className="flex items-center gap-3">

        <div className="bg-purple-600 p-2 rounded-lg">
          <Image className="text-white w-6 h-6" />
        </div>

        <div>
          <h1 className="text-xl font-bold text-gray-900">
            ImageOptima
          </h1>

          <p className="text-xs text-gray-500">
            Image Processing Service
          </p>
        </div>

      </div>

      {/* Right Section */}
      <div className="flex items-center gap-8 text-sm font-medium">

        <button className="text-purple-600 cursor-pointer">
          Process
        </button>

        <button className="text-gray-500 hover:text-purple-600 cursor-pointer">
          History
        </button>

        <button className="text-gray-500 hover:text-purple-600 cursor-pointer">
          About
        </button>

      </div>

    </nav>
  );
};

export default Navbar;