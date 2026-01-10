import React from 'react';
import Sidebar from './Sidebar';

export default function DashboardLayout({ children }) {
    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />
            <main className="flex-1 lg:ml-64 pt-16 lg:pt-0 min-h-screen">
                <div className="h-full w-full">
                    {children}
                </div>
            </main>
        </div>
    );
}

