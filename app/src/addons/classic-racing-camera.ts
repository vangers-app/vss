import vss, {
    VssCameraQuant,
    VssCameraQuantResult,
} from "./vss";
import { chaseCameraStep, ChaseCameraState } from "./chase-camera-model";

(window as any).chaseCameraTilt = 48;
(window as any).chaseCameraDistance = 700;
(window as any).chaseCameraScreenOffset = 0.64;
(window as any).chaseCameraHeadingTau = 0.21;
(window as any).chaseCameraSwingTau = 0.68;
const nativeMaxTilt = 30;
// The 3D renderer draws heights at this scale (vange-rs/res/ffi/geometry.ron) and puts the focus at this altitude.
const heightScale3d = 0.5;
const focusAltitude3d = 64;

let state: ChaseCameraState | null = null;
let updatedAt = 0;
let used3d = false;

export function init() {
    state = null;

    vss.addQuantListener("camera", cameraQuant);
}

function cameraQuant(payload: VssCameraQuant): void | VssCameraQuantResult {
    if (!payload.chase) {
        state = null;
        return;
    }

    const now = performance.now();
    // The 2D renderer draws the mechos at its map position at any altitude.
    const altitude = payload.use3d ? payload.unitZ * heightScale3d - focusAltitude3d : 0;
    if (state !== null && payload.use3d !== used3d) {
        state.altitude = altitude;
    }
    used3d = payload.use3d;
    const result = chaseCameraStep(state, {
        unitX: payload.unitX ?? payload.viewX,
        unitY: payload.unitY ?? payload.viewY,
        unitTurn: payload.unitTurn,
        altitude,
        stepX: payload.stepX,
        stepY: payload.stepY,
        shakeX: payload.shakeX,
        shakeY: payload.shakeY,
        turnKick: payload.turnKick,
        xsize: payload.xsize,
        ysize: payload.ysize,
    }, {
        tilt: (window as any).chaseCameraTilt,
        distance: (window as any).chaseCameraDistance * payload.zoom / payload.xsize,
        screenOffset: (window as any).chaseCameraScreenOffset,
        headingTau: (window as any).chaseCameraHeadingTau,
        swingTau: (window as any).chaseCameraSwingTau,
        maxTilt: payload.use3d ? Infinity : nativeMaxTilt,
    }, (now - updatedAt) / 1000);
    updatedAt = now;
    state = result.state;
    return result.view;
}
