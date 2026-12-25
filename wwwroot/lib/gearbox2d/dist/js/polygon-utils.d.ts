export interface Point {
    x: number;
    y: number;
}
/**
 * Checks if a polygon is concave using the cross-product method.
 * Assumes vertices are in a consistent order (CCW or CW).
 */
export declare function isConcave(vertices: Point[]): boolean;
/**
 * Simple Bayazit's algorithm implementation for convex decomposition.
 */
export declare function decompose(poly: Point[]): Point[][];
/**
 * Generates vertices for a regular polygon (triangle, square, pentagon, etc.)
 */
export declare function makeRegularPolygon(sides: number, radius: number): Point[];
/**
 * Generates vertices for a star shape.
 */
export declare function makeStar(points: number, outerRadius: number, innerRadius: number): Point[];
