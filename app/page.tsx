import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-24 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl text-center space-y-8">
        <h1 className="text-6xl font-bold text-gray-900">
          Avatar Studio
        </h1>
        <p className="text-xl text-gray-700">
          Build interactive avatar-driven user experiences without coding
        </p>
        
        <div className="flex gap-4 justify-center pt-8">
          <Link 
            href="/projects"
            className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
          >
            View Projects
          </Link>
          <Link 
            href="/editor"
            className="px-8 py-4 bg-white text-blue-600 border-2 border-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
          >
            Open Editor
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
          <div className="p-6 bg-white rounded-lg shadow-md">
            <h3 className="font-semibold text-lg mb-2">Visual Editor</h3>
            <p className="text-gray-600">Drag-and-drop interface for building avatar experiences</p>
          </div>
          <div className="p-6 bg-white rounded-lg shadow-md">
            <h3 className="font-semibold text-lg mb-2">AI-Powered</h3>
            <p className="text-gray-600">Integrate GPT-4 and Claude for intelligent conversations</p>
          </div>
          <div className="p-6 bg-white rounded-lg shadow-md">
            <h3 className="font-semibold text-lg mb-2">Ready to Deploy</h3>
            <p className="text-gray-600">Export as embeds or standalone applications</p>
          </div>
        </div>
      </div>
    </main>
  );
}
