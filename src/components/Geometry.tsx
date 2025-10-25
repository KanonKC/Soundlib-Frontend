import React, { useState, useEffect, useCallback } from "react";

interface ShapeProps {
	type: "circle" | "triangle" | "square" | "hexagon" | "star";
	size: number;
	color: string;
	x: number;
	y: number;
	rotation: number;
}

const Geometry = () => {
	const [shapes, setShapes] = useState<ShapeProps[]>([]);

	const generateRandomShape = useCallback((): ShapeProps => {
		const types: ShapeProps["type"][] = [
			"circle",
			"triangle",
			"square",
			"hexagon",
			"star",
		];
		const colors = [
			"#5a00b3",
			"#b3007a",
			"#8b5cf6",
			"#a855f7",
			"#6b00d4",
			"#ff6b6b",
			"#4ecdc4",
			"#45b7d1",
			"#96ceb4",
			"#feca57",
		];

		return {
			type: types[Math.floor(Math.random() * types.length)],
			size: Math.random() * 80 + 20, // 20-100px
			color: colors[Math.floor(Math.random() * colors.length)],
			x: Math.random() * 300 + 50, // 50-350px
			y: Math.random() * 300 + 50, // 50-350px
			rotation: Math.random() * 360, // 0-360 degrees
		};
	}, []);

	const generateShapes = useCallback(() => {
		const newShapes = Array.from({ length: 8 }, () =>
			generateRandomShape()
		);
		setShapes((prevShapes) => [...prevShapes, ...newShapes]);
	}, [generateRandomShape]);

	useEffect(() => {
		generateShapes();
	}, [generateShapes]);

	const renderShape = (shape: ShapeProps, index: number) => {
		const { type, size, color, x, y, rotation } = shape;

		const baseStyle = {
			position: "absolute" as const,
			left: `${x}px`,
			top: `${y}px`,
			width: `${size}px`,
			height: `${size}px`,
			transform: `rotate(${rotation}deg)`,
			cursor: "pointer",
		};

		switch (type) {
			case "circle":
				return (
					<div
						key={index}
						style={{
							...baseStyle,
							borderRadius: "50%",
							backgroundColor: color,
							opacity: 0.8,
						}}
						onClick={() => generateShapes()}
					/>
				);

			case "square":
				return (
					<div
						key={index}
						style={{
							...baseStyle,
							backgroundColor: color,
							opacity: 0.8,
						}}
						onClick={() => generateShapes()}
					/>
				);

			case "triangle":
				return (
					<div
						key={index}
						style={{
							...baseStyle,
							width: 0,
							height: 0,
							borderLeft: `${size / 2}px solid transparent`,
							borderRight: `${size / 2}px solid transparent`,
							borderBottom: `${size}px solid ${color}`,
							backgroundColor: "transparent",
							opacity: 0.8,
						}}
						onClick={() => generateShapes()}
					/>
				);

			case "hexagon":
				return (
					<div
						key={index}
						style={{
							...baseStyle,
							width: `${size}px`,
							height: `${size}px`,
							backgroundColor: color,
							clipPath:
								"polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%)",
							opacity: 0.8,
						}}
						onClick={() => generateShapes()}
					/>
				);

			case "star":
				return (
					<div
						key={index}
						style={{
							...baseStyle,
							width: `${size}px`,
							height: `${size}px`,
							backgroundColor: color,
							clipPath:
								"polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
							opacity: 0.8,
						}}
						onClick={() => generateShapes()}
					/>
				);

			default:
				return null;
		}
	};

	return (
		<div className="relative w-full h-full">
			{shapes.map((shape, index) => renderShape(shape, index))}
		</div>
	);
};

export default Geometry;
