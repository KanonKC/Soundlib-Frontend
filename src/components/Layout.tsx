import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "./ui/button";

interface LayoutProps {
	children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
	const location = useLocation();

	return (
		<div className="min-h-screen w-full h-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
			{/* Navigation */}
			<nav className="w-full border-b border-purple-800/20 bg-slate-900/50 backdrop-blur-sm">
				<div className="w-full px-4 py-4">
					<div className="flex items-center justify-between">
						<Link
							to="/"
							className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"
						>
							SoundLib
						</Link>
						<div className="flex items-center space-x-4">
							<Link to="/">
								<Button
									variant={
										location.pathname === "/"
											? "default"
											: "ghost"
									}
									className="text-white hover:bg-purple-800/20"
								>
									Library
								</Button>
							</Link>
							<Link to="/edit">
								<Button
									variant={
										location.pathname === "/edit"
											? "default"
											: "ghost"
									}
									className="text-white hover:bg-purple-800/20"
								>
									Edit
								</Button>
							</Link>
							<Link to="/upload">
								<Button
									variant={
										location.pathname === "/upload"
											? "default"
											: "ghost"
									}
									className="text-white hover:bg-purple-800/20"
								>
									Upload
								</Button>
							</Link>
						</div>
					</div>
				</div>
			</nav>

			{/* Main Content */}
			<main className="w-full px-16 py-8">{children}</main>
		</div>
	);
};

export default Layout;
