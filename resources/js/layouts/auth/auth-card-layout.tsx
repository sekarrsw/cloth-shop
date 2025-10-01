import AppLogo from '@/components/app-logo';
import AppLogoIcon from '@/components/app-logo-icon';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { type PropsWithChildren } from 'react';

export default function AuthCardLayout({
    children,
    title,
    description,
}: PropsWithChildren<{
    name?: string;
    title?: string;
    description?: string;
}>) {
    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center gap-6 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6 md:p-10 overflow-hidden">
            {/* Background decorative elements */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(120,119,198,0.3),transparent_50%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_75%,rgba(236,72,153,0.3),transparent_50%)]" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-full blur-3xl" />

            <div className="relative flex w-full max-w-md flex-col gap-6 z-10">
                <Link
                    href="/dashboard"
                    className="flex items-center gap-2 self-center font-medium text-white hover:text-gray-200 transition-colors duration-300 group"
                >
                    <div className="flex  w-12 items-center justify-centertransition-all duration-300 group-hover:scale-110">
                        <AppLogo  />
                    </div>
                </Link>

                <div className="flex flex-col gap-6">
                    <Card className="rounded-2xl bg-white/95 backdrop-blur-xl border-0 shadow-2xl shadow-black/10 hover:shadow-3xl transition-all duration-500 hover:bg-white/98">
                        <CardHeader className="px-10 pt-10 pb-2 text-center">
                            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                                {title}
                            </CardTitle>
                            <CardDescription className="text-slate-600 text-base mt-2">
                                {description}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-10 py-8">
                            {children}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
