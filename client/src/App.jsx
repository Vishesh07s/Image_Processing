import Navbar from "./components/Navbar.jsx";
import ImageUploader from "./components/ImageUploader.jsx";
const App = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="max-w-7x1 mx-auto p-8">
        <ImageUploader/>
      </main>
    </div>
  );
};

export default App;