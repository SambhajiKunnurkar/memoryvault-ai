import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Analytics from "../components/Analytics";
import axios from "axios";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
import { Plus, Trash2, LogOut, FileText, Link as LinkIcon, Search, X, Upload, Image as ImageIcon, File, Sparkles, Mic, Square, Star, Bookmark } from "lucide-react";
function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  const [memories, setMemories] = useState([]);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("note");
  const [content, setContent] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [file, setFile] = useState(null);
const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
const [searching, setSearching] = useState(false);
const [summarizingId, setSummarizingId] = useState(null);
const [isRecording, setIsRecording] = useState(false);
const [activeFilter, setActiveFilter] = useState("All");

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` },
  };

  // Fetch all memories when the page loads
  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchMemories();
  }, []);

  const fetchMemories = async () => {
    try {
    
      const res = await axios.get(`${API_URL}/api/memories`, authHeaders);
      setMemories(res.data);
    } catch (err) {
      console.error("Failed to fetch memories:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMemory = async (e) => {
  e.preventDefault();
  if (!title.trim() && !file) return;

  setUploading(true);
  try {
    let res;
    if (type === "file") {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title);
      formData.append("content", content);

      res = await axios.post(
        "http://localhost:5000/api/memories/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
    } else {
      res = await axios.post(
        "http://localhost:5000/api/memories",
        { title, type, content, fileUrl },
        authHeaders
      );
    }

    setMemories([res.data, ...memories]);
    setTitle("");
    setContent("");
    setFileUrl("");
    setFile(null);
  } catch (err) {
    console.error("Failed to add memory:", err);
  } finally {
    setUploading(false);
  }
};

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/memories/${id}`, authHeaders);
      setMemories(memories.filter((m) => m._id !== id));
    } catch (err) {
      console.error("Failed to delete memory:", err);
    }
  };

  const handleToggle = async (id, field) => {
  try {
    const res = await axios.patch(
      `http://localhost:5000/api/memories/${id}/toggle`,
      { field },
      authHeaders
    );
    setMemories(memories.map((m) => (m._id === id ? res.data : m)));
  } catch (err) {
    console.error("Failed to toggle:", err);
  }
};
  const handleSearch = async (e) => {
  e.preventDefault();
  if (!searchQuery.trim()) {
    fetchMemories();
    return;
  }
  setSearching(true);
  try {
    const res = await axios.post(
      "http://localhost:5000/api/memories/search",
      { query: searchQuery },
      authHeaders
    );
    setMemories(res.data);
  } catch (err) {
    console.error("Search failed:", err);
  } finally {
    setSearching(false);
  }
};

const clearSearch = () => {
  setSearchQuery("");
  fetchMemories();
};

const handleSummarize = async (id) => {
  setSummarizingId(id);
  try {
    const res = await axios.post(
      `http://localhost:5000/api/memories/${id}/summarize`,
      {},
      authHeaders
    );
    setMemories(memories.map((m) => (m._id === id ? res.data : m)));
  } catch (err) {
    console.error("Failed to summarize:", err);
  } finally {
    setSummarizingId(null);
  }
};

const handleVoiceRecord = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice recording is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;

    const initialContent = content;

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(" ")
        .trim();

      setType("voice");
      setContent(initialContent ? `${initialContent} ${transcript}` : transcript);
      if (!title) {
        setTitle("Voice Note");
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const categories = ["All", "Favorites", "Bookmarked", ...new Set(memories.map((m) => m.category || "Personal"))];

const filteredMemories = memories.filter((m) => {
  if (activeFilter === "All") return true;
  if (activeFilter === "Favorites") return m.isFavorite;
  if (activeFilter === "Bookmarked") return m.isBookmarked;
  return m.category === activeFilter;
});

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      {/* Top Bar */}
      <div className="max-w-5xl mx-auto flex items-center justify-between border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold">MemoryVault AI</h1>
          <p className="text-slate-400 text-sm">Welcome back, {user.name || "User"}</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Log Out
        </button>
      </div>
      {/* Analytics Section */}
   <Analytics memories={memories} />

      <div className="max-w-5xl mx-auto mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left: Add New Memory Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-400" />
            Save a Memory
          </h2>

          <form onSubmit={handleAddMemory} className="space-y-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Type</label>
              <select
             value={type}
             onChange={(e) => setType(e.target.value)}
             className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
           >
             <option value="note">Text Note</option>
             <option value="link">Website / YouTube Link</option>
             <option value="file">Upload File (Image / PDF / Doc)</option>
             <option value="voice">Voice Note</option>
           </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Java Collections Notes"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            {type === "link" && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">URL</label>
                <input
                  type="url"
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}

            {type === "file" && (
           <div>
             <label className="block text-xs text-slate-400 mb-1">Choose File</label>
             <input
               type="file"
               required
               onChange={(e) => setFile(e.target.files[0])}
               className="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer"
             />
           </div>
         )}

         <div>
           <div className="flex items-center justify-between mb-1">
             <label className="block text-xs text-slate-400">Content / Notes</label>
             <button
               type="button"
               onClick={handleVoiceRecord}
               disabled={isRecording}
               className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-md transition cursor-pointer ${
                 isRecording
                   ? "bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse"
                   : "bg-slate-800 hover:bg-slate-700 text-slate-300"
               }`}
             >
               {isRecording ? (
                 <>
                   <Square className="w-3 h-3 fill-current" />
                   Listening...
                 </>
               ) : (
                 <>
                   <Mic className="w-3 h-3 text-indigo-400" />
                   Record Voice
                 </>
               )}
             </button>
           </div>
           <textarea
             rows="4"
             value={content}
             onChange={(e) => setContent(e.target.value)}
             placeholder="Write your note or click Record Voice..."
             className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
           />
         </div>

            
            <button
           type="submit"
           disabled={uploading}
           className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg text-sm font-medium transition cursor-pointer"
         >
           {uploading ? "Uploading & Analyzing..." : "Save to Vault"}
         </button>
          </form>
        </div>

        {/* Right: Saved Memories List */}
        <div className="md:col-span-2 space-y-4">
        {/* AI Search Bar */}
       <form onSubmit={handleSearch} className="flex gap-2">
         <div className="relative flex-1">
           <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
           <input
             type="text"
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             placeholder='Ask AI: "Show me my Java interview notes..."'
             className="w-full pl-10 pr-9 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
           />
           {searchQuery && (
             <button
               type="button"
               onClick={clearSearch}
               className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
             >
               <X className="w-4 h-4" />
             </button>
           )}
         </div>
         <button
           type="submit"
           disabled={searching}
           className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl text-sm font-medium transition cursor-pointer"
         >
           {searching ? "Searching..." : "Search"}
         </button>
       </form>
       {/* Filter Pills */}
       <div className="flex flex-wrap gap-2">
         {categories.map((cat) => (
           <button
             key={cat}
             onClick={() => setActiveFilter(cat)}
             className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
               activeFilter === cat
                 ? "bg-indigo-600 text-white"
                 : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
             }`}
           >
             {cat}
           </button>
         ))}
       </div>
          <h2 className="text-lg font-semibold">
            Your Memories ({filteredMemories.length})
          </h2>

          {loading ? (
            <p className="text-slate-400 text-sm">Loading your vault...</p>
          ) : filteredMemories.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-sm">
              No memories saved yet. Add your first note or link on the left!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredMemories.map((memory) => (
                <div
                  key={memory._id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex justify-between items-start gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      {memory.type === "link" ? (
                        <LinkIcon className="w-4 h-4 text-sky-400" />
                      ) : (
                        <FileText className="w-4 h-4 text-indigo-400" />
                      )}
                      <h3 className="font-semibold text-base">{memory.title}</h3>
                      <span className="text-xs px-2 py-0.5 bg-slate-800 text-slate-300 rounded-full">
                        {memory.category}
                      </span>
                    </div>

                    {memory.fileUrl && memory.type === "image" && (
                   <img
                     src={memory.fileUrl}
                     alt={memory.title}
                     className="mt-2 max-h-48 rounded-lg border border-slate-800 object-cover"
                   />
                 )}

                 {memory.fileUrl && memory.type !== "image" && (
                   <a
                     href={memory.fileUrl}
                     target="_blank"
                     rel="noreferrer"
                     className="text-xs text-sky-400 hover:underline block"
                   >
                     {memory.type === "pdf" ? "Open PDF Document ↗" : memory.fileUrl}
                   </a>
                 )}

                    {memory.content && (
                      <p className="text-slate-300 text-sm whitespace-pre-line">
                        {memory.content}
                      </p>
                    )}


                    {memory.tags && memory.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {memory.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="text-xs px-2 py-0.5 bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 rounded-md"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* AI Summary Section */}
                 {memory.summary ? (
                   <div className="mt-3 p-3.5 bg-slate-950/70 border border-indigo-500/20 rounded-xl space-y-2 text-xs">
                     <p className="text-indigo-300 font-semibold flex items-center gap-1.5">
                       <Sparkles className="w-3.5 h-3.5" />
                       AI Summary
                     </p>
                     <p className="text-slate-300 leading-relaxed">{memory.summary}</p>

                     {memory.keyPoints?.length > 0 && (
                       <div>
                         <p className="text-slate-400 font-medium mb-1">Key Points:</p>
                         <ul className="list-disc list-inside text-slate-300 space-y-0.5">
                           {memory.keyPoints.map((pt, i) => (
                             <li key={i}>{pt}</li>
                           ))}
                         </ul>
                       </div>
                     )}

                     {memory.actionItems?.length > 0 && (
                       <div>
                         <p className="text-slate-400 font-medium mb-1">Action Items:</p>
                         <ul className="list-disc list-inside text-emerald-300 space-y-0.5">
                           {memory.actionItems.map((item, i) => (
                             <li key={i}>{item}</li>
                           ))}
                         </ul>
                       </div>
                     )}
                   </div>
                 ) : (
                   <button
                     onClick={() => handleSummarize(memory._id)}
                     disabled={summarizingId === memory._id}
                     className="mt-2 inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 rounded-lg transition cursor-pointer disabled:opacity-50"
                   >
                     <Sparkles className="w-3.5 h-3.5" />
                     {summarizingId === memory._id ? "Summarizing..." : "Summarize with AI"}
                   </button>
                 )}
                  </div>

                  <div className="flex items-center gap-2">
                 <button
                   onClick={() => handleToggle(memory._id, "isFavorite")}
                   className={`transition cursor-pointer ${
                     memory.isFavorite ? "text-amber-400" : "text-slate-500 hover:text-amber-400"
                   }`}
                   title="Favorite"
                 >
                   <Star className={`w-4 h-4 ${memory.isFavorite ? "fill-current" : ""}`} />
                 </button>

                 <button
                   onClick={() => handleToggle(memory._id, "isBookmarked")}
                   className={`transition cursor-pointer ${
                     memory.isBookmarked ? "text-sky-400" : "text-slate-500 hover:text-sky-400"
                   }`}
                   title="Bookmark"
                 >
                   <Bookmark className={`w-4 h-4 ${memory.isBookmarked ? "fill-current" : ""}`} />
                 </button>

                 <button
                   onClick={() => handleDelete(memory._id)}
                   className="text-slate-500 hover:text-red-400 transition cursor-pointer"
                   title="Delete memory"
                 >
                   <Trash2 className="w-4 h-4" />
                 </button>
               </div>
                  
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;