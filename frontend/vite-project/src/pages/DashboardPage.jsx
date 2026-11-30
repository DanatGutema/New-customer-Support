import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

import AdminDashboard    from "./dashboard/AdminDashboard";
import DirectorDashboard from "./director/DirectorDashboard";
import ManagerDashboard  from "./dashboard/ManagerDashboard";
import SupportDashboard  from "./support/PSSupportDashboard";
import CustomerDashboard from "./customer/CustomerDashboard";

export default function DashboardPage() {
    const { user, loading } = useAuth();

    // Still resolving session — ProtectedRoute already shows the loading state
    if (loading || !user) return null;

    // System Admin
    if (user.isSAdmin || user.role === "SYSTEM_ADMIN" || user.userType === "SYSTEM_ADMIN") {
        return <AdminDashboard />;
    }

    // Director
    if (user.isDirector || user.role === "DIRECTOR" || user.userType === "DIRECTOR") {
        return <DirectorDashboard />;
    }

    // Manager
    if (user.isManager || user.role === "MANAGER" || user.userType === "MANAGER" || user.managerType) {
        return <ManagerDashboard />;
    }

    // PS Support Agent
    if (user.isPSsupport || user.role === "PS_SUPPORT" || user.userType === "PS_SUPPORT") {
        return <SupportDashboard />;
    }

    // Customer — redirect to customer dashboard
    if (user.partyType === "CUSTOMER" || user.isCustomer) {
        return <Navigate to="/customer/dashboard" replace />;
    }

    // Fallback — authenticated but no role assigned
    return (
        <div className="flex min-h-[60vh] items-center justify-center p-8">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
                <p className="text-sm font-semibold text-amber-700">No dashboard assigned</p>
                <p className="mt-2 text-xs text-amber-600">
                    Your account does not have a role assigned yet.
                    Contact your system administrator.
                </p>
            </div>
        </div>
    );
}
