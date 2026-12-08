import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
      <div className="max-w-4xl mx-auto flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold">MemoryVault AI</h1>
          <p className="text-slate-400 text-sm">Welcome back, {user.name || "User"}</p>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm transition cursor-pointer"
        >
          Log Out
        </button>
      </div>

      <div className="max-w-4xl mx-auto mt-10 text-center text-slate-400">
        Your vault is ready! Next, we will add file uploads, notes, and AI search here.
      </div>
    </div>
  );
}

export default Dashboard;