import useAuth from "@/utils/useAuth";

export default function SignOut() {
  const { signOut } = useAuth();
  
  const handleSignOut = async () => {
    await signOut({
      callbackUrl: "/account/signin",
      redirect: true,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 font-montserrat">RJB TRANZ</h1>
          <p className="text-blue-200 font-montserrat">Remittance Management System</p>
        </div>

        {/* Sign Out Confirmation */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
          <h2 className="text-2xl font-bold text-white mb-6 text-center font-montserrat">Sign Out</h2>
          
          <p className="text-blue-100 text-center mb-8 font-montserrat">
            Are you sure you want to sign out of your account?
          </p>

          <div className="space-y-4">
            <button
              onClick={handleSignOut}
              className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 font-montserrat"
            >
              Yes, Sign Out
            </button>
            
            <a
              href="/"
              className="w-full bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 block text-center font-montserrat"
            >
              Cancel
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}