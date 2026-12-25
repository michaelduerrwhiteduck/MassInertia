import { World } from "./gearbox.js";
export type LabelPosition = "left" | "right" | "above" | "below" | "on-top";
export interface DebugLabel {
    text: string;
    x?: number;
    y?: number;
    objectId?: number;
    position?: LabelPosition;
    offset?: number;
    fontSize?: string;
    color?: string;
}
export declare class DebugGraphics {
    debugWorld: World | null;
    debugFrameTime: number;
    animFrame: number | null;
    /** Set before enabling graphics when the host calls drawFrame before drawing overlays. */
    autoAnimate: boolean;
    debugFps: number;
    ctx: CanvasRenderingContext2D | null;
    canvas: HTMLCanvasElement | null;
    zoom: number;
    offsetX: number;
    offsetY: number;
    private lastTick;
    showForceVectors: boolean;
    showImpulseVectors: boolean;
    showAabbs: boolean;
    showJoints: boolean;
    interpolationEnabled: boolean;
    private labels;
    private resizeObserver;
    defaultLabelFontSize: string;
    defaultLabelColor: string;
    defaultLabelOffset: number;
    constructor();
    addLabel(label: DebugLabel): void;
    clearLabels(): void;
    removeObjectLabels(objectId: number): void;
    enableDebugGraphics(canvas: HTMLCanvasElement, world: World): void;
    disableDebugGraphics(): void;
    syncSize(): void;
    centerCamera(worldX: number, worldY: number): void;
    private getRenderX;
    private getRenderY;
    private getRenderR;
    private drawFixtureAabb;
    private drawFixtureShape;
    private drawVectors;
    private drawArrowhead;
    private getJointWorldPoint;
    private drawJoint;
    private drawGearIcon;
    private drawSpringLine;
    private animate;
    drawFrame(): void;
    private drawLabels;
}
